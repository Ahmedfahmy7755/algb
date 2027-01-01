import { GoogleGenAI } from '@google/genai';

export type AiHelpMode = 'hint' | 'explain' | 'concept' | 'mistake' | 'practice' | 'custom';
export type AiPickGoal = 'balanced' | 'tricky' | 'quick' | 'hard';

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AiHelpRequestBody {
  questionIndex?: number;
  questionType?: 'mcq' | 'tf';
  lessonTitle?: string;
  questionPrompt?: string;
  options?: string[];
  correctOptionLabel?: string;
  correctOptionText?: string;
  explanation?: string;
  isAnswered?: boolean;
  userSelectedLabel?: string | null;
  mode?: AiHelpMode;
  userMessage?: string;
  history?: HistoryTurn[];
}

export interface AiCandidateQuestion {
  index: number;
  type: 'mcq' | 'tf';
  lessonId: number;
  lessonTitle: string;
  preview: string;
}

export interface AiSelectRequestBody {
  targetCount?: number;
  minutesAvailable?: number | null;
  goal?: AiPickGoal;
  lessonIds?: number[];
  candidates?: AiCandidateQuestion[];
}

export interface AiResult {
  status: number;
  body: Record<string, unknown>;
}

const VALID_MODES = new Set<AiHelpMode>([
  'hint',
  'explain',
  'concept',
  'mistake',
  'practice',
  'custom',
]);

const VALID_GOALS = new Set<AiPickGoal>(['balanced', 'tricky', 'quick', 'hard']);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('AI service is not configured yet.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function buildSystemInstruction(mode: AiHelpMode, isAnswered: boolean): string {
  const spoilerRule =
    mode === 'hint' && !isAnswered
      ? 'STRICT RULE: Do NOT reveal the final answer, answer letter (A/B/C/D), True/False verdict, or final evaluated number. Give only a clear guiding nudge and the first step to unlock the problem.'
      : mode === 'concept' && !isAnswered
        ? 'Focus on the theorem, formula, or calculus rule needed without directly giving away the final answer letter or value.'
        : 'Be accurate, mathematically rigorous, and clearly state the key result when helpful.';

  return [
    'You are a calm, sharp calculus tutor built into a two-player exam app.',
    'Keep explanations concise, structured, and easy to scan on a phone screen.',
    'Formatting rules (VERY IMPORTANT):',
    '- Write ALL mathematical expressions using single dollar signs: $...$ (inline LaTeX).',
    '- For important standalone equations, put them on their own line still wrapped in single dollar signs: $...$',
    '- Do NOT use \\[...\\], \\(...\\), or $$...$$ delimiters.',
    '- Do NOT use Markdown tables or code fences.',
    '- Use short numbered steps (1., 2., 3.) and optional **bold** labels only when helpful.',
    spoilerRule,
    'If the student spots a typo or asks a follow-up calculus question, verify the math directly from first principles.',
  ].join('\n');
}

function buildModePrompt(mode: AiHelpMode, customMessage: string, isAnswered: boolean): string {
  switch (mode) {
    case 'hint':
      return isAnswered
        ? 'Give a short memory tip or intuition shortcut for spotting how to solve questions like this quickly.'
        : 'Give me a subtle, helpful hint for this question without revealing the answer.';
    case 'explain':
      return 'Walk me through the complete step-by-step solution clearly.';
    case 'concept':
      return 'Explain the core calculus rule, formula, or theorem needed here and when to apply it.';
    case 'mistake':
      return 'What are the most common mistakes or traps students fall for on this exact type of problem?';
    case 'practice':
      return 'Give me one fresh similar practice problem of comparable difficulty. Include its short **Answer** at the very end so I can test myself.';
    case 'custom':
      return customMessage || 'Help me understand this question.';
  }
}

