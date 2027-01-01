import { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExamScreen } from './components/ExamScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { QUESTIONS } from './data/questions';
import {
  applyRoomQuestionLock,
  clearRoomQuestionLock,
  createExamRoom,
  extendTimedBreak,
  finishExamForPlayer,
  joinExamRoom,
  normalizeRoomCode,
  pauseExamRoom,
  resumeExamRoom,
  sanitizeDisplayName,
  sendChatMessage,
  setRoomHighlightedIndices,
  setRoomTimeLimit,
  setScheduledBreak,
  skipCurrentQuestion,
  startTimedBreak,
  submitQuestionAnswer,
  toggleHighlightQuestion,
  toggleSingleQuestionLock,
  updatePlayerIndex,
} from './lib/examService';
import { db, getOrCreatePlayerId, handleFirestoreError } from './lib/firebase';
import {
  ChatMessage,
  ExamRoom,
  MessageKind,
  OperationType,
  PlayerAnswer,
  PlayerProfile,
  TOTAL_QUESTIONS,
} from './types/exam';

const PLAYER_NAME_KEY = 'calculus_player_name';
const ROOM_ID_KEY = 'calculus_lessons_room_id';

function readUrlRoomCode(): string {
  const params = new URLSearchParams(window.location.search);
  return normalizeRoomCode(params.get('room') ?? '');
}

function setUrlRoomCode(code: string | null) {
  const url = new URL(window.location.href);
  if (code) {
    url.searchParams.set('room', code);
  } else {
    url.searchParams.delete('room');
  }
  window.history.replaceState({}, '', url.toString());
}

