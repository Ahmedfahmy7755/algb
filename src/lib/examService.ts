import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CHAT_MESSAGE_MAX_LENGTH,
  ExamRoom,
  MessageKind,
  OperationType,
  PLAYER_NAME_MAX_LENGTH,
  PLAYER_NAME_MIN_LENGTH,
  PlayerAnswer,
  PlayerProfile,
  ROOM_CODE_REGEX,
  TOTAL_QUESTIONS,
} from '../types/exam';
import { db, handleFirestoreError } from './firebase';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function sanitizeDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, PLAYER_NAME_MAX_LENGTH);
}

export function isValidDisplayName(name: string): boolean {
  const clean = sanitizeDisplayName(name);
  return clean.length >= PLAYER_NAME_MIN_LENGTH && clean.length <= PLAYER_NAME_MAX_LENGTH;
}

export function generateRoomCode(): string {
  let code = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function computeScoreMetrics(
  player?: Pick<PlayerProfile, 'answeredCount' | 'correctCount' | 'wrongCount' | 'skippedCount'> | null,
) {
  const answered = player?.answeredCount ?? 0;
  const correct = player?.correctCount ?? 0;
  const wrong = player?.wrongCount ?? 0;
  const skipped = player?.skippedCount ?? 0;
  const accuracy = answered > 0 ? (correct / answered) * 100 : 0;
  const remaining = Math.max(0, TOTAL_QUESTIONS - answered - skipped);
  return {
    answered,
    correct,
    wrong,
    skipped,
    remaining,
    accuracy,
    markLabel: answered > 0 ? `${correct}/${answered}` : '0/0',
    percentLabel: answered > 0 ? `${accuracy.toFixed(accuracy % 1 === 0 ? 0 : 1)}%` : '—',
  };
}

export async function createExamRoom(playerId: string, rawName: string): Promise<string> {
  const name = sanitizeDisplayName(rawName);
  if (!isValidDisplayName(name)) throw new Error('Please enter a name between 1 and 40 characters.');

  let roomId = generateRoomCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const existing = await getDoc(doc(db, 'rooms', roomId));
      if (!existing.exists()) break;
      roomId = generateRoomCode();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `rooms/${roomId}`);
    }
  }

  const batch = writeBatch(db);
  const roomRef = doc(db, 'rooms', roomId);
  const playerRef = doc(db, 'rooms', roomId, 'players', playerId);

  const now = serverTimestamp();
  batch.set(roomRef, {
    roomId,
    hostUid: playerId,
    guestUid: null,
    participantUids: [playerId],
    status: 'waiting',
    totalQuestions: TOTAL_QUESTIONS,
    createdAt: now,
    startedAt: null,
    finishedAt: null,
    updatedAt: now,
  });

  batch.set(playerRef, {
    uid: playerId,
    name,
    role: 'host',
    currentIndex: 0,
    answeredCount: 0,
    correctCount: 0,
    wrongCount: 0,
    skippedCount: 0,
    finished: false,
    finishedAt: null,
    joinedAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    return roomId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}`);
  }
}

export async function joinExamRoom(
  playerId: string,
  rawCode: string,
  rawName: string,
): Promise<string> {
  const name = sanitizeDisplayName(rawName);
  if (!isValidDisplayName(name)) throw new Error('Please enter a name between 1 and 40 characters.');

  const roomId = normalizeRoomCode(rawCode);
  if (!ROOM_CODE_REGEX.test(roomId)) {
    throw new Error('Room code must be 6 letters or numbers.');
  }

  const roomRef = doc(db, 'rooms', roomId);
  let snap;
  try {
    snap = await getDoc(roomRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `rooms/${roomId}`);
  }

  if (!snap.exists()) {
    throw new Error('Room not found. Double-check the 6-character code.');
  }

  const room = snap.data() as ExamRoom;
  if (room.participantUids.includes(playerId)) {
    return roomId;
  }

  if (room.status !== 'waiting' || room.guestUid !== null) {
    throw new Error('This exam room already has 2 players.');
  }

  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.update(roomRef, {
    guestUid: playerId,
    participantUids: [room.hostUid, playerId],
    status: 'active',
    startedAt: now,
    updatedAt: now,
  });

  batch.set(doc(db, 'rooms', roomId, 'players', playerId), {
    uid: playerId,
    name,
    role: 'guest',
    currentIndex: 0,
    answeredCount: 0,
    correctCount: 0,
    wrongCount: 0,
    skippedCount: 0,
    finished: false,
    finishedAt: null,
    joinedAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    return roomId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}`);
  }
}

