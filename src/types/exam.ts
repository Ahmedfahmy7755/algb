export type QuestionType = 'mcq' | 'tf';

export interface Question {
  index: number; // 0..195 (0..119 MCQs, 120..195 True/False)
  id: string; // matches ^[a-zA-Z0-9_\-]+$
  type: QuestionType;
  setLabel: string; // e.g. "Set 1"
  sourceNumber: string; // e.g. "MCQ 3" or "#18"
  prompt: string; // text with $...$ inline LaTeX math
  options: string[]; // 4 options for MCQ, ["True", "False"] for T/F
  correctIndex: number; // 0..3 for MCQ, 0 (True) or 1 (False) for T/F
  explanation: string; // clear step-by-step math correction with $...$
}

export type RoomStatus = 'waiting' | 'active' | 'finished';
export type PlayerRole = 'host' | 'guest';
export type AnswerStatus = 'answered' | 'skipped';

export interface ExamRoom {
  roomId: string;
  hostUid: string;
  guestUid: string | null;
  participantUids: string[];
  status: RoomStatus;
  totalQuestions: number;
  createdAt: unknown;
  startedAt: unknown | null;
  finishedAt: unknown | null;
  updatedAt: unknown;
}

export interface PlayerProfile {
  uid: string;
  name: string;
  role: PlayerRole;
  currentIndex: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  finished: boolean;
  finishedAt: unknown | null;
  joinedAt: unknown;
  updatedAt: unknown;
}

export interface PlayerAnswer {
  playerUid: string;
  questionIndex: number;
  questionId: string;
  status: AnswerStatus;
  selectedOption: number | null;
  isCorrect: boolean | null;
  answeredAt: unknown;
}

export type MessageKind = 'chat' | 'reaction' | 'question_ping';

export interface ChatMessage {
  messageId: string;
  senderUid: string;
  senderName: string;
  text: string;
  kind: MessageKind;
  refQuestionIndex: number | null;
  createdAt: unknown;
}

// Validation constants mirrored verbatim from firebase-blueprint.json
export const TOTAL_QUESTIONS = 100;
export const ROOM_CODE_REGEX = /^[A-Z0-9]{6}$/;
export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const PLAYER_NAME_MAX_LENGTH = 40;
export const PLAYER_NAME_MIN_LENGTH = 1;
export const CHAT_MESSAGE_MAX_LENGTH = 300;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
