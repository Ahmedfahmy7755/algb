import { useEffect, useState } from 'react';
import { Coffee, MessageSquare, Pause, Play, Plus, Sparkles } from 'lucide-react';
import { formatStopwatch, timestampToMillis } from '../lib/examService';
import { ExamRoom } from '../types/exam';

interface RestBreakOverlayProps {
  room: ExamRoom;
  isHost: boolean;
  hostName: string;
  onResume: () => Promise<void>;
  onExtendBreak: (addSec: number) => Promise<void>;
  onOpenChat: () => void;
  onOpenAi: () => void;
}

export function RestBreakOverlay({
  room,
  isHost,
  hostName,
  onResume,
  onExtendBreak,
  onOpenChat,
  onOpenAi,
}: RestBreakOverlayProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);

  const breakUntilMs = timestampToMillis(room.breakUntil);
  const isTimedBreak = breakUntilMs !== null;

  useEffect(() => {
    if (!isTimedBreak) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [isTimedBreak]);

  const remainingMs = breakUntilMs ? Math.max(0, breakUntilMs - nowMs) : 0;
  const totalSec = room.breakDurationSec ?? 0;
  const progressPct =
    isTimedBreak && totalSec > 0
      ? Math.max(0, Math.min(100, (remainingMs / (totalSec * 1000)) * 100))
      : 0;

  const handleAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isTimedBreak ? 'Rest break active' : 'Exam paused'}
    >
      <div className="w-full max-w-sm win-surface border-black p-6 sm:p-7 text-center animate-soft-reveal">
        <div className="mx-auto h-12 w-12 rounded-[6px] bg-black text-white flex items-center justify-center mb-4">
          {isTimedBreak ? (
            <Coffee className="h-6 w-6" strokeWidth={1.75} />
          ) : (
            <Pause className="h-6 w-6" strokeWidth={1.75} />
          )}
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-black">
          {isTimedBreak ? 'Rest break' : 'Exam paused'}
        </h2>
        <p className="mt-1 text-xs text-neutral-600">
          {isHost
            ? 'The stopwatch is frozen for both of you.'
            : `Paused by ${hostName}. The timer is frozen.`}
        </p>

        {isTimedBreak ? (
          <div className="mt-5">
            <p className="font-mono tabular-nums text-5xl font-semibold tracking-tight text-black">
              {formatStopwatch(remainingMs)}
            </p>
            {totalSec > 0 && (
              <div className="mt-4 h-1.5 w-full rounded-[2px] bg-neutral-200 overflow-hidden">
                <div
                  className="h-full bg-black transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}
          </div>
        ) : (
          <p className="mt-4 font-mono text-sm text-neutral-500">
            Waiting for host to resume…
          </p>
        )}

        {isHost && (
          <div className="mt-6 space-y-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleAction(onResume)}
              className="win-control w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-black text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-45 cursor-pointer"
            >
              <Play className="h-4 w-4" strokeWidth={2} />
              {isTimedBreak ? 'End rest & resume' : 'Resume exam'}
            </button>

            {isTimedBreak && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleAction(() => onExtendBreak(60))}
                  className="win-control min-h-[38px] inline-flex items-center justify-center gap-1 border border-neutral-300 bg-white text-xs font-medium text-black hover:border-black disabled:opacity-45 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  1 min
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleAction(() => onExtendBreak(300))}
                  className="win-control min-h-[38px] inline-flex items-center justify-center gap-1 border border-neutral-300 bg-white text-xs font-medium text-black hover:border-black disabled:opacity-45 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  5 min
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-neutral-200 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenChat}
            className="win-control min-h-[38px] inline-flex items-center justify-center gap-1.5 border border-neutral-300 bg-neutral-50 text-xs font-medium text-black hover:border-black cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
            Chat
          </button>
          <button
            type="button"
            onClick={onOpenAi}
            className="win-control min-h-[38px] inline-flex items-center justify-center gap-1.5 border border-neutral-300 bg-neutral-50 text-xs font-medium text-black hover:border-black cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            Ask AI
          </button>
        </div>
      </div>
    </div>
  );
}
