import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  SkipForward,
  Users,
  XCircle,
} from 'lucide-react';
import { MCQ_COUNT, QUESTIONS, TF_COUNT } from '../data/questions';
import { computeScoreMetrics } from '../lib/examService';
import { ExamRoom, PlayerAnswer, PlayerProfile, TOTAL_QUESTIONS } from '../types/exam';
import { MathText } from './MathText';
import { PlayerSideRail } from './PlayerSideRail';
import { Stopwatch } from './Stopwatch';

interface ExamScreenProps {
  room: ExamRoom;
  currentUserUid: string;
  players: PlayerProfile[];
  myAnswers: Record<number, PlayerAnswer>;
  opponentAnswers: Record<number, PlayerAnswer>;
  currentIndex: number;
  submitting: boolean;
  onSelectOption: (questionIndex: number, optionIndex: number) => Promise<void>;
  onSkipQuestion: (questionIndex: number) => Promise<void>;
  onNavigate: (nextIndex: number) => void;
  onFinishExam: (endForBoth: boolean) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function ExamScreen({
  room,
  currentUserUid,
  players,
  myAnswers,
  opponentAnswers,
  currentIndex,
  submitting,
  onSelectOption,
  onSkipQuestion,
  onNavigate,
  onFinishExam,
}: ExamScreenProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);

  const question = QUESTIONS[currentIndex];
  const myAnswer = myAnswers[currentIndex];
  const opponentAnswer = opponentAnswers[currentIndex];
  const me = players.find((p) => p.uid === currentUserUid) ?? null;
  const opponent = players.find((p) => p.uid !== currentUserUid) ?? null;