function AppContent() {
  const [playerId] = useState<string>(() => getOrCreatePlayerId());
  const [savedName, setSavedName] = useState<string>(() => {
    try {
      return sanitizeDisplayName(window.localStorage.getItem(PLAYER_NAME_KEY) ?? '');
    } catch {
      return '';
    }
  });

  const [initialRoomCode] = useState<string>(() => readUrlRoomCode());
  const [activeRoomId, setActiveRoomId] = useState<string | null>(() => {
    try {
      return readUrlRoomCode() || window.localStorage.getItem(ROOM_ID_KEY) || null;
    } catch {
      return readUrlRoomCode() || null;
    }
  });

  const [room, setRoom] = useState<ExamRoom | null>(null);
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [answerDocs, setAnswerDocs] = useState<PlayerAnswer[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasInitializedIndex, setHasInitializedIndex] = useState(false);
  const [viewingLeaderboardEarly, setViewingLeaderboardEarly] = useState(false);

  const [actionBusy, setActionBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const persistName = useCallback((raw: string) => {
    const clean = sanitizeDisplayName(raw);
    setSavedName(clean);
    try {
      window.localStorage.setItem(PLAYER_NAME_KEY, clean);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistRoomId = useCallback((code: string | null) => {
    setActiveRoomId(code);
    setUrlRoomCode(code);
    try {
      if (code) window.localStorage.setItem(ROOM_ID_KEY, code);
      else window.localStorage.removeItem(ROOM_ID_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Subscribe to active room document
  useEffect(() => {
    if (!activeRoomId) {
      setRoom(null);
      setPlayers([]);
      setAnswerDocs([]);
      return;
    }

    const roomPath = `rooms/${activeRoomId}`;
    const unsubscribe = onSnapshot(
      doc(db, 'rooms', activeRoomId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setRoom(null);
          setPlayers([]);
          setAnswerDocs([]);
          return;
        }
        const data = snapshot.data() as ExamRoom;
        setRoom(data);
        setErrorMessage(null);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, roomPath);
      },
    );

    return unsubscribe;
  }, [activeRoomId]);

  const isMember = Boolean(room && room.participantUids.includes(playerId));

  // Subscribe to room players
  useEffect(() => {
    if (!activeRoomId || !isMember) {
      setPlayers([]);
      return;
    }

    const path = `rooms/${activeRoomId}/players`;
    const playersQuery = query(collection(db, 'rooms', activeRoomId, 'players'), limit(2));
    const unsubscribe = onSnapshot(
      playersQuery,
      (snapshot) => {
        setPlayers(snapshot.docs.map((d) => d.data() as PlayerProfile));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [activeRoomId, isMember]);

  // Subscribe to room answers
  useEffect(() => {
    if (!activeRoomId || !isMember) {
      setAnswerDocs([]);
      return;
    }

    const path = `rooms/${activeRoomId}/answers`;
    const answersQuery = query(collection(db, 'rooms', activeRoomId, 'answers'), limit(600));
    const unsubscribe = onSnapshot(
      answersQuery,
      (snapshot) => {
        setAnswerDocs(snapshot.docs.map((d) => d.data() as PlayerAnswer));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [activeRoomId, isMember]);

  // Subscribe to real-time chat messages
  useEffect(() => {
    if (!activeRoomId || !isMember) {
      setMessages([]);
      return;
    }

    const path = `rooms/${activeRoomId}/messages`;
    const messagesQuery = query(
      collection(db, 'rooms', activeRoomId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(150),
    );
    const unsubscribe = onSnapshot(
      messagesQuery,
      (snapshot) => {
        setMessages(snapshot.docs.map((d) => d.data() as ChatMessage));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [activeRoomId, isMember]);

  // Restore saved currentIndex once on rejoin
  useEffect(() => {
    if (hasInitializedIndex) return;
    const me = players.find((p) => p.uid === playerId);
    if (me) {
      setCurrentIndex(Math.max(0, Math.min(TOTAL_QUESTIONS - 1, me.currentIndex)));
      setHasInitializedIndex(true);
    }
  }, [players, playerId, hasInitializedIndex]);

  const { myAnswers, opponentAnswers, allAnswers } = useMemo(() => {
    const mine: Record<number, PlayerAnswer> = {};
    const opp: Record<number, PlayerAnswer> = {};
    const byPlayer: Record<string, Record<number, PlayerAnswer>> = {};

    for (const ans of answerDocs) {
      if (ans.questionIndex >= TOTAL_QUESTIONS) continue;
      if (!byPlayer[ans.playerUid]) byPlayer[ans.playerUid] = {};
      byPlayer[ans.playerUid][ans.questionIndex] = ans;
      if (ans.playerUid === playerId) {
        mine[ans.questionIndex] = ans;
      } else {
        opp[ans.questionIndex] = ans;
      }
    }

    return { myAnswers: mine, opponentAnswers: opp, allAnswers: byPlayer };
  }, [answerDocs, playerId]);

  const handleCreateRoom = async (name: string) => {
    setErrorMessage(null);
    setActionBusy(true);
    try {
      persistName(name);
      const roomId = await createExamRoom(playerId, name);
      setHasInitializedIndex(false);
      setViewingLeaderboardEarly(false);
      setCurrentIndex(0);
      persistRoomId(roomId);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not create room.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleJoinRoom = async (code: string, name: string) => {
    setErrorMessage(null);
    setActionBusy(true);
    try {
      persistName(name);
      const roomId = await joinExamRoom(playerId, code, name);
      setHasInitializedIndex(false);
      setViewingLeaderboardEarly(false);
      persistRoomId(roomId);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not join room.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleLeaveRoom = () => {
    persistRoomId(null);
    setRoom(null);
    setPlayers([]);
    setAnswerDocs([]);
    setMessages([]);
    setHasInitializedIndex(false);
    setViewingLeaderboardEarly(false);
    setCurrentIndex(0);
    setErrorMessage(null);
  };

  const handleSendMessage = useCallback(
    async (text: string, kind: MessageKind = 'chat', refQuestionIndex: number | null = null) => {
      if (!activeRoomId) return;
      const me = players.find((p) => p.uid === playerId);
      await sendChatMessage({
        roomId: activeRoomId,
        senderUid: playerId,
        senderName: me?.name ?? (savedName || 'Player'),
        text,
        kind,
        refQuestionIndex,
      });
    },
    [activeRoomId, playerId, players, savedName],
  );

  const handleSelectOption = useCallback(
    async (qIndex: number, optionIndex: number) => {
      if (!activeRoomId || !room || room.status !== 'active') return;
      const question = QUESTIONS[qIndex];
      const existing = myAnswers[qIndex];
      if (existing?.status === 'answered') return;

      setSubmitting(true);
      try {
        await submitQuestionAnswer({
          playerId,
          roomId: activeRoomId,
          questionIndex: qIndex,
          questionId: question.id,
          selectedOption: optionIndex,
          isCorrect: optionIndex === question.correctIndex,
          existingAnswer: existing,
          myAnswers,
        });
      } finally {
        setSubmitting(false);
      }
    },
    [activeRoomId, myAnswers, playerId, room],
  );

  const handleSkipQuestion = useCallback(
    async (qIndex: number) => {
      if (!activeRoomId || !room || room.status !== 'active') return;
      const question = QUESTIONS[qIndex];
      const existing = myAnswers[qIndex];
      const nextIndex = Math.min(TOTAL_QUESTIONS - 1, qIndex + 1);

      setSubmitting(true);
      setCurrentIndex(nextIndex);
      try {
        await skipCurrentQuestion({
          playerId,
          roomId: activeRoomId,
          questionIndex: qIndex,
          questionId: question.id,
          nextIndex,
          existingAnswer: existing,
          myAnswers,
        });
      } finally {
        setSubmitting(false);
      }
    },
    [activeRoomId, myAnswers, playerId, room],
  );

  const handleNavigate = useCallback(
    (nextIndex: number) => {
      const safeNext = Math.max(0, Math.min(TOTAL_QUESTIONS - 1, nextIndex));
      setCurrentIndex(safeNext);
      if (activeRoomId && room?.status === 'active') {
        const me = players.find((p) => p.uid === playerId);
        if (me && !me.finished) {
          void updatePlayerIndex(playerId, activeRoomId, safeNext, myAnswers);
        }
      }
    },
    [activeRoomId, myAnswers, playerId, players, room?.status],
  );

  const handleFinishExam = async (endForBoth: boolean) => {
    if (!activeRoomId || !room) return;
    const me = players.find((p) => p.uid === playerId);
    setSubmitting(true);
    try {
      await finishExamForPlayer(playerId, activeRoomId, endForBoth, room.status, Boolean(me?.finished));
      setViewingLeaderboardEarly(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePauseExam = useCallback(async () => {
    if (!room || room.hostUid !== playerId) return;
    await pauseExamRoom(room);
  }, [playerId, room]);

  const handleResumeExam = useCallback(async () => {
    if (!room || room.hostUid !== playerId) return;
    await resumeExamRoom(room);
  }, [playerId, room]);

  const handleStartBreak = useCallback(
    async (durationSec: number, clearSchedule = false) => {
      if (!room || room.hostUid !== playerId) return;
      await startTimedBreak(room, durationSec, clearSchedule);
    },
    [playerId, room],
  );

  const handleExtendBreak = useCallback(
    async (addSec: number) => {
      if (!room || room.hostUid !== playerId) return;
      await extendTimedBreak(room, addSec);
    },
    [playerId, room],
  );

  const handleScheduleBreak = useCallback(
    async (atElapsedMs: number | null, durationSec: number | null) => {
      if (!room || room.hostUid !== playerId) return;
      await setScheduledBreak(room, atElapsedMs, durationSec);
    },
    [playerId, room],
  );

  const handleSetTimeLimit = useCallback(
    async (timeLimitSec: number | null) => {
      if (!room || room.hostUid !== playerId) return;
      await setRoomTimeLimit(room, timeLimitSec);
    },
    [playerId, room],
  );

  const handleToggleHighlight = useCallback(
    async (questionIndex: number) => {
      if (!room || room.hostUid !== playerId) return;
      await toggleHighlightQuestion(room, questionIndex);
    },
    [playerId, room],
  );

  const handleSetHighlights = useCallback(
    async (indices: number[]) => {
      if (!room || room.hostUid !== playerId) return;
      await setRoomHighlightedIndices(room, indices);
    },
    [playerId, room],
  );

  const handleApplyLock = useCallback(
    async (
      unlockedIndices: number[],
      options?: { summary?: string | null; alsoHighlight?: boolean },
    ) => {
      if (!room || room.hostUid !== playerId) return;
      await applyRoomQuestionLock(room, unlockedIndices, options);
    },
    [playerId, room],
  );

  const handleClearLock = useCallback(async () => {
    if (!room || room.hostUid !== playerId) return;
    await clearRoomQuestionLock(room);
  }, [playerId, room]);

  const handleToggleSingleLock = useCallback(
    async (questionIndex: number) => {
      if (!room || room.hostUid !== playerId) return;
      await toggleSingleQuestionLock(room, questionIndex);
    },
    [playerId, room],
  );

  if (!room || !isMember || room.status === 'waiting') {
    return (
      <LobbyScreen
        initialName={savedName}
        initialRoomCode={initialRoomCode || (activeRoomId && !isMember ? activeRoomId : '')}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        waitingRoom={room && isMember && room.status === 'waiting' ? room : null}
        waitingPlayers={players}
        onLeaveRoom={handleLeaveRoom}
        errorMessage={errorMessage}
        actionBusy={actionBusy}
      />
    );
  }

  const me = players.find((p) => p.uid === playerId);
  const bothFinished = players.length >= 2 && players.every((p) => p.finished);
  const showLeaderboard =
    room.status === 'finished' || bothFinished || viewingLeaderboardEarly || Boolean(me?.finished);

  if (showLeaderboard) {
    return (
      <LeaderboardScreen
        room={room}
        currentUserUid={playerId}
        players={players}
        allAnswers={allAnswers}
        messages={messages}
        onSendMessage={handleSendMessage}
        onStartNewExam={handleLeaveRoom}
        canResumeExam={room.status === 'active' && !me?.finished}
        onResumeExam={() => setViewingLeaderboardEarly(false)}
      />
    );
  }

  return (
    <ExamScreen
      room={room}
      currentUserUid={playerId}
      players={players}
      myAnswers={myAnswers}
      opponentAnswers={opponentAnswers}
      messages={messages}
      currentIndex={currentIndex}
      submitting={submitting}
      onSelectOption={handleSelectOption}
      onSkipQuestion={handleSkipQuestion}
      onSendMessage={handleSendMessage}
      onNavigate={handleNavigate}
      onFinishExam={handleFinishExam}
      onPauseExam={handlePauseExam}
      onResumeExam={handleResumeExam}
      onStartBreak={handleStartBreak}
      onExtendBreak={handleExtendBreak}
      onScheduleBreak={handleScheduleBreak}
      onSetTimeLimit={handleSetTimeLimit}
      onToggleHighlight={handleToggleHighlight}
      onSetHighlights={handleSetHighlights}
      onApplyLock={handleApplyLock}
      onClearLock={handleClearLock}
      onToggleSingleLock={handleToggleSingleLock}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
