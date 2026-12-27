import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Flag,
  Grid3X3,
  MessageSquare,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { MCQ_COUNT, QUESTIONS, TF_COUNT } from '../data/questions';
import { computeScoreMetrics, getInitials } from '../lib/examService';
import {
  ChatMessage,
  ExamRoom,
  MessageKind,
  PlayerAnswer,
  PlayerProfile,
  TOTAL_QUESTIONS,
} from '../types/exam';
import { MathText } from './MathText';
import { PlayerSideRail, RailTab } from './PlayerSideRail';
import { Stopwatch } from './Stopwatch';

interface ExamScreenProps {
  room: ExamRoom;
  currentUserUid: string;
  players: PlayerProfile[];
  myAnswers: Record<number, PlayerAnswer>;
  opponentAnswers: Record<number, PlayerAnswer>;
  messages: ChatMessage[];
  currentIndex: number;
  submitting: boolean;
  onSelectOption: (questionIndex: number, optionIndex: number) => Promise<void>;
  onSkipQuestion: (questionIndex: number) => Promise<void>;
  onSendMessage: (text: string, kind?: MessageKind, refQuestionIndex?: number | null) => Promise<void>;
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
  messages,
  currentIndex,
  submitting,
  onSelectOption,
  onSkipQuestion,
  onSendMessage,
  onNavigate,
  onFinishExam,
}: ExamScreenProps) {
  const [desktopTab, setDesktopTab] = useState<RailTab>('progress');
  const [mobileSheet, setMobileSheet] = useState<RailTab | null>(null);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [lastSeenMsgCount, setLastSeenMsgCount] = useState(messages.length);
  const [toastMsg, setToastMsg] = useState<ChatMessage | null>(null);
  const prevMsgLengthRef = useRef(messages.length);

  const isChatOpen =
    (typeof window !== 'undefined' && window.innerWidth >= 1024 && desktopTab === 'chat') ||
    mobileSheet === 'chat';

  useEffect(() => {
    if (messages.length > prevMsgLengthRef.current) {
      const latest = messages[messages.length - 1];
      if (isChatOpen) {
        setLastSeenMsgCount(messages.length);
      } else if (latest && latest.senderUid !== currentUserUid) {
        setToastMsg(latest);
        const timer = window.setTimeout(() => setToastMsg(null), 3800);
        prevMsgLengthRef.current = messages.length;
        return () => window.clearTimeout(timer);
      }
    }
    prevMsgLengthRef.current = messages.length;
  }, [messages, currentUserUid, isChatOpen]);

  const unreadCount = Math.max(0, messages.length - lastSeenMsgCount);

  const openChat = () => {
    setToastMsg(null);
    setLastSeenMsgCount(messages.length);
    if (window.innerWidth >= 1024) {
      setDesktopTab('chat');
    } else {
      setMobileSheet('chat');
    }
  };

  const handleDesktopTabChange = (tab: RailTab) => {
    setDesktopTab(tab);
    if (tab === 'chat') {
      setLastSeenMsgCount(messages.length);
      setToastMsg(null);
    }
  };

  const handleMobileTabChange = (tab: RailTab) => {
    setMobileSheet(tab);
    if (tab === 'chat') {
      setLastSeenMsgCount(messages.length);
      setToastMsg(null);
    }
  };

  const question = QUESTIONS[currentIndex];
  const myAnswer = myAnswers[currentIndex];
  const opponentAnswer = opponentAnswers[currentIndex];
  const me = players.find((p) => p.uid === currentUserUid) ?? null;
  const opponent = players.find((p) => p.uid !== currentUserUid) ?? null;

  const isAnswered = myAnswer?.status === 'answered';
  const isSkipped = myAnswer?.status === 'skipped';
  const myMetrics = computeScoreMetrics(me);
  const oppMetrics = computeScoreMetrics(opponent);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showFinishModal || mobileSheet) return;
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
    isAnswered,
    mobileSheet,
    onNavigate,
    onSelectOption,
    onSkipQuestion,
    question.type,
    showFinishModal,
    submitting,
  ]);

  const handleCopyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(room.roomId);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  const formatOptionLabel = (optionIndex: number) =>
    question.type === 'mcq' ? OPTION_LETTERS[optionIndex] : question.options[optionIndex];

  const sectionLabel =
    question.type === 'mcq'
      ? `MCQ ${currentIndex + 1} / ${MCQ_COUNT}`
      : `True/False ${currentIndex - MCQ_COUNT + 1} / ${TF_COUNT}`;

  const overallProgressPct = Math.round(((currentIndex + 1) / TOTAL_QUESTIONS) * 100);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Calm, Minimal Sticky Header */}
      <header className="sticky top-0 z-30 h-12 win-mica border-b border-neutral-200 px-3 sm:px-6 flex items-center justify-between gap-2 pt-safe">
        <button
          type="button"
          onClick={handleCopyRoomCode}
          className="win-control min-h-[32px] px-2.5 inline-flex items-center gap-1.5 border border-neutral-300 bg-white hover:border-black text-xs font-mono font-medium text-black whitespace-nowrap shrink-0 cursor-pointer"
          title="Copy room code"
        >
          {copiedCode ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2} />
          ) : (
            <Copy className="h-3 w-3 text-neutral-500" strokeWidth={1.75} />
          )}
          {room.roomId}
        </button>

        <Stopwatch startedAt={room.startedAt} finishedAt={room.finishedAt} />

        <button
          type="button"
          onClick={() => setShowFinishModal(true)}
          className="win-control min-h-[32px] px-2.5 inline-flex items-center gap-1.5 border border-neutral-300 bg-white text-xs font-medium text-black hover:border-black whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Finish exam"
        >
          <Flag className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">Finish</span>
        </button>
      </header>

      {/* Quiet Mobile Score Strip */}
      <button
        type="button"
        onClick={() => handleMobileTabChange('progress')}
        className="lg:hidden w-full bg-white border-b border-neutral-200 px-4 py-2 flex items-center justify-between gap-3 text-xs cursor-pointer"
      >
        <span className="truncate text-black font-medium">
          {me?.name ?? 'You'}{' '}
          <span className="font-mono tabular-nums font-semibold">{myMetrics.markLabel}</span>
        </span>
        <span className="truncate text-neutral-600">
          {opponent ? (
            <>
              {opponent.name}{' '}
              <span className="font-mono tabular-nums text-black font-medium">
                {oppMetrics.markLabel}
              </span>
              <span className="font-mono tabular-nums text-neutral-400">
                {' '}· Q{opponent.currentIndex + 1}
              </span>
            </>
          ) : (
            'Waiting for partner'
          )}
        </span>
      </button>

      {/* Main Focused Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 min-w-0">
          {/* Minimal Counter Line */}
          <div className="mb-2 px-0.5 flex items-center justify-between text-xs text-neutral-500">
            <span className="font-medium text-black">{sectionLabel}</span>
            <span className="font-mono tabular-nums">
              {currentIndex + 1} / {TOTAL_QUESTIONS}
            </span>
          </div>

          {/* Quiet Question Card */}
          <article
            key={question.id}
            className="win-surface overflow-hidden animate-soft-reveal"
          >
            <div className="h-[2px] w-full bg-neutral-200">
              <div
                className="h-full bg-black transition-all duration-300"
                style={{ width: `${overallProgressPct}%` }}
              />
            </div>

            <div className="p-5 sm:p-8">
              {currentIndex === MCQ_COUNT && (
                <p className="mb-3 text-xs font-medium text-neutral-600">
                  Part 2 · True / False
                </p>
              )}

              {isSkipped && (
                <p className="mb-3 inline-flex items-center gap-1.5 text-xs text-neutral-600">
                  <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Skipped earlier
                </p>
              )}

              <h1 className="text-[17px] sm:text-xl font-medium text-black leading-[1.65] text-balance">
                <MathText text={question.prompt} />
              </h1>

              {/* Clean Tactile Options */}
              <div
                className={`mt-6 ${
                  question.type === 'tf'
                    ? 'grid grid-cols-2 gap-3'
                    : 'flex flex-col gap-2.5'
                }`}
              >
                {question.options.map((option, optIdx) => {
                  const isSelected =
                    myAnswer?.status === 'answered' && myAnswer.selectedOption === optIdx;
                  const isCorrectOption = optIdx === question.correctIndex;
                  const oppPickedThis =
                    isAnswered &&
                    opponentAnswer?.status === 'answered' &&
                    opponentAnswer.selectedOption === optIdx;

                  let stateClass =
                    'bg-white border-neutral-300 text-black hover:border-black';
                  if (isAnswered) {
                    if (isCorrectOption) {
                      stateClass = 'bg-neutral-50 border-black border-[1.5px] text-black font-medium';
                    } else if (isSelected && !isCorrectOption) {
                      stateClass = 'win-hatch border-neutral-600 border-dashed text-black';
                    } else {
                      stateClass = 'bg-white border-neutral-200 text-neutral-400';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered || submitting}
                      onClick={() => void onSelectOption(currentIndex, optIdx)}
                      className={`win-control w-full min-h-[54px] px-4 py-3 border text-left flex items-center justify-between gap-3 ${
                        isAnswered
                          ? 'cursor-default'
                          : 'cursor-pointer active:scale-[0.99]'
                      } ${stateClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {question.type === 'mcq' && (
                          <span
                            className={`h-7 w-7 rounded-[4px] border flex items-center justify-center font-mono text-xs font-semibold shrink-0 ${
                              isAnswered && isCorrectOption
                                ? 'bg-black border-black text-white'
                                : isAnswered && isSelected
                                  ? 'bg-white border-black text-black'
                                  : 'bg-neutral-50 border-neutral-300 text-neutral-700'
                            }`}
                          >
                            {OPTION_LETTERS[optIdx]}
                          </span>
                        )}
                        <span
                          className={`text-[15px] leading-snug break-words ${
                            question.type === 'tf' ? 'w-full text-center font-semibold' : ''
                          }`}
                        >
                          <MathText text={option} />
                        </span>
                      </div>

                      {(oppPickedThis || (isAnswered && (isCorrectOption || isSelected))) && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {oppPickedThis && opponent && (
                            <span
                              className="h-5 px-1.5 rounded-[4px] border border-black bg-white text-black text-[10px] font-mono font-semibold flex items-center justify-center"
                              title={`${opponent.name} chose this`}
                            >
                              {getInitials(opponent.name)}
                            </span>
                          )}
                          {isAnswered && isCorrectOption && (
                            <CheckCircle2 className="h-4.5 w-4.5 text-black shrink-0" strokeWidth={2} />
                          )}
                          {isAnswered && isSelected && !isCorrectOption && (
                            <XCircle className="h-4.5 w-4.5 text-black shrink-0" strokeWidth={2} />
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Simple, Quiet Correction */}
              {isAnswered && (
                <div className="mt-6 pt-5 border-t border-neutral-200 animate-soft-reveal space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-black">
                      {myAnswer.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4" strokeWidth={2.25} />
                      ) : (
                        <XCircle className="h-4 w-4" strokeWidth={2.25} />
                      )}
                      {myAnswer.isCorrect ? 'Correct' : 'Incorrect'}
                    </span>

                    <span className="text-xs text-neutral-600">
                      {opponent?.name ?? 'Partner'}:{' '}
                      {opponentAnswer?.status === 'answered' ? (
                        <span className="font-medium text-black">
                          {opponentAnswer.selectedOption !== null
                            ? formatOptionLabel(opponentAnswer.selectedOption)
                            : '—'}{' '}
                          ({opponentAnswer.isCorrect ? 'Right' : 'Wrong'})
                        </span>
                      ) : opponentAnswer?.status === 'skipped' ? (
                        'Skipped'
                      ) : (
                        'Pending'
                      )}
                    </span>
                  </div>

                  <p className="text-sm text-neutral-700 leading-relaxed">
                    <MathText text={question.explanation} />
                  </p>
                </div>
              )}

              {/* Subtle Hint Only When Partner Already Acted */}
              {!isAnswered &&
                opponent &&
                (opponentAnswer?.status === 'answered' || opponentAnswer?.status === 'skipped') && (
                  <p className="mt-5 pt-4 border-t border-neutral-100 text-xs text-neutral-500">
                    {opponentAnswer.status === 'answered'
                      ? `${opponent.name} answered — pick to reveal both.`
                      : `${opponent.name} skipped this question.`}
                  </p>
                )}
            </div>
          </article>

          {/* Clean Desktop Navigation */}
          <div className="hidden lg:flex mt-4 items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => onNavigate(currentIndex - 1)}
              className="win-control min-h-[42px] px-4 inline-flex items-center gap-2 border border-neutral-300 bg-white text-sm font-medium text-black hover:border-black disabled:opacity-35 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              Previous
            </button>

            <div className="flex items-center gap-2.5">
              {!isAnswered && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void onSkipQuestion(currentIndex)}
                  className="win-control min-h-[42px] px-4 inline-flex items-center gap-2 border border-neutral-300 bg-white text-sm font-medium text-black hover:border-black disabled:opacity-45 cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" strokeWidth={1.75} />
                  Skip
                </button>
              )}

              {currentIndex < TOTAL_QUESTIONS - 1 ? (
                <button
                  type="button"
                  onClick={() => onNavigate(currentIndex + 1)}
                  className="win-control min-h-[42px] px-5 inline-flex items-center gap-2 bg-black text-white text-sm font-semibold hover:bg-neutral-800 cursor-pointer"
                >
                  Next
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowFinishModal(true)}
                  className="win-control min-h-[42px] px-5 inline-flex items-center gap-2 bg-black text-white text-sm font-semibold hover:bg-neutral-800 cursor-pointer"
                >
                  <Flag className="h-4 w-4" strokeWidth={1.75} />
                  Finish
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Quiet Desktop Side Pane */}
        <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-[68px]">
          <PlayerSideRail
            currentUserUid={currentUserUid}
            players={players}
            myAnswers={myAnswers}
            opponentAnswers={opponentAnswers}
            currentIndex={currentIndex}
            messages={messages}
            unreadCount={unreadCount}
            activeTab={desktopTab}
            onTabChange={handleDesktopTabChange}
            onSendMessage={onSendMessage}
            onJumpToQuestion={onNavigate}
            onRequestFinish={() => setShowFinishModal(true)}
          />
        </div>
      </main>

      {/* Subtle Incoming Message Toast */}
      {toastMsg && (
        <button
          type="button"
          onClick={openChat}
          className="fixed bottom-20 lg:bottom-6 right-3 sm:right-6 z-40 max-w-[calc(100vw-1.5rem)] sm:max-w-xs win-surface border-black px-3.5 py-2.5 flex items-center gap-2.5 text-left animate-soft-reveal cursor-pointer"
        >
          <MessageSquare className="h-4 w-4 text-black shrink-0" strokeWidth={1.75} />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-black truncate">{toastMsg.senderName}</p>
            <p className="text-xs text-neutral-600 truncate">{toastMsg.text}</p>
          </div>
        </button>
      )}

      {/* Mobile Thumb-Zone Command Bar */}
      <nav
        aria-label="Exam actions"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 win-mica border-t border-neutral-300 px-3 pt-2 pb-safe flex items-center gap-2"
      >
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => onNavigate(currentIndex - 1)}
          className="win-control min-h-[46px] min-w-[46px] flex items-center justify-center border border-neutral-300 bg-white text-black disabled:opacity-35 cursor-pointer shrink-0"
          aria-label="Previous question"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
        </button>

        {!isAnswered && (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void onSkipQuestion(currentIndex)}
            className="win-control min-h-[46px] px-3.5 inline-flex items-center justify-center gap-1 border border-neutral-300 bg-white text-xs font-medium text-black disabled:opacity-45 cursor-pointer shrink-0"
          >
            <SkipForward className="h-4 w-4" strokeWidth={1.75} />
            Skip
          </button>
        )}

        {currentIndex < TOTAL_QUESTIONS - 1 ? (
          <button
            type="button"
            onClick={() => onNavigate(currentIndex + 1)}
            className="win-control flex-1 min-h-[46px] px-4 inline-flex items-center justify-center gap-1.5 bg-black text-white text-sm font-semibold active:scale-[0.99] cursor-pointer"
          >
            Next
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowFinishModal(true)}
            className="win-control flex-1 min-h-[46px] px-4 inline-flex items-center justify-center gap-1.5 bg-black text-white text-sm font-semibold cursor-pointer"
          >
            <Flag className="h-4 w-4" strokeWidth={1.75} />
            Finish
          </button>
        )}

        <button
          type="button"
          onClick={() => handleMobileTabChange('chat')}
          className="win-control relative min-h-[46px] min-w-[46px] flex items-center justify-center border border-neutral-300 bg-white text-black cursor-pointer shrink-0"
          aria-label="Open chat"
        >
          <MessageSquare className="h-5 w-5" strokeWidth={1.75} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-[4px] bg-black text-white font-mono text-[10px] font-semibold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleMobileTabChange('map')}
          className="win-control min-h-[46px] min-w-[46px] flex items-center justify-center border border-neutral-300 bg-white text-black cursor-pointer shrink-0"
          aria-label="Open question map"
        >
          <Grid3X3 className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </nav>

      {/* Mobile Slide-Up Sheet */}
      {mobileSheet && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end"
          onClick={() => setMobileSheet(null)}
        >
          <div
            className="w-full h-[82dvh] rounded-t-[10px] border-t border-neutral-300 bg-white overflow-hidden flex flex-col animate-sheet-up pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-neutral-300 rounded-full mx-auto my-2 shrink-0" />
            <div className="flex-1 min-h-0">
              <PlayerSideRail
                currentUserUid={currentUserUid}
                players={players}
                myAnswers={myAnswers}
                opponentAnswers={opponentAnswers}
                currentIndex={currentIndex}
                messages={messages}
                unreadCount={unreadCount}
                activeTab={mobileSheet}
                onTabChange={handleMobileTabChange}
                onSendMessage={onSendMessage}
                onJumpToQuestion={onNavigate}
                onRequestFinish={() => setShowFinishModal(true)}
                isMobileDrawer={true}
                onCloseMobile={() => setMobileSheet(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Finish Dialog */}
      {showFinishModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowFinishModal(false)}
        >
          <div
            className="w-full max-w-sm win-surface border-neutral-400 p-6 animate-soft-reveal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-black">Finish exam?</h2>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Graded from the <span className="font-mono font-semibold text-black">{myMetrics.answered}</span> questions you answered ({myMetrics.correct} right · {myMetrics.wrong} wrong).
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowFinishModal(false);
                  void onFinishExam(true);
                }}
                className="win-control w-full min-h-[44px] bg-black text-white text-sm font-semibold hover:bg-neutral-800 cursor-pointer"
              >
                End for both & view board
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFinishModal(false);
                  void onFinishExam(false);
                }}
                className="win-control w-full min-h-[44px] border border-black bg-white text-black text-sm font-medium hover:bg-neutral-100 cursor-pointer"
              >
                Finish only my attempt
              </button>
              <button
                type="button"
                onClick={() => setShowFinishModal(false)}
                className="win-control w-full min-h-[38px] text-xs font-medium text-neutral-600 hover:text-black cursor-pointer"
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
