import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, SkipForward, Trophy, XCircle } from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import {
  computeScoreMetrics,
  formatStopwatch,
  timestampToMillis,
} from '../lib/examService';
import { ExamRoom, PlayerAnswer, PlayerProfile } from '../types/exam';
import { MathText } from './MathText';

interface LeaderboardScreenProps {
  room: ExamRoom;
  currentUserUid: string;
  players: PlayerProfile[];
  allAnswers: Record<string, Record<number, PlayerAnswer>>;
  onStartNewExam: () => void;
  canResumeExam?: boolean;
  onResumeExam?: () => void;
}

type ReviewFilter = 'all' | 'disagreed' | 'wrong' | 'skipped';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function LeaderboardScreen({
  room,
  currentUserUid,
  players,
  allAnswers,
  onStartNewExam,
  canResumeExam = false,
  onResumeExam,
}: LeaderboardScreenProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const ranked = useMemo(() => {
    return [...players]
      .map((p) => ({
        player: p,
        metrics: computeScoreMetrics(p),
      }))
      .sort((a, b) => {
        // Rank strictly by mark from answered questions only (accuracy %), then correct count
        if (Math.abs(b.metrics.accuracy - a.metrics.accuracy) > 0.001) {
          return b.metrics.accuracy - a.metrics.accuracy;
        }
        return b.metrics.correct - a.metrics.correct;
      });
  }, [players]);

  const isTie =
    ranked.length >= 2 &&
    Math.abs(ranked[0].metrics.accuracy - ranked[1].metrics.accuracy) < 0.001 &&
    ranked[0].metrics.correct === ranked[1].metrics.correct;

  const startMs = timestampToMillis(room.startedAt);
  const endMs = timestampToMillis(room.finishedAt) ?? Date.now();
  const elapsedLabel = startMs ? formatStopwatch(Math.max(0, endMs - startMs)) : '—';

  const me = players.find((p) => p.uid === currentUserUid) ?? players[0] ?? null;
  const opp = players.find((p) => p.uid !== me?.uid) ?? null;

  const reviewQuestions = useMemo(() => {
    return QUESTIONS.filter((q) => {
      const a = me ? allAnswers[me.uid]?.[q.index] : undefined;
      const b = opp ? allAnswers[opp.uid]?.[q.index] : undefined;
      const touched = a || b;
      if (!touched) return false;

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
    return q.type === 'mcq'
      ? `${OPTION_LETTERS[ans.selectedOption]}`
      : q.options[ans.selectedOption];
  };

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 border-b border-slate-200 bg-white">
        <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Combinatorics Duel
        </span>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
            Time {elapsedLabel}
          </span>
          <button
            type="button"
            onClick={onStartNewExam}
            className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New exam
          </button>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Outcome Heading */}
        <section className="text-center max-w-xl mx-auto">
          <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <Trophy className="h-6 w-6" />
          </div>
          <p className="text-xs font-medium text-slate-500">
            Final leaderboard · Calculated from answered questions only
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            {isTie
              ? 'It’s a tie!'
              : ranked[0]
                ? `${ranked[0].player.name} wins`
                : 'Exam complete'}
          </h1>
          {canResumeExam && onResumeExam && (
            <button
              type="button"
              onClick={onResumeExam}
              className="mt-4 text-sm font-medium text-blue-700 hover:underline cursor-pointer"
            >
              Return to remaining questions
            </button>
          )}
        </section>

        {/* Ranked Player Cards */}
        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {ranked.map(({ player, metrics }, idx) => {
            const winner = !isTie && idx === 0;
            const isMe = player.uid === currentUserUid;
            return (
              <div
                key={player.uid}
                className={`bg-white rounded-2xl border p-6 shadow-sm ${
                  winner ? 'border-blue-600' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      {isTie ? 'Tied 1st' : idx === 0 ? '1st place' : '2nd place'}
                      {isMe ? ' · You' : ''}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900 truncate">
                      {player.name}
                    </h2>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums text-3xl font-bold text-slate-900">
                      {metrics.percentLabel}
                    </p>
                    <p className="font-mono tabular-nums text-xs text-slate-500">
                      Mark {metrics.markLabel}
                    </p>
                  </div>
                </div>

                <div className="mt-5 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${winner ? 'bg-blue-700' : 'bg-slate-600'}`}
                    style={{ width: `${Math.min(100, metrics.accuracy)}%` }}
                  />
                </div>

                <dl className="mt-5 grid grid-cols-4 gap-3 text-center border-t border-slate-100 pt-4">
                  <div>
                    <dt className="text-xs text-slate-500">Answered</dt>
                    <dd className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900">
                      {metrics.answered}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-emerald-700">Correct</dt>
                    <dd className="mt-1 font-mono tabular-nums text-base font-semibold text-emerald-700">
                      {metrics.correct}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-rose-700">Wrong</dt>
                    <dd className="mt-1 font-mono tabular-nums text-base font-semibold text-rose-700">
                      {metrics.wrong}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-amber-700">Skipped</dt>
                    <dd className="mt-1 font-mono tabular-nums text-base font-semibold text-amber-700">
                      {metrics.skipped}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </section>

        {/* Question-by-Question Review */}
        <section className="mt-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Answer & correction review ({reviewQuestions.length})
            </h2>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto">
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
                  className={`min-h-[36px] px-3 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {reviewQuestions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              No questions match this filter yet.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
              {reviewQuestions.map((q) => {
                const ansMe = me ? allAnswers[me.uid]?.[q.index] : undefined;
                const ansOpp = opp ? allAnswers[opp.uid]?.[q.index] : undefined;

                return (
                  <div key={q.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">
                        Q{q.index + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.type === 'mcq' ? 'MCQ' : 'True/False'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.setLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.sourceNumber}</span>
                    </div>

                    <p className="mt-2 text-sm sm:text-base font-medium text-slate-900 leading-relaxed">
                      <MathText text={q.prompt} />
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      <span className="font-medium text-slate-700">
                        Correct: <MathText text={q.options[q.correctIndex]} />
                      </span>

                      {me && (
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            ansMe?.status === 'answered'
                              ? ansMe.isCorrect
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {ansMe?.status === 'answered' ? (
                            ansMe.isCorrect ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )
                          ) : (
                            <SkipForward className="h-3.5 w-3.5" />
                          )}
                          {me.name}: {formatPick(q.index, ansMe)}
                        </span>
                      )}

                      {opp && (
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            ansOpp?.status === 'answered'
                              ? ansOpp.isCorrect
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {ansOpp?.status === 'answered' ? (
                            ansOpp.isCorrect ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )
                          ) : (
                            <SkipForward className="h-3.5 w-3.5" />
                          )}
                          {opp.name}: {formatPick(q.index, ansOpp)}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">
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