async function runWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient =
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('ECONNRESET') ||
        msg.includes('ETIMEDOUT') ||
        msg.includes('fetch failed');
      if (!isTransient || attempt === maxAttempts - 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

function mapApiError(error: unknown, scope: string): AiResult {
  const rawMsg = error instanceof Error ? error.message : 'AI request failed.';
  let status = 500;
  let clientMsg = 'Could not reach the AI tutor right now. Please try again.';

  if (rawMsg.includes('not configured')) {
    status = 503;
    clientMsg = 'GEMINI_API_KEY is not configured in environment secrets.';
  } else if (rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    status = 429;
    clientMsg = 'AI rate limit reached. Wait a moment and try again.';
  } else if (rawMsg.includes('403') || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')) {
    status = 403;
    clientMsg = 'Check the Gemini API key in environment secrets.';
  }

  console.error(`[${scope}] error:`, rawMsg);
  return { status, body: { error: clientMsg } };
}

export async function handleAiHelp(rawBody: unknown): Promise<AiResult> {
  try {
    const body = (rawBody ?? {}) as AiHelpRequestBody;
    const mode: AiHelpMode =
      body.mode && VALID_MODES.has(body.mode) ? body.mode : 'custom';

    const questionPrompt = clampString(body.questionPrompt, 1600);
    const customMessage = clampString(body.userMessage, 1200);
    const isAnswered = Boolean(body.isAnswered);
    const questionType = body.questionType === 'tf' ? 'True/False' : 'Multiple Choice';
    const lessonTitle = clampString(body.lessonTitle, 100);
    const options = Array.isArray(body.options)
      ? body.options.slice(0, 4).map((o) => clampString(o, 400))
      : [];
    const correctOptionLabel = clampString(body.correctOptionLabel, 20);
    const correctOptionText = clampString(body.correctOptionText, 400);
    const explanation = clampString(body.explanation, 1600);
    const userSelectedLabel = clampString(body.userSelectedLabel, 20);

    if (!questionPrompt && !customMessage) {
      return { status: 400, body: { error: 'Please provide a question or message.' } };
    }

    const questionNumber =
      typeof body.questionIndex === 'number' && Number.isFinite(body.questionIndex)
        ? body.questionIndex + 1
        : null;

    const optionLines =
      options.length > 0
        ? options
            .map((opt, idx) => {
              const label =
                body.questionType === 'tf' ? '' : `${['A', 'B', 'C', 'D'][idx]}) `;
              return `  ${label}${opt}`;
            })
            .join('\n')
        : '';

    const contextBlock = [
      questionNumber
        ? `Current Question (Q${questionNumber}${lessonTitle ? ` · ${lessonTitle}` : ''} · ${questionType}):`
        : `Question (${questionType}):`,
      questionPrompt,
      optionLines ? `Options:\n${optionLines}` : '',
      isAnswered && userSelectedLabel ? `Student answered: ${userSelectedLabel}` : 'Student has not answered yet.',
      correctOptionLabel || correctOptionText
        ? `Reference key (for verifying math accuracy only): ${[correctOptionLabel, correctOptionText].filter(Boolean).join(' — ')}`
        : '',
      explanation ? `Reference explanation: ${explanation}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const safeHistory: HistoryTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (h): h is HistoryTurn =>
              Boolean(h) &&
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.text === 'string' &&
              h.text.trim().length > 0,
          )
          .slice(-8)
          .map((h) => ({
            role: h.role,
            text: h.text.trim().slice(0, 1800),
          }))
      : [];

    const activeUserPrompt = buildModePrompt(mode, customMessage, isAnswered);
    const historyTranscript =
      safeHistory.length > 0
        ? `\n\nRecent conversation on this question:\n${safeHistory
            .map((t) => `${t.role === 'user' ? 'Student' : 'Tutor'}: ${t.text}`)
            .join('\n')}`
        : '';

    const inputPrompt = `${contextBlock}${historyTranscript}\n\nStudent request: ${activeUserPrompt}`;

    const ai = getGeminiClient();
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: inputPrompt,
        system_instruction: buildSystemInstruction(mode, isAnswered),
        generation_config: {
          thinking_level: mode === 'hint' ? 'medium' : 'high',
        },
        store: false,
      }),
    );

    const reply = (interaction.output_text ?? '').trim();
    if (!reply) {
      return {
        status: 502,
        body: { error: 'The AI tutor returned an empty response. Please try again.' },
      };
    }

    return { status: 200, body: { reply } };
  } catch (error) {
    return mapApiError(error, 'api/ai/help');
  }
}

export async function handleAiSelectQuestions(rawBody: unknown): Promise<AiResult> {
  try {
    const body = (rawBody ?? {}) as AiSelectRequestBody;
    const rawCandidates = Array.isArray(body.candidates) ? body.candidates : [];

    const candidates = rawCandidates
      .filter(
        (c): c is AiCandidateQuestion =>
          Boolean(c) &&
          typeof c.index === 'number' &&
          Number.isInteger(c.index) &&
          c.index >= 0 &&
          c.index <= 257 &&
          (c.type === 'mcq' || c.type === 'tf'),
      )
      .slice(0, 260);

    if (candidates.length === 0) {
      return { status: 400, body: { error: 'No candidate questions provided.' } };
    }

    const allowedSet = new Set(candidates.map((c) => c.index));
    const maxCount = candidates.length;
    const targetCount = Math.max(
      1,
      Math.min(maxCount, Math.round(Number(body.targetCount) || 20)),
    );
    const goal: AiPickGoal = body.goal && VALID_GOALS.has(body.goal) ? body.goal : 'balanced';
    const minutesAvailable =
      typeof body.minutesAvailable === 'number' && Number.isFinite(body.minutesAvailable) && body.minutesAvailable > 0
        ? Math.min(360, Math.round(body.minutesAvailable))
        : null;

    const goalGuidance: Record<AiPickGoal, string> = {
      balanced:
        'Cover ALL selected lessons proportionally and include a healthy mix of BOTH MCQ and True/False items representing distinct techniques.',
      tricky:
        'Prioritize subtle traps, edge cases, common exam mistakes, and questions testing deep conceptual understanding.',
      quick:
        'Favor fast, high-yield core questions that students can solve cleanly under tight time pressure while covering key formulas.',
      hard:
        'Pick the most challenging multi-step derivations, parameter problems, and non-obvious identities.',
    };

    const catalog = candidates
      .map(
        (c) =>
          `[${c.index}] L${c.lessonId} ${c.type.toUpperCase()}: ${clampString(c.preview, 110)}`,
      )
      .join('\n');

    const prompt = [
      `Select EXACTLY ${targetCount} unique question indices from the list below.`,
      minutesAvailable ? `Available exam time: ~${minutesAvailable} minutes.` : '',
      `Selection goal (${goal}): ${goalGuidance[goal]}`,
      'Ensure no duplicate indices and only return integer indices that appear in brackets [...] below.',
      '',
      'Question catalog:',
      catalog,
    ]
      .filter(Boolean)
      .join('\n');

    const ai = getGeminiClient();
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are a calculus exam strategist helping a host trim a large practice bank down to the highest-impact subset of questions. Return valid JSON matching the schema.',
        generation_config: { thinking_level: 'medium' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              selectedIndices: {
                type: 'array',
                items: { type: 'integer' },
                description: 'Exact sorted unique question indices chosen from the catalog.',
              },
              summary: {
                type: 'string',
                description: 'One concise plain-English sentence explaining why this subset was picked.',
              },
            },
            required: ['selectedIndices', 'summary'],
          },
        },
        store: false,
      }),
    );

    const jsonText = (interaction.output_text ?? '').trim();
    if (!jsonText) {
      return { status: 502, body: { error: 'AI returned an empty selection. Please try again.' } };
    }

    let parsed: { selectedIndices?: unknown; summary?: unknown };
    try {
      parsed = JSON.parse(jsonText) as { selectedIndices?: unknown; summary?: unknown };
    } catch {
      return { status: 502, body: { error: 'Could not parse AI selection response.' } };
    }

    const picked = new Set<number>();
    if (Array.isArray(parsed.selectedIndices)) {
      for (const n of parsed.selectedIndices) {
        if (typeof n === 'number' && Number.isInteger(n) && allowedSet.has(n)) {
          picked.add(n);
          if (picked.size >= targetCount) break;
        }
      }
    }

    if (picked.size === 0) {
      return { status: 502, body: { error: 'AI did not pick valid question indices. Please try again.' } };
    }

    const selectedIndices = Array.from(picked).sort((a, b) => a - b);
    const summary =
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim().slice(0, 220)
        : `Selected ${selectedIndices.length} key questions covering your target lessons.`;

    return { status: 200, body: { selectedIndices, summary } };
  } catch (error) {
    return mapApiError(error, 'api/ai/select-questions');
  }
}
