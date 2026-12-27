import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Hash,
  MessageSquare,
  Send,
  Zap,
} from 'lucide-react';
import { formatMessageTime, getInitials } from '../lib/examService';
import { CHAT_MESSAGE_MAX_LENGTH, ChatMessage, MessageKind } from '../types/exam';

interface ChatPanelProps {
  messages: ChatMessage[];
  currentUserUid: string;
  opponentName: string | null;
  currentQuestionIndex?: number;
  onSendMessage: (text: string, kind?: MessageKind, refQuestionIndex?: number | null) => Promise<void>;
  onJumpToQuestion?: (index: number) => void;
  compact?: boolean;
}

const QUICK_MESSAGES: { text: string; kind: MessageKind; attachQuestion?: boolean }[] = [
  { text: 'Tricky one', kind: 'reaction' },
  { text: 'Nice', kind: 'reaction' },
  { text: 'Got it', kind: 'reaction' },
  { text: 'Wait up', kind: 'reaction' },
  { text: 'Check this', kind: 'question_ping', attachQuestion: true },
  { text: 'GG', kind: 'reaction' },
];

export function ChatPanel({
  messages,
  currentUserUid,
  opponentName,
  currentQuestionIndex,
  onSendMessage,
  onJumpToQuestion,
  compact = false,
}: ChatPanelProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [linkCurrentQ, setLinkCurrentQ] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft('');
    const attach = linkCurrentQ && typeof currentQuestionIndex === 'number';
    setLinkCurrentQ(false);
    try {
      await onSendMessage(
        text,
        attach ? 'question_ping' : 'chat',
        attach ? currentQuestionIndex : null,
      );
    } finally {
      setSending(false);
    }
  };

  const handleQuickSend = async (item: (typeof QUICK_MESSAGES)[number]) => {
    if (sending) return;
    setSending(true);
    try {
      await onSendMessage(
        item.text,
        item.kind,
        item.attachQuestion && typeof currentQuestionIndex === 'number'
          ? currentQuestionIndex
          : null,
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`flex flex-col ${compact ? 'h-full' : 'h-[440px] lg:h-[490px]'}`}>
      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-neutral-50">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
            <div className="h-10 w-10 rounded-[6px] border border-neutral-300 bg-white flex items-center justify-center mb-3">
              <MessageSquare className="h-4 w-4 text-neutral-700" strokeWidth={1.75} />
            </div>
            <p className="text-sm font-semibold text-black">
              Chat with {opponentName || 'your partner'}
            </p>
            <p className="mt-1 text-xs text-neutral-500 max-w-[230px] leading-relaxed">
              Send quick notes or attach the current question so they can jump straight to it.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderUid === currentUserUid;
            const hasRef = typeof msg.refQuestionIndex === 'number';

            return (
              <div
                key={msg.messageId}
                className={`flex items-end gap-2 animate-soft-reveal ${
                  isMe ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                {!isMe && (
                  <div className="h-7 w-7 rounded-[5px] border border-black bg-white text-black text-[10px] font-mono font-semibold flex items-center justify-center shrink-0">
                    {getInitials(msg.senderName)}
                  </div>
                )}

                <div
                  className={`max-w-[82%] flex flex-col ${
                    isMe ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`rounded-[6px] px-3 py-2 text-sm leading-snug break-words ${
                      isMe
                        ? 'bg-black text-white border border-black'
                        : 'bg-white text-black border border-neutral-300'
                    }`}
                  >
                    <p className={msg.kind === 'reaction' ? 'font-medium inline-flex items-center gap-1.5' : ''}>
                      {msg.kind === 'reaction' && (
                        <Zap className="h-3 w-3 shrink-0" strokeWidth={2} />
                      )}
                      <span>{msg.text}</span>
                    </p>

                    {hasRef && msg.refQuestionIndex !== null && (
                      <button
                        type="button"
                        onClick={() => onJumpToQuestion?.(msg.refQuestionIndex!)}
                        className={`mt-1.5 win-control inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono font-semibold cursor-pointer ${
                          isMe
                            ? 'bg-neutral-800 text-white border border-neutral-600 hover:bg-neutral-700'
                            : 'bg-neutral-100 text-black border border-neutral-300 hover:bg-neutral-200'
                        }`}
                      >
                        <Hash className="h-3 w-3" strokeWidth={2} />
                        Q{msg.refQuestionIndex + 1}
                        <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                  <span className="mt-1 px-0.5 text-[10px] text-neutral-500 tabular-nums">
                    {isMe ? 'You' : msg.senderName.split(' ')[0]} · {formatMessageTime(msg.createdAt)}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Replies Bar */}
      <div className="px-3 py-2 border-t border-neutral-200 bg-white overflow-x-auto">
        <div className="flex items-center gap-1.5 w-max">
          {QUICK_MESSAGES.filter(
            (q) => !q.attachQuestion || typeof currentQuestionIndex === 'number',
          ).map((item) => (
            <button
              key={item.text}
              type="button"
              disabled={sending}
              onClick={() => void handleQuickSend(item)}
              className="win-control min-h-[32px] px-2.5 border border-neutral-300 bg-neutral-50 hover:bg-neutral-100 hover:border-black active:scale-[0.98] text-xs font-medium text-neutral-900 whitespace-nowrap cursor-pointer disabled:opacity-45"
            >
              {item.attachQuestion && typeof currentQuestionIndex === 'number'
                ? `${item.text} (Q${currentQuestionIndex + 1})`
                : item.text}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-2.5 border-t border-neutral-200 bg-white flex items-center gap-2"
      >
        {typeof currentQuestionIndex === 'number' && (
          <button
            type="button"
            onClick={() => setLinkCurrentQ((v) => !v)}
            className={`win-control min-h-[40px] px-2.5 border font-mono text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
              linkCurrentQ
                ? 'bg-black border-black text-white'
                : 'bg-neutral-50 border-neutral-300 text-neutral-700 hover:border-black'
            }`}
            title={`Tag Q${currentQuestionIndex + 1}`}
            aria-label={`Tag current question Q${currentQuestionIndex + 1}`}
          >
            <Hash className="h-3 w-3" strokeWidth={2} />
            {currentQuestionIndex + 1}
          </button>
        )}

        <input
          type="text"
          value={draft}
          maxLength={CHAT_MESSAGE_MAX_LENGTH}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message…"
          className="win-control flex-1 min-w-0 min-h-[40px] px-3 border border-neutral-300 bg-neutral-50 text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-black"
        />

        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="win-control min-h-[40px] min-w-[40px] flex items-center justify-center bg-black text-white hover:bg-neutral-800 disabled:opacity-35 active:scale-[0.97] shrink-0 cursor-pointer"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </form>
    </div>
  );
}
