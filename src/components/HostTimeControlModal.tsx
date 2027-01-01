import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CalendarClock,
  Clock,
  Coffee,
  Loader2,
  Lock,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { LESSONS, QUESTIONS } from '../data/questions';
import {
  AiPickGoal,
  AiPickResult,
  requestAiQuestionSelection,
} from '../lib/aiTutorClient';
import { computeActiveElapsedMs, formatStopwatch } from '../lib/examService';
import { ExamRoom } from '../types/exam';

export type HostControlTab = 'time' | 'lessons' | 'ai_pick';

interface HostTimeControlModalProps {
  room: ExamRoom;
  initialTab?: HostControlTab;
  onClose: () => void;
  onPause: () => Promise<void>;
  onResume: () => Promise<void>;
  onStartBreak: (durationSec: number) => Promise<void>;
  onScheduleBreak: (atElapsedMs: number | null, durationSec: number | null) => Promise<void>;
  onSetTimeLimit: (timeLimitSec: number | null) => Promise<void>;
  onSetHighlights: (indices: number[]) => Promise<void>;
  onApplyLock: (
    unlockedIndices: number[],
    options?: { summary?: string | null; alsoHighlight?: boolean },
  ) => Promise<void>;
  onClearLock: () => Promise<void>;
  onJumpToQuestion: (index: number) => void;
}

const BREAK_PRESETS = [2, 5, 10, 15];
const LIMIT_PRESETS = [30, 45, 60, 90, 120];
const AI_COUNT_PRESETS = [10, 15, 20, 30, 50];
const AI_GOALS: { id: AiPickGoal; label: string }[] = [
  { id: 'balanced', label: 'Balanced' },
  { id: 'tricky', label: 'Tricky' },
  { id: 'quick', label: 'Quick' },
  { id: 'hard', label: 'Hardest' },
];