interface AnswerCommitInput {
  playerId: string;
  roomId: string;
  questionIndex: number;
  questionId: string;
  selectedOption: number;
  isCorrect: boolean;
  existingAnswer?: PlayerAnswer;
  myAnswers: Record<number, PlayerAnswer>;
}

function recountAnswers(
  myAnswers: Record<number, PlayerAnswer>,
  overrideIndex: number,
  overrideStatus: 'answered' | 'skipped',
  overrideIsCorrect: boolean | null,
) {
  let answeredCount = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    if (i === overrideIndex) {
      if (overrideStatus === 'answered') {
        answeredCount++;
        if (overrideIsCorrect) correctCount++;
        else wrongCount++;
      } else {
        skippedCount++;
      }
      continue;
    }
    const ans = myAnswers[i];
    if (!ans) continue;
    if (ans.status === 'answered') {
      answeredCount++;
      if (ans.isCorrect) correctCount++;
      else wrongCount++;
    } else if (ans.status === 'skipped') {
      skippedCount++;
    }
  }

  return { answeredCount, correctCount, wrongCount, skippedCount };
}

export async function submitQuestionAnswer(input: AnswerCommitInput): Promise<void> {
  const {
    playerId,
    roomId,
    questionIndex,
    questionId,
    selectedOption,
    isCorrect,
    existingAnswer,
    myAnswers,
  } = input;

  if (existingAnswer?.status === 'answered') {
    return;
  }

  const counts = recountAnswers(myAnswers, questionIndex, 'answered', isCorrect);
  const answerId = `${playerId}_${questionIndex}`;
  const answerRef = doc(db, 'rooms', roomId, 'answers', answerId);
  const playerRef = doc(db, 'rooms', roomId, 'players', playerId);
  const batch = writeBatch(db);
  const now = serverTimestamp();

  if (existingAnswer?.status === 'skipped') {
    batch.update(answerRef, {
      status: 'answered',
      selectedOption,
      isCorrect,
      answeredAt: now,
    });
  } else {
    batch.set(answerRef, {
      playerUid: playerId,
      questionIndex,
      questionId,
      status: 'answered',
      selectedOption,
      isCorrect,
      answeredAt: now,
    });
  }

  batch.update(playerRef, {
    currentIndex: questionIndex,
    answeredCount: counts.answeredCount,
    correctCount: counts.correctCount,
    wrongCount: counts.wrongCount,
    skippedCount: counts.skippedCount,
    updatedAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}/answers/${answerId}`);
  }
}

export async function skipCurrentQuestion(input: {
  playerId: string;
  roomId: string;
  questionIndex: number;
  questionId: string;
  nextIndex: number;
  existingAnswer?: PlayerAnswer;
  myAnswers: Record<number, PlayerAnswer>;
}): Promise<void> {
  const { playerId, roomId, questionIndex, questionId, nextIndex, existingAnswer, myAnswers } = input;
  const safeNext = Math.max(0, Math.min(TOTAL_QUESTIONS - 1, nextIndex));

  if (existingAnswer) {
    await updatePlayerIndex(playerId, roomId, safeNext, myAnswers);
    return;
  }

  const counts = recountAnswers(myAnswers, questionIndex, 'skipped', null);
  const answerId = `${playerId}_${questionIndex}`;
  const answerRef = doc(db, 'rooms', roomId, 'answers', answerId);
  const playerRef = doc(db, 'rooms', roomId, 'players', playerId);
  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.set(answerRef, {
    playerUid: playerId,
    questionIndex,
    questionId,
    status: 'skipped',
    selectedOption: null,
    isCorrect: null,
    answeredAt: now,
  });

  batch.update(playerRef, {
    currentIndex: safeNext,
    answeredCount: counts.answeredCount,
    correctCount: counts.correctCount,
    wrongCount: counts.wrongCount,
    skippedCount: counts.skippedCount,
    updatedAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}/answers/${answerId}`);
  }
}

