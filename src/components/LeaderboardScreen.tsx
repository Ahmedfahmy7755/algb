import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  MessageSquare,
  RotateCcw,
  Sigma,
  SkipForward,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import {
  computeActiveElapsedMs,
  computeHeadToHead,
  computeScoreMetrics,
  computeStreaks,
  formatStopwatch,
  getInitials,
  timestampToMillis,
} from '../lib/examService';
import {
  ChatMessage,
  ExamRoom,
  MessageKind,
  PlayerAnswer,
  PlayerProfile,
} from '../types/exam';
import { ChatPanel } from './ChatPanel';
import { MathText } from './MathText';

interface LeaderboardScreenProps {
  room: ExamRoom;
  currentUserUid: string;
  players: PlayerProfile[];
  allAnswers: Record<string, Record<number, PlayerAnswer>>;
  messages: ChatMessage[];
  onSendMessage: (text: string, kind?: MessageKind, refQuestionIndex?: number | null) => Promise<void>;
  onStartNewExam: () => void;
  canResumeExam?: boolean;
  onResumeExam?: () => void;
}

type ReviewFilter = 'all' | 'disagreed' | 'wrong' | 'skipped';
type BoardTab = 'review' | 'chat';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function LeaderboardScreen({
  room,
  currentUserUid,
  players,
  allAnswers,
  messages,
  onSendMessage,
  onStartNewExam,
  canResumeExam = false,
  onResumeExam,
}: LeaderboardScreenProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [boardTab, setBoardTab] = useState<BoardTab>('review');

  const ranked = useMemo(() => {
    return [...players]
      .map((p) => {
        const answers = allAnswers[p.uid] ?? {};
        return {
          player: p,
          metrics: computeScoreMetrics(p),
          streaks: computeStreaks(answers),
        };
      })
      .sort((a, b) => {
        if (Math.abs(b.metrics.accuracy - a.metrics.accuracy) > 0.001) {
          return b.metrics.accuracy - a.metrics.accuracy;
        }
        return b.metrics.correct - a.metrics.correct;
      });
  }, [allAnswers, players]);

  const isTie =
    ranked.length >= 2 &&
    Math.abs(ranked[0].metrics.accuracy - ranked[1].metrics.accuracy) < 0.001 &&
    ranked[0].metrics.correct === ranked[1].metrics.correct;

  const startMs = timestampToMillis(room.startedAt);
  const endMs = timestampToMillis(room.finishedAt) ?? Date.now();
  const elapsedLabel = startMs ? formatStopwatch(computeActiveElapsedMs(room, endMs)) : '—';

  const me = players.find((p) => p.uid === currentUserUid) ?? players[0] ?? null;
  const opp = players.find((p) => p.uid !== me?.uid) ?? null;

  const h2h = useMemo(
    () =>
      computeHeadToHead(
        me ? allAnswers[me.uid] ?? {} : {},
        opp ? allAnswers[opp.uid] ?? {} : {},
      ),
    [allAnswers, me, opp],
  );

  const reviewQuestions = useMemo(() => {
    return QUESTIONS.filter((q) => {
      const a = me ? allAnswers[me.uid]?.[q.index] : undefined;
      const b = opp ? allAnswers[opp.uid]?.[q.index] : undefined;
      if (!a && !b) return false;

      if (filter === 'disagreed') {
        return a?.status === 'answered' && b?.status === 'answered' && a.selectedOption !== b.selectedOption;
      }
      if (filter === 'wrong') {
        return (a?.status === 'answered' && !a.isCorrect) || (b?.status === 'answered' && !b.isCorrect);
      }
      if (filter === 'skipped') {
        return a?.status === 'skipped' || b?.status === 'skipped';
      }
      return true;
    });
  }, [allAnswers, filter, me, opp]);

  const formatPick = (qIdx: number, ans?: PlayerAnswer) => {
    if (!ans) return 'Unanswered';
    if (ans.status === 'skipped') return 'Skipped';
    if (ans.selectedOption === null) return '—';
    const q = QUESTIONS[qIdx];
    return q.type === 'mcq' ? OPTION_LETTERS[ans.selectedOption] : q.options[ans.selectedOption];
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-30 h-12 sm:h-14 win-mica border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-3 pt-safe">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-7 w-7 rounded-[5px] bg-black text-white flex items-center justify-center shrink-0">
            <Sigma className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="text-sm sm:text-base font-semibold tracking-tight text-black whitespace-nowrap truncate">
            Calculus Exam
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono tabular-nums text-black bg-white border border-neutral-300 px-2.5 py-1 rounded-[5px] whitespace-nowrap">
            {elapsedLabel}
          </span>
          <button
            type="button"
            onClick={onStartNewExam}
            className="win-control min-h-[34px] px-3 inline-flex items-center gap-1.5 bg-black text-white text-xs font-semibold hover:bg-neutral-800 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            New exam
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
        {/* Outcome Summary */}
        <section className="text-center max-w-xl mx-auto animate-soft-reveal">
          <div className="mx-auto mb-3 h-12 w-12 rounded-[6px] bg-black text-white flex items-center justify-center">
            <Trophy className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <p className="text-xs font-medium text-neutral-500">
            Final leaderboard · Calculated strictly from answered questions
          </p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-black text-balance">
            {isTie
              ? 'Tie match'
              : ranked[0]
                ? `${ranked[0].player.name} wins`
                : 'Exam complete'}
          </h1>
          {canResumeExam && onResumeExam && (
            <button
              type="button"
              onClick={onResumeExam}
              className="mt-3 text-xs font-semibold text-black hover:underline cursor-pointer"
            >
              Return to remaining questions
            </button>
          )}
        </section>

        {/* Side-by-Side Scorecards */}
        <section className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4">
          {ranked.map(({ player, metrics, streaks }, idx) => {
            const winner = !isTie && idx === 0;
            const isMe = player.uid === currentUserUid;
            return (
              <div
                key={player.uid}
                className={`win-surface p-5 sm:p-6 animate-soft-reveal ${
                  winner ? 'border-black border-[1.5px]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-11 w-11 rounded-[5px] flex items-center justify-center font-mono text-sm font-semibold shrink-0 ${
                        isMe
                          ? 'bg-black text-white'
                          : 'bg-white text-black border border-black'
                      }`}
                    >
                      {getInitials(player.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-neutral-500">
                        {isTie ? 'Tied 1st' : idx === 0 ? '1st place' : '2nd place'}
                        {isMe ? ' · You' : ''}
                      </p>
                      <h2 className="text-lg font-semibold text-black truncate">
                        {player.name}
                      </h2>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums text-3xl font-semibold text-black leading-none">
                      {metrics.percentLabel}
                    </p>
                    <p className="font-mono tabular-nums text-xs text-neutral-600 mt-1">
                      Mark {metrics.markLabel}
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-2 rounded-[2px] bg-neutral-200 overflow-hidden">
                  <div
                    className={`h-full ${isMe ? 'bg-black' : 'bg-neutral-500'}`}
                    style={{ width: `${Math.min(100, metrics.accuracy)}%` }}
                  />
                </div>

                <dl className="mt-4 grid grid-cols-5 gap-2 text-center border-t border-neutral-200 pt-4">
                  <div>
                    <dt className="text-[11px] text-neutral-500">Answered</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-black">
                      {metrics.answered}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-neutral-500">Right</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-black">
                      {metrics.correct}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-neutral-500">Wrong</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-neutral-700">
                      {metrics.wrong}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-neutral-500">Skip</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-neutral-600">
                      {metrics.skipped}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-neutral-500 inline-flex items-center justify-center gap-0.5">
                      <Flame className="h-3 w-3 text-black" strokeWidth={1.75} />
                      Best
                    </dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-black">
                      {streaks.best}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </section>

        {/* Head-to-Head Breakdown */}
        {opp && h2h.sharedAnswered > 0 && (
          <section className="mt-4 win-surface p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 mb-3">
              <span className="font-semibold text-black">Head-to-head breakdown</span>
              <span className="font-mono tabular-nums">{h2h.sharedAnswered} shared items</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="rounded-[5px] border border-black bg-black text-white py-2.5 px-3">
                <p className="font-mono tabular-nums text-lg font-semibold">{h2h.bothCorrect}</p>
                <p className="text-[11px] text-neutral-300">Both right</p>
              </div>
              <div className="rounded-[5px] border border-black bg-white text-black py-2.5 px-3">
                <p className="font-mono tabular-nums text-lg font-semibold">{h2h.onlyMeCorrect}</p>
                <p className="text-[11px] text-neutral-600 truncate">Only {me?.name ?? 'you'}</p>
              </div>
              <div className="rounded-[5px] border border-neutral-300 bg-neutral-50 text-black py-2.5 px-3">
                <p className="font-mono tabular-nums text-lg font-semibold">{h2h.onlyOppCorrect}</p>
                <p className="text-[11px] text-neutral-600 truncate">Only {opp.name}</p>
              </div>
              <div className="rounded-[5px] border border-neutral-500 border-dashed win-hatch text-black py-2.5 px-3">
                <p className="font-mono tabular-nums text-lg font-semibold">{h2h.bothWrong}</p>
                <p className="text-[11px] text-neutral-700">Both wrong</p>
              </div>
            </div>
          </section>
        )}

        {/* Review / Chat Tabs */}
        <section className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-200/80 border border-neutral-300 rounded-[6px] w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setBoardTab('review')}
                className={`win-control min-h-[34px] px-4 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  boardTab === 'review'
                    ? 'bg-white text-black border border-neutral-300 shadow-xs font-semibold'
                    : 'text-neutral-600 hover:text-black border border-transparent'
                }`}
              >
                Answer review ({reviewQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setBoardTab('chat')}
                className={`win-control min-h-[34px] px-4 inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  boardTab === 'chat'
                    ? 'bg-white text-black border border-neutral-300 shadow-xs font-semibold'
                    : 'text-neutral-600 hover:text-black border border-transparent'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
                Chat ({messages.length})
              </button>
            </div>

            {boardTab === 'review' && (
              <div className="grid grid-cols-4 gap-1 p-1 bg-neutral-200/80 border border-neutral-300 rounded-[6px] w-full sm:w-auto">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'disagreed', label: 'Differ' },
                    { id: 'wrong', label: 'Wrong' },
                    { id: 'skipped', label: 'Skipped' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`win-control min-h-[32px] px-3 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      filter === tab.id
                        ? 'bg-white text-black border border-neutral-300 shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-black border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {boardTab === 'chat' ? (
            <div className="win-surface overflow-hidden">
              <ChatPanel
                messages={messages}
                currentUserUid={currentUserUid}
                opponentName={opp?.name ?? null}
                onSendMessage={onSendMessage}
              />
            </div>
          ) : reviewQuestions.length === 0 ? (
            <div className="win-surface-subtle p-8 text-center text-sm text-neutral-500">
              No questions match this filter yet.
            </div>
          ) : (
            <div className="win-surface divide-y divide-neutral-200 overflow-hidden">
              {reviewQuestions.map((q) => {
                const ansMe = me ? allAnswers[me.uid]?.[q.index] : undefined;
                const ansOpp = opp ? allAnswers[opp.uid]?.[q.index] : undefined;

                return (
                  <div key={q.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500">
                      <span className="font-mono font-semibold text-black">
                        Q{q.index + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>L{q.lessonId} {q.lessonTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.type === 'mcq' ? 'MCQ' : 'True/False'}</span>
                    </div>

                    <p className="mt-2 text-sm sm:text-[15px] font-medium text-black leading-relaxed">
                      <MathText text={q.prompt} />
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      <span className="font-semibold text-black">
                        Key: <MathText text={q.options[q.correctIndex]} />
                      </span>

                      {me && (
                        <span className="inline-flex items-center gap-1 font-medium text-black">
                          {ansMe?.status === 'answered' ? (
                            ansMe.isCorrect ? (
                              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" strokeWidth={2} />
                            )
                          ) : (
                            <SkipForward className="h-3.5 w-3.5 text-neutral-500" strokeWidth={1.75} />
                          )}
                          {me.name}: {formatPick(q.index, ansMe)}
                        </span>
                      )}

                      {opp && (
                        <span className="inline-flex items-center gap-1 font-medium text-neutral-700">
                          {ansOpp?.status === 'answered' ? (
                            ansOpp.isCorrect ? (
                              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" strokeWidth={2} />
                            )
                          ) : (
                            <SkipForward className="h-3.5 w-3.5 text-neutral-500" strokeWidth={1.75} />
                          )}
                          {opp.name}: {formatPick(q.index, ansOpp)}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs text-neutral-700 leading-relaxed bg-neutral-50 border border-neutral-200 rounded-[5px] px-3.5 py-2.5">
                      <MathText text={q.explanation} />
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
