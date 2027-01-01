import { useEffect, useState } from 'react';
import { Coffee, Pause, Timer } from 'lucide-react';
import { computeActiveElapsedMs, formatStopwatch, timestampToMillis } from '../lib/examService';

interface StopwatchProps {
  startedAt: unknown | null;
  finishedAt?: unknown | null;
  isPaused?: boolean;
  pausedAt?: unknown | null;
  totalPausedMs?: number;
  timeLimitSec?: number | null;
  scheduledBreakAtMs?: number | null;
  breakUntil?: unknown | null;
  className?: string;
}

export function Stopwatch({
  startedAt,
  finishedAt = null,
  isPaused = false,
  pausedAt = null,
  totalPausedMs = 0,
  timeLimitSec = null,
  scheduledBreakAtMs = null,
  breakUntil = null,
  className = '',
}: StopwatchProps) {
  const startMs = timestampToMillis(startedAt);
  const finishMs = timestampToMillis(finishedAt);
  const breakUntilMs = timestampToMillis(breakUntil);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!startMs || finishMs) return;
    if (isPaused && !breakUntilMs) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [startMs, finishMs, isPaused, breakUntilMs]);

  const elapsed = computeActiveElapsedMs(
    { startedAt, finishedAt, isPaused, pausedAt, totalPausedMs },
    nowMs,
  );

  const hasLimit = typeof timeLimitSec === 'number' && timeLimitSec > 0;
  const remainingMs = hasLimit ? Math.max(0, timeLimitSec * 1000 - elapsed) : null;
  const isOverTime = hasLimit && elapsed >= timeLimitSec * 1000;
  const breakLeftMs = isPaused && breakUntilMs ? Math.max(0, breakUntilMs - nowMs) : null;
  const hasScheduled =
    !isPaused &&
    typeof scheduledBreakAtMs === 'number' &&
    scheduledBreakAtMs > elapsed;

  const displayLabel =
    remainingMs !== null ? formatStopwatch(remainingMs) : formatStopwatch(elapsed);

  return (
    <div
      className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-xs sm:text-sm font-medium text-black whitespace-nowrap shrink-0 ${className}`}
      aria-label={
        isPaused
          ? breakLeftMs !== null
            ? `On rest, ${formatStopwatch(breakLeftMs)} remaining`
            : 'Exam paused'
          : remainingMs !== null
            ? `Time remaining ${displayLabel}`
            : `Elapsed time ${displayLabel}`
      }
    >
      {isPaused ? (
        breakLeftMs !== null ? (
          <Coffee className="h-3.5 w-3.5 text-black shrink-0" strokeWidth={2} />
        ) : (
          <Pause className="h-3.5 w-3.5 text-black shrink-0" strokeWidth={2} />
        )
      ) : (
        <Timer className="h-3.5 w-3.5 text-black shrink-0" strokeWidth={1.75} />
      )}

      <span className={isOverTime ? 'underline decoration-dashed underline-offset-4' : ''}>
        {isPaused && breakLeftMs !== null ? formatStopwatch(breakLeftMs) : displayLabel}
      </span>

      {isPaused && (
        <span className="hidden sm:inline text-[10px] font-sans font-semibold px-1.5 py-0.5 border border-black rounded-[4px] bg-neutral-100 leading-none">
          {breakLeftMs !== null ? 'Rest' : 'Paused'}
        </span>
      )}

      {hasScheduled && scheduledBreakAtMs !== null && (
        <span
          className="hidden md:inline-flex items-center gap-1 text-[10px] font-mono text-neutral-600 border border-neutral-300 px-1.5 py-0.5 rounded-[4px] bg-neutral-50 leading-none"
          title={`Rest scheduled at ${formatStopwatch(scheduledBreakAtMs)}`}
        >
          <Coffee className="h-2.5 w-2.5" strokeWidth={2} />
          {formatStopwatch(scheduledBreakAtMs)}
        </span>
      )}
    </div>
  );
}