export async function updatePlayerIndex(
  playerId: string,
  roomId: string,
  nextIndex: number,
  myAnswers: Record<number, PlayerAnswer>,
): Promise<void> {
  const safeNext = Math.max(0, Math.min(TOTAL_QUESTIONS - 1, nextIndex));
  let answeredCount = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const ans = myAnswers[i];
    if (!ans) continue;
    if (ans.status === 'answered') {
      answeredCount++;
      if (ans.isCorrect) correctCount++;
      else wrongCount++;
    } else if (ans.status === 'skipped') {
      skippedCount++;
    }
  }

  try {
    await updateDoc(doc(db, 'rooms', roomId, 'players', playerId), {
      currentIndex: safeNext,
      answeredCount,
      correctCount,
      wrongCount,
      skippedCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}/players/${playerId}`);
  }
}

export async function finishExamForPlayer(
  playerId: string,
  roomId: string,
  endForBoth: boolean,
  roomStatus: ExamRoom['status'],
  playerAlreadyFinished: boolean,
): Promise<void> {
  const batch = writeBatch(db);
  const now = serverTimestamp();

  if (!playerAlreadyFinished) {
    batch.update(doc(db, 'rooms', roomId, 'players', playerId), {
      finished: true,
      finishedAt: now,
      updatedAt: now,
    });
  }

  if (endForBoth && roomStatus === 'active') {
    batch.update(doc(db, 'rooms', roomId), {
      status: 'finished',
      finishedAt: now,
      updatedAt: now,
    });
  }

  if (playerAlreadyFinished && !(endForBoth && roomStatus === 'active')) {
    return;
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}`);
  }
}

export function timestampToMillis(value: unknown): number | null {
  if (!value) return null;
  if (typeof value === 'number') return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'object' && value !== null) {
    const obj = value as { toMillis?: () => number; seconds?: number; nanoseconds?: number };
    if (typeof obj.toMillis === 'function') {
      return obj.toMillis();
    }
    if (typeof obj.seconds === 'number') {
      return obj.seconds * 1000 + Math.floor((obj.nanoseconds ?? 0) / 1e6);
    }
  }
  return null;
}

export function formatStopwatch(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function formatMessageTime(value: unknown): string {
  const ms = timestampToMillis(value);
  if (!ms) return 'Now';
  return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function generateMessageId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `m_${Date.now()}_${hex}`;
}

export async function sendChatMessage(input: {
  roomId: string;
  senderUid: string;
  senderName: string;
  text: string;
  kind?: MessageKind;
  refQuestionIndex?: number | null;
}): Promise<void> {
  const cleanText = input.text.trim().slice(0, CHAT_MESSAGE_MAX_LENGTH);
  const cleanName = sanitizeDisplayName(input.senderName) || 'Player';
  if (!cleanText) return;

  const messageId = generateMessageId();
  const refQuestionIndex =
    typeof input.refQuestionIndex === 'number' &&
    input.refQuestionIndex >= 0 &&
    input.refQuestionIndex < TOTAL_QUESTIONS
      ? input.refQuestionIndex
      : null;

  try {
    await setDoc(doc(db, 'rooms', input.roomId, 'messages', messageId), {
      messageId,
      senderUid: input.senderUid,
      senderName: cleanName,
      text: cleanText,
      kind: input.kind ?? 'chat',
      refQuestionIndex,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rooms/${input.roomId}/messages/${messageId}`);
  }
}

export function computeStreaks(answers: Record<number, PlayerAnswer>): {
  current: number;
  best: number;
} {
  const ordered = Object.values(answers)
    .filter((a) => a.status === 'answered')
    .sort((a, b) => {
      const ta = timestampToMillis(a.answeredAt) ?? 0;
      const tb = timestampToMillis(b.answeredAt) ?? 0;
      return ta - tb || a.questionIndex - b.questionIndex;
    });

  let best = 0;
  let running = 0;
  for (const ans of ordered) {
    if (ans.isCorrect) {
      running++;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }
  return { current: running, best };
}

export function computeHeadToHead(
  myAnswers: Record<number, PlayerAnswer>,
  oppAnswers: Record<number, PlayerAnswer>,
) {
  let sharedAnswered = 0;
  let bothCorrect = 0;
  let onlyMeCorrect = 0;
  let onlyOppCorrect = 0;
  let bothWrong = 0;

  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const a = myAnswers[i];
    const b = oppAnswers[i];
    if (a?.status === 'answered' && b?.status === 'answered') {
      sharedAnswered++;
      if (a.isCorrect && b.isCorrect) bothCorrect++;
      else if (a.isCorrect && !b.isCorrect) onlyMeCorrect++;
      else if (!a.isCorrect && b.isCorrect) onlyOppCorrect++;
      else bothWrong++;
    }
  }

  return { sharedAnswered, bothCorrect, onlyMeCorrect, onlyOppCorrect, bothWrong };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
