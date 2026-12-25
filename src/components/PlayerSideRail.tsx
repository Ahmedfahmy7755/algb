import { useMemo, useState } from 'react';
import { CheckCircle2, Flag, SkipForward, X, XCircle } from 'lucide-react';
import { MCQ_COUNT, QUESTIONS } from '../data/questions';
import { computeScoreMetrics } from '../lib/examService';
import { PlayerAnswer, PlayerProfile, TOTAL_QUESTIONS } from '../types/exam';

type NavFilter = 'all' | 'mcq' | 'tf' | 'skipped';

interface PlayerSideRailProps {
  currentUserUid: string;
  players: PlayerProfile[];
  myAnswers: Record<number, PlayerAnswer>;
  opponentAnswers: Record<number, PlayerAnswer>;
  currentIndex: number;
  onJumpToQuestion: (index: number) => void;
  onRequestFinish: () => void;
  isMobileDrawer?: boolean;
  onCloseMobile?: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function PlayerProgressCard({
  player,
  isMe,
}: {
  player: PlayerProfile | null;
  isMe: boolean;
}) {
  if (!player) {
    return (
      <div className="p-4 border-b border-slate-200">
        <p className="text-sm font-medium text-slate-500">Waiting for opponent to join…</p>
      </div>
    );
  }

  const metrics = computeScoreMetrics(player);
  const progressPct = Math.round(((metrics.answered + metrics.skipped) / TOTAL_QUESTIONS) * 100);

  return (
    <div className="p-4 border-b border-slate-200 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center text-sm font-semibold shrink-0 ${
              isMe ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-800'
            }`}
          >
            {getInitials(player.name)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{player.name}</p>
              {isMe && <span className="text-xs text-slate-500 shrink-0">(You)</span>}
            </div>
            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
              Q{player.currentIndex + 1} · {player.finished ? 'Finished' : `${progressPct}% reached`}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="font-mono tabular-nums text-base font-semibold text-slate-900">
            {metrics.markLabel}
          </p>
          <p className="font-mono tabular-nums text-xs text-slate-500">{metrics.percentLabel}</p>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-transform origin-left duration-200 ${
            isMe ? 'bg-blue-700' : 'bg-slate-600'
          }`}
          style={{ transform: `scaleX(${Math.min(1, progressPct / 100)})` }}
        />
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-slate-600 tabular-nums flex-wrap">
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          {metrics.correct}
        </span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span className="inline-flex items-center gap-1">
          <XCircle className="h-3.5 w-3.5 text-rose-600" />
          {metrics.wrong}
        </span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span className="inline-flex items-center gap-1">
          <SkipForward className="h-3.5 w-3.5 text-amber-600" />
          {metrics.skipped}
        </span>
      </div>
    </div>
  );
}

export function PlayerSideRail({
  currentUserUid,
  players,
  myAnswers,
  opponentAnswers,
  currentIndex,
  onJumpToQuestion,
  onRequestFinish,
  isMobileDrawer = false,
  onCloseMobile,
}: PlayerSideRailProps) {
  const [filter, setFilter] = useState<NavFilter>('all');

  const me = players.find((p) => p.uid === currentUserUid) ?? null;
  const opponent = players.find((p) => p.uid !== currentUserUid) ?? null;

  const skippedCount = useMemo(
    () => Object.values(myAnswers).filter((a) => a.status === 'skipped').length,
    [myAnswers],
  );

  const visibleIndices = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < QUESTIONS.length; i++) {
      if (filter === 'mcq' && i >= MCQ_COUNT) continue;
      if (filter === 'tf' && i < MCQ_COUNT) continue;
      if (filter === 'skipped' && myAnswers[i]?.status !== 'skipped') continue;
      out.push(i);
    }
    return out;
  }, [filter, myAnswers]);

  const handleSelect = (idx: number) => {
    onJumpToQuestion(idx);
    if (isMobileDrawer && onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <aside className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Players & Progress</h2>
        {isMobileDrawer && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            aria-label="Close progress drawer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div>
        <PlayerProgressCard player={me} isMe={true} />
        <PlayerProgressCard player={opponent} isMe={false} />
      </div>

      <div className="px-4 pt-4 pb-2 border-t border-slate-200">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-xs font-semibold text-slate-700">Question Map</h3>
          <span className="text-xs text-slate-500 tabular-nums">
            {visibleIndices.length} shown
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'mcq', label: 'MCQ' },
              { id: 'tf', label: 'T/F' },
              { id: 'skipped', label: `Skip (${skippedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[34px] px-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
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

      <div className="flex-1 overflow-y-auto px-4 py-3 max-h-[340px] lg:max-h-[380px]">
        {visibleIndices.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No skipped questions right now.
          </p>
        ) : (
          <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-6 gap-1.5">
            {visibleIndices.map((idx) => {
              const myAns = myAnswers[idx];
              const oppAns = opponentAnswers[idx];
              const isCurrent = idx === currentIndex;

              let tileClass = 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100';
              if (myAns?.status === 'answered') {
                tileClass = myAns.isCorrect
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200';
              } else if (myAns?.status === 'skipped') {
                tileClass = 'bg-amber-50 text-amber-800 border-amber-200';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  className={`relative min-h-[36px] rounded-lg border font-mono tabular-nums text-xs font-medium transition-colors cursor-pointer ${tileClass} ${
                    isCurrent ? 'ring-2 ring-blue-700 ring-offset-1 z-10' : ''
                  }`}
                  aria-label={`Question ${idx + 1}${myAns?.status === 'answered' ? (myAns.isCorrect ? ', correct' : ', wrong') : myAns?.status === 'skipped' ? ', skipped' : ''}${oppAns?.status === 'answered' ? ', opponent answered' : ''}`}
                >
                  {idx + 1}
                  {oppAns?.status === 'answered' && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0.5 right-0.5 h-1.5 w-1.5 rounded-full ${
                        oppAns.isCorrect ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70">
        <button
          type="button"
          onClick={() => {
            if (isMobileDrawer && onCloseMobile) onCloseMobile();
            onRequestFinish();
          }}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <Flag className="h-4 w-4 text-slate-700" />
          Finish Exam & Leaderboard
        </button>
      </div>
    </aside>
  );
}
