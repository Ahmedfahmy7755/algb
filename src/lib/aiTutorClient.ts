import { Question } from '../types/exam';

export type AiHelpMode = 'hint' | 'explain' | 'concept' | 'mistake' | 'practice' | 'custom';

export interface AiTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: AiHelpMode;
  createdAt: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export type AiPickGoal = 'balanced' | 'tricky' | 'quick' | 'hard';

export interface AiPickResult {
  selectedIndices: number[];
  summary: string;
}

export async function requestAiTutorHelp(input: {
  question: Question;
  isAnswered: boolean;
  userSelectedOption: number | null;
  mode: AiHelpMode;
  userMessage: string;
  history: AiTurn[];
}): Promise<string> {
  const { question, isAnswered, userSelectedOption, mode, userMessage, history } = input;

  const correctOptionLabel =
    question.type === 'mcq' ? OPTION_LETTERS[question.correctIndex] : question.options[question.correctIndex];
  const userSelectedLabel =
    userSelectedOption === null
      ? null
      : question.type === 'mcq'
        ? OPTION_LETTERS[userSelectedOption]
        : question.options[userSelectedOption];

  const response = await fetch('/api/ai/help', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      questionIndex: question.index,
      questionType: question.type,
      lessonTitle: question.lessonTitle,
      questionPrompt: question.prompt,
      options: question.options,
      correctOptionLabel,
      correctOptionText: question.options[question.correctIndex],
      explanation: question.explanation,
      isAnswered,
      userSelectedLabel,
      mode,
      userMessage,
      history: history.slice(-8).map((t) => ({
        role: t.role,
        text: t.text,
      })),
    }),
  });

  let payload: { reply?: string; error?: string } = {};
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as { reply?: string; error?: string };
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('AI endpoint not found. Make sure the backend or Netlify function is deployed with GEMINI_API_KEY.');
    }
    throw new Error(payload.error || 'Could not reach the AI tutor. Please try again.');
  }

  if (!payload.reply) {
    throw new Error('No response returned by the AI tutor.');
  }

  return payload.reply;
}

export async function requestAiQuestionSelection(input: {
  candidates: Question[];
  targetCount: number;
  minutesAvailable: number | null;
  goal: AiPickGoal;
}): Promise<AiPickResult> {
  const response = await fetch('/api/ai/select-questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetCount: input.targetCount,
      minutesAvailable: input.minutesAvailable,
      goal: input.goal,
      candidates: input.candidates.map((q) => ({
        index: q.index,
        type: q.type,
        lessonId: q.lessonId,
        lessonTitle: q.lessonTitle,
        preview: q.prompt.replace(/\s+/g, ' ').slice(0, 110),
      })),
    }),
  });

  let payload: { selectedIndices?: number[]; summary?: string; error?: string } = {};
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      payload = (await response.json()) as {
        selectedIndices?: number[];
        summary?: string;
        error?: string;
      };
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('AI endpoint not found. Make sure the backend or Netlify function is deployed with GEMINI_API_KEY.');
    }
    throw new Error(payload.error || 'Could not generate AI selection. Please try again.');
  }

  if (!Array.isArray(payload.selectedIndices) || payload.selectedIndices.length === 0) {
    throw new Error('AI returned an empty selection. Please try again.');
  }

  return {
    selectedIndices: payload.selectedIndices,
    summary: payload.summary ?? `Selected ${payload.selectedIndices.length} key questions.`,
  };
}