  const isAnswered = myAnswer?.status === 'answered';
  const isSkipped = myAnswer?.status === 'skipped';
  const myMetrics = computeScoreMetrics(me);
  const oppMetrics = computeScoreMetrics(opponent);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showFinishModal || drawerOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowRight' && currentIndex < TOTAL_QUESTIONS - 1) {
        onNavigate(currentIndex + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onNavigate(currentIndex - 1);
      } else if (e.key.toLowerCase() === 's' && !isAnswered && !submitting) {
        void onSkipQuestion(currentIndex);
      } else if (!isAnswered && !submitting) {
        if (question.type === 'mcq') {
          const idx = ['1', '2', '3', '4'].indexOf(e.key);
          if (idx !== -1) void onSelectOption(currentIndex, idx);
        } else {
          if (e.key.toLowerCase() === 't' || e.key === '1') {
            void onSelectOption(currentIndex, 0);
          } else if (e.key.toLowerCase() === 'f' || e.key === '2') {
            void onSelectOption(currentIndex, 1);
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentIndex,
    drawerOpen,
    isAnswered,
    onNavigate,
    onSelectOption,
    onSkipQuestion,
    question.type,
    showFinishModal,
    submitting,
  ]);

  const formatOptionLabel = (optionIndex: number) =>
    question.type === 'mcq'
      ? `${OPTION_LETTERS[optionIndex]}`
      : question.options[optionIndex];

  const sectionLabel =
    question.type === 'mcq'
      ? `MCQ ${currentIndex + 1} of ${MCQ_COUNT}`
      : `True/False ${currentIndex - MCQ_COUNT + 1} of ${TF_COUNT}`;

  return (
    <div className="min-h-dvh bg-slate-50 flex flex-col">
      {/* Compact Sticky Top Bar (56px <= 15% mobile height) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Combinatorics Duel
          </span>
          <span className="hidden sm:inline text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
            {room.roomId}
          </span>
        </div>

        <Stopwatch startedAt={room.startedAt} finishedAt={room.finishedAt} />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="h-4 w-4 text-blue-700" />
            <span className="font-mono tabular-nums">{myMetrics.markLabel}</span>
            {opponent && (
              <span className="text-slate-400 font-mono tabular-nums">
                / {oppMetrics.markLabel}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowFinishModal(true)}
            className="hidden lg:inline-flex min-h-[38px] px-3.5 items-center gap-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" />
            Finish
          </button>
        </div>
      </header>

      {/* Main Two-Zone Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 lg:py-8 pb-24 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Stage */}
        <section className="lg:col-span-8 min-w-0">
          {/* Thin Section Progress Indicator */}
          <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 min-w-0 truncate">
              <span className="font-medium text-slate-700 whitespace-nowrap">{sectionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{question.setLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{question.sourceNumber}</span>
            </div>
            <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
              {currentIndex + 1}/{TOTAL_QUESTIONS}
            </span>
          </div>

          {/* Primary Question Card */}
          <article className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
            {/* Section transition cue at boundary */}
            {currentIndex === MCQ_COUNT && (
              <p className="mb-3 text-xs font-medium text-blue-700">
                All {MCQ_COUNT} MCQs complete — now starting True / False
              </p>
            )}

            {isSkipped && (
              <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                <SkipForward className="h-3.5 w-3.5" />
                Skipped — answer now or skip again
              </div>
            )}

            <h1 className="text-lg sm:text-xl font-medium text-slate-900 leading-[1.65]">
              <MathText text={question.prompt} />
            </h1>

            {/* Options */}
            <div
              className={`mt-6 ${
                question.type === 'tf'
                  ? 'grid grid-cols-2 gap-3'
                  : 'flex flex-col gap-3'
              }`}
            >
              {question.options.map((option, optIdx) => {
                const isSelected = myAnswer?.status === 'answered' && myAnswer.selectedOption === optIdx;
                const isCorrectOption = optIdx === question.correctIndex;
                const oppPickedThis =
                  isAnswered &&
                  opponentAnswer?.status === 'answered' &&
                  opponentAnswer.selectedOption === optIdx;

                let stateClass =
                  'bg-white border-slate-200 text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';
                if (isAnswered) {
                  if (isCorrectOption) {
                    stateClass = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                  } else if (isSelected && !isCorrectOption) {
                    stateClass = 'bg-rose-50 border-rose-400 text-rose-950';
                  } else {
                    stateClass = 'bg-slate-50 border-slate-200 text-slate-500';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={isAnswered || submitting}
                    onClick={() => void onSelectOption(currentIndex, optIdx)}
                    className={`w-full min-h-[56px] px-4 py-3.5 rounded-xl border text-left transition-colors duration-150 flex items-center justify-between gap-3 ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                    } ${stateClass}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {question.type === 'mcq' && (
                        <span
                          className={`h-8 w-8 rounded-lg flex items-center justify-center font-mono text-xs font-semibold shrink-0 ${
                            isAnswered && isCorrectOption
                              ? 'bg-emerald-600 text-white'
                              : isAnswered && isSelected
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                      )}
                      <span className="text-base font-medium leading-snug break-words">
                        <MathText text={option} />
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {oppPickedThis && opponent && (
                        <span className="text-xs font-medium text-slate-700 truncate max-w-[90px]">
                          {opponent.name.split(' ')[0]}
                        </span>
                      )}
                      {isAnswered && isCorrectOption && (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                      )}
                      {isAnswered && isSelected && !isCorrectOption && (
                        <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Instant Correction + Explanation */}
            {isAnswered && (
              <div className="mt-6 pt-5 border-t border-slate-200">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
                  {myAnswer.isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-rose-700">
                      <XCircle className="h-4 w-4" />
                      Incorrect
                    </span>
                  )}
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-700 font-medium">
                    Answer: <MathText text={question.options[question.correctIndex]} />
                  </span>
                </div>

                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
                  <MathText text={question.explanation} />
                </p>

                {/* Live Both-Players Result Row */}
                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5">
                    <span className="font-semibold text-slate-900 truncate">
                      {me?.name ?? 'You'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                        myAnswer.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {myAnswer.isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      {myAnswer.selectedOption !== null
                        ? formatOptionLabel(myAnswer.selectedOption)
                        : '—'}{' '}
                      ({myAnswer.isCorrect ? 'Right' : 'Wrong'})
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5">
                    <span className="font-semibold text-slate-900 truncate">
                      {opponent?.name ?? 'Opponent'}
                    </span>
                    {opponentAnswer?.status === 'answered' ? (
                      <span
                        className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                          opponentAnswer.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {opponentAnswer.isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {opponentAnswer.selectedOption !== null
                          ? formatOptionLabel(opponentAnswer.selectedOption)
                          : '—'}{' '}
                        ({opponentAnswer.isCorrect ? 'Right' : 'Wrong'})
                      </span>
                    ) : opponentAnswer?.status === 'skipped' ? (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-700 whitespace-nowrap">
                        <SkipForward className="h-3.5 w-3.5" />
                        Skipped
                      </span>
                    ) : (
                      <span className="text-slate-500 whitespace-nowrap">Not answered yet</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Quiet opponent status while current user hasn't answered */}
            {!isAnswered && opponent && opponentAnswer && (
              <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500">
                {opponentAnswer.status === 'answered'
                  ? `${opponent.name} has already answered this question — submit your answer to see both corrections.`
                  : `${opponent.name} skipped this question.`}
              </div>
            )}
          </article>

          {/* Desktop Action Bar */}
          <div className="hidden lg:flex mt-5 items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => onNavigate(currentIndex - 1)}
              className="min-h-[46px] px-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            <div className="flex items-center gap-3">
              {!isAnswered && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void onSkipQuestion(currentIndex)}
                  className="min-h-[46px] px-4 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 text-sm font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                  Skip
                </button>
              )}

              {currentIndex < TOTAL_QUESTIONS - 1 ? (
                <button
                  type="button"
                  onClick={() => onNavigate(currentIndex + 1)}
                  className="min-h-[46px] px-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  Next question
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowFinishModal(true)}
                  className="min-h-[46px] px-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Flag className="h-4 w-4" />
                  Finish exam
                </button>
              )}
            </div>
          </div>

          <p className="hidden lg:block mt-3 text-xs text-slate-400">
            Keyboard: 1–4 for MCQ · T/F for True/False · S to skip · Arrow keys to navigate
          </p>
        </section>

        {/* Desktop Side Rail */}
        <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20">
          <PlayerSideRail
            currentUserUid={currentUserUid}
            players={players}
            myAnswers={myAnswers}
            opponentAnswers={opponentAnswers}
            currentIndex={currentIndex}
            onJumpToQuestion={onNavigate}
            onRequestFinish={() => setShowFinishModal(true)}
          />
        </div>
      </main>

      {/* Mobile Bottom Thumb Action Bar (compact, 64px) */}
      <nav
        aria-label="Question navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 flex items-center gap-2"
      >
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => onNavigate(currentIndex - 1)}
          className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 disabled:opacity-40 cursor-pointer"
          aria-label="Previous question"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        {!isAnswered && (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void onSkipQuestion(currentIndex)}
            className="flex-1 min-h-[46px] px-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 text-sm font-medium text-amber-900 disabled:opacity-50 cursor-pointer"
          >
            <SkipForward className="h-4 w-4" />
            Skip
          </button>
        )}

        {currentIndex < TOTAL_QUESTIONS - 1 ? (
          <button
            type="button"
            onClick={() => onNavigate(currentIndex + 1)}
            className="flex-[1.4] min-h-[46px] px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 text-white text-sm font-semibold active:scale-[0.98] transition-transform cursor-pointer"
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowFinishModal(true)}
            className="flex-[1.4] min-h-[46px] px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
          >
            <Flag className="h-4 w-4" />
            Finish
          </button>
        )}
      </nav>

      {/* Mobile Slide-Up Progress Drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-h-[85dvh] rounded-t-3xl bg-white overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />
            <div className="overflow-y-auto px-3 pb-4 flex-1">
              <PlayerSideRail
                currentUserUid={currentUserUid}
                players={players}
                myAnswers={myAnswers}
                opponentAnswers={opponentAnswers}
                currentIndex={currentIndex}
                onJumpToQuestion={onNavigate}
                onRequestFinish={() => setShowFinishModal(true)}
                isMobileDrawer={true}
                onCloseMobile={() => setDrawerOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Finish Exam Confirmation Modal */}
      {showFinishModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowFinishModal(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-slate-900">Finish exam?</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Your final mark will be calculated strictly from the{' '}
              <span className="font-mono font-semibold text-slate-900">
                {myMetrics.answered}
              </span>{' '}
              questions you answered ({myMetrics.correct} correct · {myMetrics.wrong} wrong ·{' '}
              {myMetrics.skipped} skipped).
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowFinishModal(false);
                  void onFinishExam(true);
                }}
                className="w-full min-h-[46px] rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
              >
                End exam & show leaderboard for both
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFinishModal(false);
                  void onFinishExam(false);
                }}
                className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Finish only my attempt
              </button>
              <button
                type="button"
                onClick={() => setShowFinishModal(false)}
                className="w-full min-h-[42px] text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Keep solving
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