export function HostTimeControlModal({
  room,
  initialTab = 'time',
  onClose,
  onPause,
  onResume,
  onStartBreak,
  onScheduleBreak,
  onSetTimeLimit,
  onSetHighlights,
  onApplyLock,
  onClearLock,
  onJumpToQuestion,
}: HostTimeControlModalProps) {
  const [tab, setTab] = useState<HostControlTab>(initialTab);
  const [busy, setBusy] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Time state
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [scheduleAtMin, setScheduleAtMin] = useState(() => {
    const elapsedMin = Math.floor(computeActiveElapsedMs(room, Date.now()) / 60_000);
    return Math.max(5, Math.ceil((elapsedMin + 10) / 5) * 5);
  });
  const [scheduleDurMin, setScheduleDurMin] = useState(5);
  const [customLimitMin, setCustomLimitMin] = useState(() =>
    room.timeLimitSec ? Math.round(room.timeLimitSec / 60) : 60,
  );

  // AI picker state
  const [targetCount, setTargetCount] = useState(20);
  const [minutesAvail, setMinutesAvail] = useState(30);
  const [goal, setGoal] = useState<AiPickGoal>('balanced');
  const [selectedLessonIds, setSelectedLessonIds] = useState<number[]>(() =>
    LESSONS.map((l) => l.id),
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiPickResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeElapsedMs = computeActiveElapsedMs(room, nowMs);
  const elapsedMinNow = activeElapsedMs / 60_000;
  const hasSchedule =
    typeof room.scheduledBreakAtMs === 'number' &&
    typeof room.scheduledBreakDurationSec === 'number';

  const highlightedSet = useMemo(() => new Set(room.highlightedIndices ?? []), [room.highlightedIndices]);
  const unlockedSet = useMemo(
    () => (room.lockedMode ? new Set(room.unlockedIndices ?? []) : null),
    [room.lockedMode, room.unlockedIndices],
  );

  const candidateQuestions = useMemo(
    () => QUESTIONS.filter((q) => selectedLessonIds.includes(q.lessonId)),
    [selectedLessonIds],
  );

  const aiResultByLesson = useMemo(() => {
    if (!aiResult) return [];
    const pickSet = new Set(aiResult.selectedIndices);
    return LESSONS.map((l) => ({
      lesson: l,
      count: QUESTIONS.filter((q) => q.lessonId === l.id && pickSet.has(q.index)).length,
    })).filter((entry) => entry.count > 0);
  }, [aiResult]);

  const runAction = async (fn: () => Promise<void>, successNote?: string, closeAfter = false) => {
    setBusy(true);
    setFeedback(null);
    try {
      await fn();
      if (successNote) setFeedback(successNote);
      if (closeAfter) onClose();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const toggleLessonSelection = (lessonId: number) => {
    setSelectedLessonIds((prev) => {
      if (prev.includes(lessonId)) {
        return prev.length === 1 ? prev : prev.filter((id) => id !== lessonId);
      }
      return [...prev, lessonId].sort((a, b) => a - b);
    });
  };

  const handleRunAiPick = async () => {
    if (candidateQuestions.length === 0) return;
    setAiLoading(true);
    setAiError(null);
    setFeedback(null);
    try {
      const safeCount = Math.max(1, Math.min(candidateQuestions.length, targetCount));
      const result = await requestAiQuestionSelection({
        candidates: candidateQuestions,
        targetCount: safeCount,
        minutesAvailable: minutesAvail > 0 ? minutesAvail : null,
        goal,
      });
      setAiResult(result);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not run AI selection.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88dvh] overflow-hidden rounded-t-[10px] sm:rounded-[8px] border border-neutral-300 bg-white shadow-lg animate-sheet-up sm:animate-soft-reveal flex flex-col pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white border-b border-neutral-200 px-5 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-[5px] bg-black text-white flex items-center justify-center shrink-0">
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-black leading-tight">Host controls</h2>
              <p className="text-[11px] font-mono tabular-nums text-neutral-500">
                Active {formatStopwatch(activeElapsedMs)}
                {room.lockedMode ? ` · ${(room.unlockedIndices ?? []).length} unlocked` : ''}
                {highlightedSet.size > 0 ? ` · ${highlightedSet.size} flagged` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="win-control min-h-[34px] min-w-[34px] flex items-center justify-center text-neutral-600 hover:bg-neutral-100 hover:text-black cursor-pointer"
            aria-label="Close host controls"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="grid grid-cols-3 border-b border-neutral-200 bg-neutral-50 shrink-0">
          <button
            type="button"
            onClick={() => setTab('time')}
            className={`min-h-[40px] px-2 border-b-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer ${
              tab === 'time'
                ? 'border-black bg-white text-black font-semibold'
                : 'border-transparent text-neutral-600 hover:text-black'
            }`}
          >
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
            Time
          </button>
          <button
            type="button"
            onClick={() => setTab('lessons')}
            className={`min-h-[40px] px-2 border-b-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer ${
              tab === 'lessons'
                ? 'border-black bg-white text-black font-semibold'
                : 'border-transparent text-neutral-600 hover:text-black'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
            Lessons
          </button>
          <button
            type="button"
            onClick={() => setTab('ai_pick')}
            className={`min-h-[40px] px-2 border-b-2 inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer ${
              tab === 'ai_pick'
                ? 'border-black bg-white text-black font-semibold'
                : 'border-transparent text-neutral-600 hover:text-black'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            AI Pick
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {tab === 'time' && (
            <>
              <section>
                <p className="text-xs font-semibold text-black mb-2">Clock status</p>
                {room.isPaused ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runAction(() => onResume(), 'Exam resumed', true)}
                    className="win-control w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-black text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-45 cursor-pointer"
                  >
                    <Play className="h-4 w-4" strokeWidth={2} />
                    Resume exam for both
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runAction(() => onPause(), 'Exam paused', true)}
                    className="win-control w-full min-h-[44px] inline-flex items-center justify-center gap-2 border border-black bg-white text-black text-sm font-semibold hover:bg-neutral-100 disabled:opacity-45 cursor-pointer"
                  >
                    <Pause className="h-4 w-4" strokeWidth={2} />
                    Pause timer now
                  </button>
                )}
              </section>

              <section className="pt-5 border-t border-neutral-200">
                <div className="flex items-center gap-1.5 mb-2">
                  <Coffee className="h-3.5 w-3.5 text-black" strokeWidth={1.75} />
                  <p className="text-xs font-semibold text-black">Start a rest now</p>
                </div>
                <p className="text-xs text-neutral-500 mb-3">
                  Freezes the stopwatch for both players and starts a shared break countdown.
                </p>

                <div className="grid grid-cols-4 gap-1.5 mb-2.5">
                  {BREAK_PRESETS.map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setBreakMinutes(min)}
                      className={`win-control min-h-[36px] text-xs font-mono font-semibold border cursor-pointer ${
                        breakMinutes === min
                          ? 'bg-black text-white border-black'
                          : 'bg-neutral-50 text-black border-neutral-300 hover:border-black'
                      }`}
                    >
                      {min}m
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="custom-break-min"
                    type="number"
                    min={1}
                    max={60}
                    value={breakMinutes}
                    onChange={(e) =>
                      setBreakMinutes(Math.max(1, Math.min(60, Number(e.target.value) || 1)))
                    }
                    className="win-control w-20 min-h-[42px] px-3 border border-neutral-300 bg-neutral-50 font-mono text-sm text-black focus:outline-none focus:bg-white focus:border-black"
                  />
                  <span className="text-xs text-neutral-600 shrink-0">min</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction(() => onStartBreak(breakMinutes * 60), undefined, true)
                    }
                    className="win-control flex-1 min-h-[42px] px-4 inline-flex items-center justify-center gap-1.5 bg-black text-white text-xs font-semibold hover:bg-neutral-800 disabled:opacity-45 cursor-pointer"
                  >
                    <Coffee className="h-3.5 w-3.5" strokeWidth={2} />
                    Start {breakMinutes}m rest
                  </button>
                </div>
              </section>

              <section className="pt-5 border-t border-neutral-200">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-black" strokeWidth={1.75} />
                    <p className="text-xs font-semibold text-black">Schedule a rest</p>
                  </div>
                  {hasSchedule && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction(() => onScheduleBreak(null, null), 'Schedule cleared')}
                      className="text-[11px] font-medium text-neutral-600 hover:text-black underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {hasSchedule && room.scheduledBreakAtMs != null && room.scheduledBreakDurationSec != null && (
                  <div className="mb-3 rounded-[5px] border border-black bg-neutral-50 px-3 py-2 text-xs text-black">
                    Scheduled at{' '}
                    <strong className="font-mono">{formatStopwatch(room.scheduledBreakAtMs)}</strong> for{' '}
                    <strong className="font-mono">{Math.round(room.scheduledBreakDurationSec / 60)} min</strong>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="schedule-at-min" className="block text-[11px] text-neutral-600 mb-1">
                      At exam minute
                    </label>
                    <input
                      id="schedule-at-min"
                      type="number"
                      min={1}
                      max={360}
                      value={scheduleAtMin}
                      onChange={(e) =>
                        setScheduleAtMin(Math.max(1, Math.min(360, Number(e.target.value) || 1)))
                      }
                      className="win-control w-full min-h-[40px] px-3 border border-neutral-300 bg-neutral-50 font-mono text-sm text-black focus:outline-none focus:bg-white focus:border-black"
                    />
                  </div>
                  <div>
                    <label htmlFor="schedule-dur-min" className="block text-[11px] text-neutral-600 mb-1">
                      Rest length (min)
                    </label>
                    <input
                      id="schedule-dur-min"
                      type="number"
                      min={1}
                      max={60}
                      value={scheduleDurMin}
                      onChange={(e) =>
                        setScheduleDurMin(Math.max(1, Math.min(60, Number(e.target.value) || 1)))
                      }
                      className="win-control w-full min-h-[40px] px-3 border border-neutral-300 bg-neutral-50 font-mono text-sm text-black focus:outline-none focus:bg-white focus:border-black"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy || scheduleAtMin <= elapsedMinNow}
                  onClick={() =>
                    void runAction(
                      () => onScheduleBreak(scheduleAtMin * 60_000, scheduleDurMin * 60),
                      `Rest scheduled at ${scheduleAtMin}:00`,
                    )
                  }
                  className="win-control mt-2.5 w-full min-h-[40px] border border-black bg-white text-black text-xs font-semibold hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                >
                  {scheduleAtMin <= elapsedMinNow
                    ? 'Choose a future exam minute'
                    : `Auto-rest at ${scheduleAtMin}:00 for ${scheduleDurMin}m`}
                </button>
              </section>

              <section className="pt-5 border-t border-neutral-200">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-black" strokeWidth={1.75} />
                    <p className="text-xs font-semibold text-black">Countdown limit (optional)</p>
                  </div>
                  {room.timeLimitSec != null && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction(() => onSetTimeLimit(null), 'Switched to open stopwatch')}
                      className="text-[11px] font-medium text-neutral-600 hover:text-black underline cursor-pointer"
                    >
                      Open timer
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-1.5 mb-2.5">
                  {LIMIT_PRESETS.map((min) => {
                    const active = room.timeLimitSec === min * 60;
                    return (
                      <button
                        key={min}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setCustomLimitMin(min);
                          void runAction(() => onSetTimeLimit(min * 60), `Limit set to ${min}m`);
                        }}
                        className={`win-control min-h-[34px] text-xs font-mono font-semibold border cursor-pointer disabled:opacity-45 ${
                          active
                            ? 'bg-black text-white border-black'
                            : 'bg-neutral-50 text-black border-neutral-300 hover:border-black'
                        }`}
                      >
                        {min}m
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={360}
                    value={customLimitMin}
                    onChange={(e) =>
                      setCustomLimitMin(Math.max(1, Math.min(360, Number(e.target.value) || 1)))
                    }
                    className="win-control w-20 min-h-[38px] px-3 border border-neutral-300 bg-neutral-50 font-mono text-sm text-black focus:outline-none focus:bg-white focus:border-black"
                    aria-label="Custom exam limit in minutes"
                  />
                  <span className="text-xs text-neutral-600">min</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void runAction(
                        () => onSetTimeLimit(customLimitMin * 60),
                        `Limit set to ${customLimitMin}m`,
                      )
                    }
                    className="win-control flex-1 min-h-[38px] border border-neutral-300 bg-white text-xs font-semibold text-black hover:border-black disabled:opacity-45 cursor-pointer"
                  >
                    Apply limit
                  </button>
                </div>
              </section>
            </>
          )}

          {tab === 'lessons' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-neutral-600">
                  Highlight priority questions or lock to one lesson at a time.
                </p>
                <div className="flex items-center gap-2">
                  {highlightedSet.size > 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction(() => onSetHighlights([]), 'Highlights cleared')}
                      className="text-[11px] font-medium text-neutral-600 hover:text-black underline cursor-pointer"
                    >
                      Clear flags
                    </button>
                  )}
                  {room.lockedMode && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction(() => onClearLock(), 'All 258 questions unlocked')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-black underline cursor-pointer"
                    >
                      <Unlock className="h-3 w-3" strokeWidth={2} />
                      Unlock all
                    </button>
                  )}
                </div>
              </div>

              {room.lockedMode && (
                <div className="rounded-[6px] border border-black bg-neutral-50 px-3.5 py-2.5 text-xs text-black flex items-center justify-between gap-2">
                  <span>
                    Focus lock active:{' '}
                    <strong className="font-mono">{(room.unlockedIndices ?? []).length}</strong> / 258 unlocked
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void runAction(() => onClearLock(), 'All questions unlocked')}
                    className="win-control px-2.5 py-1 border border-black bg-white text-[11px] font-semibold hover:bg-neutral-100 cursor-pointer"
                  >
                    Unlock all
                  </button>
                </div>
              )}

              <div className="space-y-2">
                {LESSONS.map((lesson) => {
                  const lessonIndices = Array.from(
                    { length: lesson.totalCount },
                    (_, offset) => lesson.startIndex + offset,
                  );
                  const allHighlighted = lessonIndices.every((idx) => highlightedSet.has(idx));
                  const unlockedCount = unlockedSet
                    ? lessonIndices.filter((idx) => unlockedSet.has(idx)).length
                    : lesson.totalCount;

                  return (
                    <div
                      key={lesson.id}
                      className="rounded-[6px] border border-neutral-200 bg-white p-3.5 flex flex-col gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToQuestion(lesson.startIndex);
                              onClose();
                            }}
                            className="text-left text-sm font-semibold text-black hover:underline cursor-pointer"
                          >
                            L{lesson.id} · {lesson.title}
                          </button>
                          <p className="text-[11px] text-neutral-500 font-mono tabular-nums mt-0.5">
                            {lesson.mcqCount} MCQ · {lesson.tfCount} T/F · Q{lesson.startIndex + 1}–{lesson.endIndex + 1}
                            {room.lockedMode ? ` · ${unlockedCount} open` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            const next = allHighlighted
                              ? Array.from(highlightedSet).filter((i) => !lessonIndices.includes(i))
                              : Array.from(new Set([...highlightedSet, ...lessonIndices]));
                            void runAction(
                              () => onSetHighlights(next),
                              allHighlighted
                                ? `Removed highlights from L${lesson.id}`
                                : `Highlighted all of L${lesson.id}`,
                            );
                          }}
                          className={`win-control min-h-[34px] px-2.5 inline-flex items-center justify-center gap-1.5 border text-xs font-medium cursor-pointer disabled:opacity-45 ${
                            allHighlighted
                              ? 'bg-black text-white border-black'
                              : 'bg-neutral-50 text-black border-neutral-300 hover:border-black'
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" strokeWidth={1.75} />
                          {allHighlighted ? 'Unflag lesson' : 'Highlight lesson'}
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            void runAction(
                              () =>
                                onApplyLock(lessonIndices, {
                                  summary: `Focused on Lesson ${lesson.id}: ${lesson.title}.`,
                                }),
                              `Locked to Lesson ${lesson.id} (${lesson.totalCount} Qs)`,
                              false,
                            );
                            onJumpToQuestion(lesson.startIndex);
                          }}
                          className="win-control min-h-[34px] px-2.5 inline-flex items-center justify-center gap-1.5 border border-black bg-white text-black text-xs font-medium hover:bg-neutral-100 cursor-pointer disabled:opacity-45"
                        >
                          <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Only this lesson
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'ai_pick' && (
            <>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Short on time? Let AI choose the highest-value questions across your chosen lessons, then lock the rest so both of you stay focused.
              </p>

              {/* Count */}
              <section>
                <p className="text-xs font-semibold text-black mb-2">How many questions?</p>
                <div className="grid grid-cols-5 gap-1.5 mb-2">
                  {AI_COUNT_PRESETS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setTargetCount(count)}
                      className={`win-control min-h-[34px] text-xs font-mono font-semibold border cursor-pointer ${
                        targetCount === count
                          ? 'bg-black text-white border-black'
                          : 'bg-neutral-50 text-black border-neutral-300 hover:border-black'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="ai-pick-count" className="block text-[11px] text-neutral-600 mb-1">
                      Custom count
                    </label>
                    <input
                      id="ai-pick-count"
                      type="number"
                      min={1}
                      max={Math.max(1, candidateQuestions.length)}
                      value={targetCount}
                      onChange={(e) =>
                        setTargetCount(
                          Math.max(1, Math.min(candidateQuestions.length, Number(e.target.value) || 1)),
                        )
                      }
                      className="win-control w-full min-h-[38px] px-3 border border-neutral-300 bg-neutral-50 font-mono text-sm text-black focus:outline-none focus:bg-white focus:border-black"
                    />
                  </div>
                  <div>
                    <label htmlFor="ai-pick-mins" className="block text-[11px] text-neutral-600 mb-1">
                      Time left (min)
                    </label>
                    <input
                      id="ai-pick-mins"
                      type="number"
                      min={5}
                      max={240}
                      value={minutesAvail}
                      onChange={(e) =>
                        setMinutesAvail(Math.max(5, Math.min(240, Number(e.target.value) || 15)))
                      }
                      className="win-control w-full min-h-[38px] px-3 border border-neutral-300 bg-neutral-50 font-mono text-sm text-black focus:outline-none focus:bg-white focus:border-black"
                    />
                  </div>
                </div>
              </section>

              {/* Goal */}
              <section>
                <p className="text-xs font-semibold text-black mb-2">Focus style</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {AI_GOALS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGoal(item.id)}
                      className={`win-control min-h-[34px] px-2 text-xs font-medium border cursor-pointer ${
                        goal === item.id
                          ? 'bg-black text-white border-black font-semibold'
                          : 'bg-neutral-50 text-black border-neutral-300 hover:border-black'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Lesson scope */}
              <section>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold text-black">
                    Lessons ({selectedLessonIds.length}/7 · {candidateQuestions.length} Qs)
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedLessonIds(LESSONS.map((l) => l.id))}
                    className="text-[11px] font-medium text-neutral-600 hover:text-black underline cursor-pointer"
                  >
                    All
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LESSONS.map((lesson) => {
                    const active = selectedLessonIds.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => toggleLessonSelection(lesson.id)}
                        className={`win-control min-h-[32px] px-2.5 text-[11px] font-medium border cursor-pointer ${
                          active
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-neutral-600 border-neutral-300 hover:border-black'
                        }`}
                      >
                        L{lesson.id} {lesson.shortTitle}
                      </button>
                    );
                  })}
                </div>
              </section>

              <button
                type="button"
                disabled={aiLoading || busy}
                onClick={() => void handleRunAiPick()}
                className="win-control w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-black text-white text-sm font-semibold hover:bg-neutral-800 disabled:opacity-45 cursor-pointer"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                    Selecting best questions…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                    Ask AI to pick {Math.min(targetCount, candidateQuestions.length)} questions
                  </>
                )}
              </button>

              {aiError && (
                <div className="rounded-[5px] border border-black bg-neutral-100 px-3 py-2 text-xs text-black">
                  {aiError}
                </div>
              )}

              {aiResult && (
                <div className="rounded-[6px] border border-black bg-neutral-50 p-4 space-y-3 animate-soft-reveal">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-black">
                        AI picked {aiResult.selectedIndices.length} questions
                      </p>
                      <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                        {aiResult.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {aiResultByLesson.map(({ lesson, count }) => (
                      <span
                        key={lesson.id}
                        className="px-2 py-0.5 rounded-[4px] border border-neutral-300 bg-white text-[11px] font-mono text-black"
                      >
                        L{lesson.id}: {count}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        void runAction(
                          () =>
                            onApplyLock(aiResult.selectedIndices, {
                              summary: aiResult.summary,
                              alsoHighlight: true,
                            }),
                          `Locked others — ${aiResult.selectedIndices.length} active`,
                          true,
                        );
                        onJumpToQuestion(aiResult.selectedIndices[0]);
                      }}
                      className="win-control min-h-[40px] px-3 inline-flex items-center justify-center gap-1.5 bg-black text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer disabled:opacity-45"
                    >
                      <Lock className="h-3.5 w-3.5" strokeWidth={2} />
                      Lock others & start
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void runAction(
                          () => onSetHighlights(aiResult.selectedIndices),
                          `Highlighted ${aiResult.selectedIndices.length} questions`,
                        )
                      }
                      className="win-control min-h-[40px] px-3 inline-flex items-center justify-center gap-1.5 border border-black bg-white text-black text-xs font-semibold hover:bg-neutral-100 cursor-pointer disabled:opacity-45"
                    >
                      <Bookmark className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Highlight only
                    </button>
                  </div>
                </div>
              )}

              {room.lockedMode && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runAction(() => onClearLock(), 'All questions unlocked')}
                  className="win-control w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 border border-neutral-300 bg-white text-xs font-medium text-black hover:border-black cursor-pointer disabled:opacity-45"
                >
                  <Unlock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Clear lock & unlock all 258
                </button>
              )}
            </>
          )}

          {feedback && (
            <p className="text-xs text-black bg-neutral-100 border border-neutral-300 rounded-[5px] px-3 py-2">
              {feedback}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
