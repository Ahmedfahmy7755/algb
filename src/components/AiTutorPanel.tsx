import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Lightbulb,
  ListOrdered,
  Loader2,
  Repeat2,
  Send,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AiHelpMode, AiTurn, requestAiTutorHelp } from '../lib/aiTutorClient';
import { MessageKind, PlayerAnswer, Question } from '../types/exam';
import { MathText } from './MathText';

interface AiTutorPanelProps {
  question: Question;
  myAnswer?: PlayerAnswer;
  turns: AiTurn[];
  onUpdateTurns: (questionId: string, nextTurns: AiTurn[]) => void;
  onShareToChat?: (text: string, kind?: MessageKind, refQuestionIndex?: number | null) => Promise<void>;
  compact?: boolean;
}

const QUICK_ACTIONS: {
  mode: Exclude<AiHelpMode, 'custom'>;
  label: string;
  userPrompt: string;
  icon: typeof Lightbulb;
}[] = [
  { mode: 'hint', label: 'Hint', userPrompt: 'Give me a hint for this question.', icon: Lightbulb },
  { mode: 'explain', label: 'Steps', userPrompt: 'Show me the step-by-step solution.', icon: ListOrdered },
  { mode: 'concept', label: 'Rule', userPrompt: 'Which rule or formula applies here?', icon: BookOpen },
  { mode: 'mistake', label: 'Traps', userPrompt: 'What common mistakes should I avoid?', icon: AlertTriangle },
  { mode: 'practice', label: 'Similar', userPrompt: 'Give me a similar practice problem.', icon: Repeat2 },
];

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function AiTutorPanel({
  question,
  myAnswer,
  turns,
  onUpdateTurns,
  onShareToChat,
  compact = false,
}: AiTutorPanelProps) {
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const isAnswered = myAnswer?.status === 'answered';
  const userSelectedOption =
    myAnswer?.status === 'answered' ? myAnswer.selectedOption : null;

  useEffect(() => {
    setErrorMsg(null);
  }, [question.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length, loading]);

  const askAi = async (mode: AiHelpMode, userText: string) => {
    const cleanText = userText.trim();
    if (!cleanText || loading) return;

    setErrorMsg(null);
    setLoading(true);
    const userTurn: AiTurn = {
      id: makeId('u'),
      role: 'user',
      text: cleanText,
      mode,
      createdAt: Date.now(),
    };
    const nextHistory = [...turns, userTurn];
    onUpdateTurns(question.id, nextHistory);

    try {
      const reply = await requestAiTutorHelp({
        question,
        isAnswered,
        userSelectedOption,
        mode,
        userMessage: cleanText,
        history: turns,
      });

      const assistantTurn: AiTurn = {
        id: makeId('a'),
        role: 'assistant',
        text: reply,
        mode,
        createdAt: Date.now(),
      };
      onUpdateTurns(question.id, [...nextHistory, assistantTurn]);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : 'Could not reach the AI tutor.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || loading) return;
    setDraft('');
    await askAi('custom', text);
  };

  const handleShare = async (turn: AiTurn) => {
    if (!onShareToChat) return;
    const prefix = `AI note (Q${question.index + 1}): `;
    const snippet = turn.text.replace(/\s+/g, ' ').trim();
    const maxBody = Math.max(40, 295 - prefix.length);
    const payload =
      snippet.length > maxBody ? `${prefix}${snippet.slice(0, maxBody - 1)}…` : `${prefix}${snippet}`;
    await onShareToChat(payload, 'question_ping', question.index);
    setSharedId(turn.id);
    window.setTimeout(() => setSharedId((prev) => (prev === turn.id ? null : prev)), 1800);
  };

  return (
    <div className={`flex flex-col ${compact ? 'h-full' : 'h-[440px] lg:h-[490px]'}`}>
      {/* Question Context Strip */}
      <div className="px-3.5 py-2 border-b border-neutral-200 bg-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="h-3.5 w-3.5 text-black shrink-0" strokeWidth={1.75} />
          <span className="text-xs font-semibold text-black truncate">
            AI Tutor · Q{question.index + 1}
          </span>
          {!isAnswered && (
            <span className="text-[10px] text-neutral-500 whitespace-nowrap">
              (no spoilers in Hint)
            </span>
          )}
        </div>
        {turns.length > 0 && (
          <button
            type="button"
            disabled={loading}
            onClick={() => onUpdateTurns(question.id, [])}
            className="win-control p-1 text-neutral-500 hover:text-black cursor-pointer shrink-0 disabled:opacity-40"
            title="Clear AI chat for this question"
            aria-label="Clear AI chat"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-neutral-50">
        {turns.length === 0 && !loading ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 py-6">
            <div className="h-10 w-10 rounded-[6px] border border-black bg-white flex items-center justify-center mb-3">
              <Sparkles className="h-4 w-4 text-black" strokeWidth={1.75} />
            </div>
            <p className="text-sm font-semibold text-black">Ask about Q{question.index + 1}</p>
            <p className="mt-1 text-xs text-neutral-500 max-w-[240px] leading-relaxed">
              Get a gentle hint, full calculus steps, key rules, common traps, or a fresh practice problem.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {QUICK_ACTIONS.slice(0, 3).map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.mode}
                    type="button"
                    onClick={() => void askAi(action.mode, action.userPrompt)}
                    className="win-control min-h-[34px] px-3 inline-flex items-center gap-1.5 border border-black bg-white text-xs font-medium text-black hover:bg-neutral-100 cursor-pointer"
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {action.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {turns.map((turn) => {
              const isUser = turn.role === 'user';
              return (
                <div
                  key={turn.id}
                  className={`flex flex-col animate-soft-reveal ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-[6px] px-3 py-2.5 text-[13px] leading-relaxed break-words ${
                      isUser
                        ? 'bg-black text-white border border-black'
                        : 'bg-white text-neutral-900 border border-neutral-300'
                    }`}
                  >
                    {isUser ? (
                      <span>{turn.text}</span>
                    ) : (
                      <MathText text={turn.text} />
                    )}
                  </div>

                  {!isUser && onShareToChat && (
                    <button
                      type="button"
                      onClick={() => void handleShare(turn)}
                      className="mt-1 px-1.5 py-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-neutral-500 hover:text-black cursor-pointer"
                    >
                      <Share2 className="h-2.5 w-2.5" strokeWidth={2} />
                      {sharedId === turn.id ? 'Shared to chat' : 'Share to chat'}
                    </button>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-[6px] border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-black" strokeWidth={2} />
                  Thinking through the math…
                </div>
              </div>
            )}
          </>
        )}

        {errorMsg && (
          <div className="rounded-[5px] border border-black bg-neutral-100 px-3 py-2 text-xs text-black">
            {errorMsg}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Quick Action Bar */}
      <div className="px-3 py-2 border-t border-neutral-200 bg-white overflow-x-auto">
        <div className="flex items-center gap-1.5 w-max">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.mode}
                type="button"
                disabled={loading}
                onClick={() => void askAi(action.mode, action.userPrompt)}
                className="win-control min-h-[32px] px-2.5 inline-flex items-center gap-1 border border-neutral-300 bg-neutral-50 hover:bg-neutral-100 hover:border-black active:scale-[0.98] text-xs font-medium text-black whitespace-nowrap cursor-pointer disabled:opacity-45"
              >
                <Icon className="h-3 w-3" strokeWidth={1.75} />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free-Form Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-2.5 border-t border-neutral-200 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          maxLength={600}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask anything about this question…"
          className="win-control flex-1 min-w-0 min-h-[40px] px-3 border border-neutral-300 bg-neutral-50 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-black"
        />
        <button
          type="submit"
          disabled={!draft.trim() || loading}
          className="win-control min-h-[40px] min-w-[40px] flex items-center justify-center bg-black text-white hover:bg-neutral-800 disabled:opacity-35 active:scale-[0.97] shrink-0 cursor-pointer"
          aria-label="Ask AI tutor"
        >
          <Send className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </form>
    </div>
  );
}
