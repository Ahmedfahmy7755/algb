import { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Flag,
  Grid3X3,
  Lock,
  MessageSquare,
  SkipForward,
  Sparkles,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { LESSONS, QUESTIONS } from '../data/questions';
import { AiTurn } from '../lib/aiTutorClient';
import { computeScoreMetrics, getInitials } from '../lib/examService';
import {
  ChatMessage,
  MessageKind,
  PlayerAnswer,
  PlayerProfile,
  TOTAL_QUESTIONS,
} from '../types/exam';
import { AiTutorPanel } from './AiTutorPanel';
import { ChatPanel } from './ChatPanel';

type NavFilter = 'all' | 'mcq' | 'tf' | 'flagged' | 'open';
export type RailTab = 'progress' | 'chat' | 'ai' | 'map';

interface PlayerSideRailProps {
  currentUserUid: string;
  players: PlayerProfile[];
  myAnswers: Record<number, PlayerAnswer>;
  opponentAnswers: Record<number, PlayerAnswer>;
  currentIndex: number;
  messages: ChatMessage[];
  unreadCount: number;
  highlightedIndices: number[];
  lockedMode: boolean;
  unlockedIndices: number[];
  aiThreads: Record<string, AiTurn[]>;
  onUpdateAiThread: (questionId: string, nextTurns: AiTurn[]) => void;
  activeTab: RailTab;
  onTabChange: (tab: RailTab) => void;
  onSendMessage: (text: string, kind?: MessageKind, refQuestionIndex?: number | null) => Promise<void>;
  onJumpToQuestion: (index: number) => void;
  onRequestFinish: () => void;
  isMobileDrawer?: boolean;
  onCloseMobile?: () => void;
}

function PlayerProgressRow({
  player,
  isMe,
}: {
  player: PlayerProfile | null;
  isMe: boolean;
}) {
  if (!player) {
    return (
      <div className="p-4 border-b border-neutral-200">
        <p className="text-xs text-neutral-500">Waiting for partner…</p>
      </div>
    );
  }

  const metrics = computeScoreMetrics(player);
  const progressPct = Math.round(((metrics.answered + metrics.skipped) / TOTAL_QUESTIONS) * 100);

  return (
    <div className="p-4 border-b border-neutral-200 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`h-9 w-9 rounded-[5px] flex items-center justify-center font-mono text-xs font-semibold shrink-0 ${
              isMe ? 'bg-black text-white' : 'bg-white text-black border border-black'
            }`}
          >
            {getInitials(player.name)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-black truncate">
              {player.name}
              {isMe && <span className="ml-1.5 text-[11px] font-normal text-neutral-500">You</span>}
            </p>
            <p className="text-xs text-neutral-500 tabular-nums">
              {player.finished ? 'Finished' : `Q${player.currentIndex + 1}`}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="font-mono tabular-nums text-base font-semibold text-black leading-none">
            {metrics.markLabel}
          </p>
          <p className="font-mono tabular-nums text-[11px] text-neutral-500 mt-1">
            {metrics.percentLabel}
          </p>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full rounded-[2px] bg-neutral-200 overflow-hidden">
        <div
          className={`h-full transition-transform origin-left duration-300 ${
            isMe ? 'bg-black' : 'bg-neutral-500'
          }`}
          style={{ transform: `scaleX(${Math.min(1, progressPct / 100)})` }}
        />
      </div>

      <div className="mt-2.5 flex items-center gap-3 text-xs text-neutral-600 tabular-nums">
        <span className="inline-flex items-center gap-1 text-black">
          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
          {metrics.correct}
        </span>
        <span className="inline-flex items-center gap-1">
          <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
          {metrics.wrong}
        </span>
        <span className="inline-flex items-center gap-1">
          <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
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
  messages,
  unreadCount,
  highlightedIndices,
  lockedMode,
  unlockedIndices,
  aiThreads,
  onUpdateAiThread,
  activeTab,
  onTabChange,
  onSendMessage,
  onJumpToQuestion,
  onRequestFinish,
  isMobileDrawer = false,
  onCloseMobile,
}: PlayerSideRailProps) {
  const [filter, setFilter] = useState<NavFilter>('all');

  const me = players.find((p) => p.uid === currentUserUid) ?? null;
  const opponent = players.find((p) => p.uid !== currentUserUid) ?? null;

  const highlightedSet = useMemo(() => new Set(highlightedIndices), [highlightedIndices]);
  const unlockedSet = useMemo(
    () => (lockedMode ? new Set(unlockedIndices) : null),
    [lockedMode, unlockedIndices],
  );

  const groupedByLesson = useMemo(() => {
    return LESSONS.map((lesson) => {
      const items = QUESTIONS.filter((q) => {
        if (q.lessonId !== lesson.id) return false;
        if (filter === 'mcq' && q.type !== 'mcq') return false;
        if (filter === 'tf' && q.type !== 'tf') return false;
        if (filter === 'flagged' && !highlightedSet.has(q.index)) return false;
        if (filter === 'open' && unlockedSet && !unlockedSet.has(q.index)) return false;
        return true;
      });
      return { lesson, items };
    }).filter((group) => group.items.length > 0);
  }, [filter, highlightedSet, unlockedSet]);

  const handleSelect = (idx: number) => {
    onJumpToQuestion(idx);
    if (isMobileDrawer && onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <aside
      className={`flex flex-col bg-white overflow-hidden ${
        isMobileDrawer ? 'h-full' : 'win-surface'
      }`}
    >
      <div className="border-b border-neutral-200 bg-neutral-50 flex items-center px-1">
        <div className="flex-1 grid grid-cols-4">
          <button
            type="button"
            onClick={() => onTabChange('progress')}
            className={`min-h-[42px] px-1.5 border-b-2 inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'progress'
                ? 'border-black text-black font-semibold bg-white'
                : 'border-transparent text-neutral-600 hover:text-black'
            }`}
          >
            <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
            Score
          </button>

          <button
            type="button"
            onClick={() => onTabChange('chat')}
            className={`relative min-h-[42px] px-1.5 border-b-2 inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'chat'
                ? 'border-black text-black font-semibold bg-white'
                : 'border-transparent text-neutral-600 hover:text-black'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.75} />
            Chat
            {unreadCount > 0 && activeTab !== 'chat' && (
              <span className="ml-0.5 min-w-[16px] h-[16px] px-1 rounded-[4px] bg-black text-white font-mono text-[10px] font-semibold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ai')}
            className={`min-h-[42px] px-1.5 border-b-2 inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'ai'
                ? 'border-black text-black font-semibold bg-white'
                : 'border-transparent text-neutral-600 hover:text-black'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            AI
          </button>

          <button
            type="button"
            onClick={() => onTabChange('map')}
            className={`min-h-[42px] px-1.5 border-b-2 inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'map'
                ? 'border-black text-black font-semibold bg-white'
                : 'border-transparent text-neutral-600 hover:text-black'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" strokeWidth={1.75} />
            Map
          </button>
        </div>

        {isMobileDrawer && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="win-control min-h-[36px] min-w-[36px] mr-1 flex items-center justify-center text-neutral-600 hover:bg-neutral-200 hover:text-black cursor-pointer shrink-0"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {activeTab === 'progress' && (
        <div className="flex flex-col flex-1 overflow-y-auto">
          <PlayerProgressRow player={me} isMe={true} />
          <PlayerProgressRow player={opponent} isMe={false} />

          <div className="p-4 border-t border-neutral-200 mt-auto">
            <button
              type="button"
              onClick={() => {
                if (isMobileDrawer && onCloseMobile) onCloseMobile();
                onRequestFinish();
              }}
              className="win-control w-full min-h-[42px] inline-flex items-center justify-center gap-2 border border-black bg-white text-black text-xs font-semibold hover:bg-neutral-100 cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" strokeWidth={1.75} />
              Finish exam
            </button>
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="flex-1 min-h-0">
          <ChatPanel
            messages={messages}
            currentUserUid={currentUserUid}
            opponentName={opponent?.name ?? null}
            currentQuestionIndex={currentIndex}
            onSendMessage={onSendMessage}
            onJumpToQuestion={handleSelect}
            compact={isMobileDrawer}
          />
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="flex-1 min-h-0">
          <AiTutorPanel
            question={QUESTIONS[currentIndex]}
            myAnswer={myAnswers[currentIndex]}
            turns={aiThreads[QUESTIONS[currentIndex].id] ?? []}
            onUpdateTurns={onUpdateAiThread}
            onShareToChat={onSendMessage}
            compact={isMobileDrawer}
          />
        </div>
      )}

      {activeTab === 'map' && (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="px-3 pt-3 pb-2">
            <div className="grid grid-cols-5 gap-1 p-1 bg-neutral-100 border border-neutral-200 rounded-[5px]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'mcq', label: 'MCQ' },
                  { id: 'tf', label: 'T/F' },
                  { id: 'flagged', label: `★ ${highlightedSet.size}` },
                  { id: 'open', label: lockedMode ? `Open` : 'All+' },
                ] as const
              )
                .filter((t) => (t.id === 'open' ? lockedMode : true))
                .map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`win-control min-h-[30px] px-1 text-[11px] font-medium whitespace-nowrap truncate cursor-pointer ${
                      filter === tab.id
                        ? 'bg-white text-black border border-neutral-300 shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-black border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-4 max-h-[380px] lg:max-h-[440px] space-y-4">
            {groupedByLesson.length === 0 ? (
              <p className="py-10 text-center text-xs text-neutral-500">
                No questions match this filter.
              </p>
            ) : (
              groupedByLesson.map(({ lesson, items }) => (
                <div key={lesson.id}>
                  <div className="flex items-center justify-between gap-2 mb-1.5 px-0.5">
                    <span className="text-[11px] font-semibold text-black truncate">
                      L{lesson.id} · {lesson.shortTitle}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500 tabular-nums shrink-0">
                      {lesson.mcqCount}M / {lesson.tfCount}T
                    </span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-1.5">
                    {items.map((q) => {
                      const idx = q.index;
                      const myAns = myAnswers[idx];
                      const oppAns = opponentAnswers[idx];
                      const isCurrent = idx === currentIndex;
                      const isFlagged = highlightedSet.has(idx);
                      const isLocked = Boolean(unlockedSet && !unlockedSet.has(idx));

                      let tileClass =
                        'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-500';
                      if (myAns?.status === 'answered') {
                        tileClass = myAns.isCorrect
                          ? 'bg-black text-white border-black'
                          : 'bg-neutral-100 win-hatch text-black border-neutral-500 border-dashed';
                      } else if (myAns?.status === 'skipped') {
                        tileClass = 'bg-neutral-50 text-neutral-600 border-neutral-400 border-dotted';
                      } else if (isLocked) {
                        tileClass = 'bg-neutral-100 text-neutral-400 border-neutral-200 opacity-60';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelect(idx)}
                          className={`win-control relative min-h-[38px] border font-mono tabular-nums text-xs font-medium cursor-pointer ${tileClass} ${
                            isCurrent ? 'ring-2 ring-black ring-offset-1 z-10 font-semibold' : ''
                          } ${isFlagged && !isCurrent ? 'border-black border-[1.5px]' : ''}`}
                          aria-label={`Question ${idx + 1}${isFlagged ? ', highlighted' : ''}${isLocked ? ', locked' : ''}`}
                        >
                          {idx + 1}

                          {isFlagged && (
                            <Bookmark
                              aria-hidden="true"
                              className={`absolute top-0.5 left-0.5 h-2.5 w-2.5 ${
                                myAns?.status === 'answered' && myAns.isCorrect
                                  ? 'text-white fill-white'
                                  : 'text-black fill-black'
                              }`}
                              strokeWidth={2}
                            />
                          )}

                          {isLocked && !myAns && (
                            <Lock
                              aria-hidden="true"
                              className="absolute top-0.5 right-0.5 h-2.5 w-2.5 text-neutral-500"
                              strokeWidth={2}
                            />
                          )}

                          {oppAns?.status === 'answered' && (
                            <span
                              aria-hidden="true"
                              className={`absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full ${
                                myAns?.status === 'answered' && myAns.isCorrect
                                  ? oppAns.isCorrect
                                    ? 'bg-white'
                                    : 'border border-white bg-transparent'
                                  : oppAns.isCorrect
                                    ? 'bg-black'
                                    : 'border border-black bg-white'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
