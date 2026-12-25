import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { formatStopwatch, timestampToMillis } from '../lib/examService';

interface StopwatchProps {
  startedAt: unknown | null;
  finishedAt?: unknown | null;
  className?: string;
}

export function Stopwatch({ startedAt, finishedAt = null, className = '' }: StopwatchProps) {
  const startMs = timestampToMillis(startedAt);
  const finishMs = timestampToMillis(finishedAt);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!startMs || finishMs) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [startMs, finishMs]);

  const elapsed = startMs ? Math.max(0, (finishMs ?? nowMs) - startMs) : 0;

  return (
    <div
      className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-sm font-medium text-slate-900 whitespace-nowrap shrink-0 ${className}`}
      aria-label={`Elapsed time ${formatStopwatch(elapsed)}`}
    >
      <Timer className="h-4 w-4 text-blue-700 shrink-0" />
      <span>{formatStopwatch(elapsed)}</span>
    </div>
  );
}
