import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Link2,
  LogOut,
  Share2,
  Sigma,
  UserCheck,
  Users,
} from 'lucide-react';
import { LESSONS, MCQ_COUNT, TF_COUNT } from '../data/questions';
import {
  getInitials,
  isValidDisplayName,
  normalizeRoomCode,
  sanitizeDisplayName,
} from '../lib/examService';
import {
  ExamRoom,
  PLAYER_NAME_MAX_LENGTH,
  PlayerProfile,
  TOTAL_QUESTIONS,
} from '../types/exam';

interface LobbyScreenProps {
  initialName: string;
  initialRoomCode: string;
  onCreateRoom: (name: string) => Promise<void>;
  onJoinRoom: (code: string, name: string) => Promise<void>;
  waitingRoom: ExamRoom | null;
  waitingPlayers: PlayerProfile[];
  onLeaveRoom: () => void;
  errorMessage: string | null;
  actionBusy: boolean;
}

export function LobbyScreen({
  initialName,
  initialRoomCode,
  onCreateRoom,
  onJoinRoom,
  waitingRoom,
  waitingPlayers,
  onLeaveRoom,
  errorMessage,
  actionBusy,
}: LobbyScreenProps) {
  const [name, setName] = useState(() => sanitizeDisplayName(initialName));
  const [joinCode, setJoinCode] = useState(() => normalizeRoomCode(initialRoomCode));
  const [mode, setMode] = useState<'create' | 'join'>(initialRoomCode ? 'join' : 'create');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeDisplayName(name);
    if (!isValidDisplayName(cleaned)) return;
    if (mode === 'create') {
      await onCreateRoom(cleaned);
    } else {
      await onJoinRoom(joinCode, cleaned);
    }
  };

  const shareUrl = waitingRoom
    ? `${window.location.origin}${window.location.pathname}?room=${waitingRoom.roomId}`
    : '';

  const copyText = async (value: string, kind: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      if (kind === 'code') {
        setCopiedCode(true);
        window.setTimeout(() => setCopiedCode(false), 1800);
      } else {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 1800);
      }
    } catch {
      // Clipboard may be blocked in restricted iframes
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    if (!waitingRoom || !canNativeShare) return;
    try {
      await navigator.share({
        title: 'Calculus Duel',
        text: `Join my Calculus exam! Room code: ${waitingRoom.roomId}`,
        url: shareUrl,
      });
    } catch {
      // Dismissed
    }
  };

  if (waitingRoom) {
    const host = waitingPlayers.find((p) => p.role === 'host') ?? null;
    const guest = waitingPlayers.find((p) => p.role === 'guest') ?? null;

    return (
      <div className="min-h-dvh flex flex-col">
        <header className="w-full h-12 win-mica border-b border-neutral-200 px-4 flex items-center justify-between gap-3 pt-safe">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-7 w-7 rounded-[5px] bg-black text-white flex items-center justify-center shrink-0">
              <Sigma className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-black whitespace-nowrap truncate">
              Calculus Exam
            </span>
          </div>
          <button
            type="button"
            onClick={onLeaveRoom}
            className="win-control min-h-[32px] px-2.5 inline-flex items-center gap-1.5 border border-neutral-300 bg-white text-xs font-medium text-black hover:border-black whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            Leave
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-6">
          <div className="w-full max-w-md win-surface p-6 animate-soft-reveal">
            <h1 className="text-xl font-semibold tracking-tight text-black">
              Waiting for partner
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              The stopwatch starts as soon as Player 2 joins.
            </p>

            <div className="mt-5 rounded-[6px] bg-black text-white p-5 text-center">
              <p className="text-[11px] text-neutral-400">Room code</p>
              <p className="mt-1 font-mono tabular-nums text-4xl font-semibold tracking-[0.2em]">
                {waitingRoom.roomId}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => copyText(waitingRoom.roomId, 'code')}
                  className="win-control min-h-[42px] px-3 inline-flex items-center justify-center gap-1.5 border border-neutral-600 bg-neutral-900 hover:bg-neutral-800 text-xs font-medium text-white whitespace-nowrap cursor-pointer"
                >
                  {copiedCode ? (
                    <Check className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.75} />
                  )}
                  {copiedCode ? 'Copied' : 'Copy code'}
                </button>
                <button
                  type="button"
                  onClick={() => copyText(shareUrl, 'link')}
                  className="win-control min-h-[42px] px-3 inline-flex items-center justify-center gap-1.5 bg-white hover:bg-neutral-200 text-xs font-semibold text-black whitespace-nowrap cursor-pointer"
                >
                  {copiedLink ? (
                    <Check className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <Link2 className="h-4 w-4" strokeWidth={1.75} />
                  )}
                  {copiedLink ? 'Copied' : 'Copy link'}
                </button>
                {canNativeShare && (
                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="col-span-2 win-control min-h-[42px] px-3 inline-flex items-center justify-center gap-1.5 border border-neutral-600 bg-neutral-900 hover:bg-neutral-800 text-xs font-medium text-white whitespace-nowrap cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" strokeWidth={1.75} />
                    Share invite
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-[6px] border border-black bg-white p-3.5 flex flex-col items-center text-center">
                <div className="h-10 w-10 rounded-[5px] bg-black text-white font-mono font-semibold text-xs flex items-center justify-center">
                  {host ? getInitials(host.name) : 'P1'}
                </div>
                <p className="mt-2 text-sm font-semibold text-black truncate w-full">
                  {host?.name ?? 'Player 1'}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-neutral-600">
                  <UserCheck className="h-3 w-3" strokeWidth={2} />
                  Ready
                </p>
              </div>

              <div className="rounded-[6px] border border-dashed border-neutral-400 bg-neutral-50 p-3.5 flex flex-col items-center text-center">
                <div className="h-10 w-10 rounded-[5px] border border-neutral-300 bg-white text-neutral-500 font-mono font-semibold text-xs flex items-center justify-center">
                  {guest ? getInitials(guest.name) : <Users className="h-4 w-4" strokeWidth={1.75} />}
                </div>
                <p className="mt-2 text-sm font-medium text-neutral-600 truncate w-full">
                  {guest ? guest.name : 'Waiting…'}
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-400">
                  {guest ? 'Joined' : 'Player 2'}
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="w-full h-12 win-mica border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4 pt-safe">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-7 w-7 rounded-[5px] bg-black text-white flex items-center justify-center shrink-0">
            <Sigma className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="text-sm font-semibold tracking-tight text-black whitespace-nowrap truncate">
            Calculus Exam
          </span>
        </div>
        <span className="text-xs text-neutral-500 font-mono tabular-nums whitespace-nowrap">
          {TOTAL_QUESTIONS} Qs
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md win-surface p-6 sm:p-7 animate-soft-reveal">
          <div className="mb-5">
            <h1 className="text-2xl font-semibold tracking-tight text-black">
              Start exam
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              Enter your name to create a room or join your partner.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 border border-neutral-200 rounded-[6px] mb-5">
              <button
                type="button"
                onClick={() => setMode('create')}
                className={`win-control min-h-[38px] text-sm font-medium whitespace-nowrap cursor-pointer ${
                  mode === 'create'
                    ? 'bg-white text-black border border-neutral-300 shadow-xs font-semibold'
                    : 'text-neutral-600 hover:text-black border border-transparent'
                }`}
              >
                Create room
              </button>
              <button
                type="button"
                onClick={() => setMode('join')}
                className={`win-control min-h-[38px] text-sm font-medium whitespace-nowrap cursor-pointer ${
                  mode === 'join'
                    ? 'bg-white text-black border border-neutral-300 shadow-xs font-semibold'
                    : 'text-neutral-600 hover:text-black border border-transparent'
                }`}
              >
                Join room
              </button>
            </div>

            <div>
              <label htmlFor="player-name" className="block text-xs font-semibold text-neutral-800">
                Your name
              </label>
              <input
                id="player-name"
                type="text"
                required
                autoFocus
                maxLength={PLAYER_NAME_MAX_LENGTH}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ahmed"
                className="win-control mt-1.5 w-full min-h-[48px] px-3.5 border border-neutral-300 bg-neutral-50 text-base text-black placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-black"
              />
            </div>

            {mode === 'join' && (
              <div className="mt-4">
                <label htmlFor="room-code" className="block text-xs font-semibold text-neutral-800">
                  Room code
                </label>
                <input
                  id="room-code"
                  type="text"
                  required
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                  placeholder="ABC123"
                  className="win-control mt-1.5 w-full min-h-[48px] px-3.5 border border-neutral-300 bg-neutral-50 font-mono tabular-nums tracking-[0.2em] uppercase text-base font-semibold text-black placeholder:text-neutral-400 placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:bg-white focus:border-black"
                />
              </div>
            )}

            {errorMessage && (
              <p className="mt-4 text-xs text-black bg-neutral-100 border border-black rounded-[5px] px-3 py-2.5">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={
                actionBusy ||
                !isValidDisplayName(name) ||
                (mode === 'join' && joinCode.length !== 6)
              }
              className="win-control mt-5 w-full min-h-[48px] px-5 inline-flex items-center justify-center gap-2 bg-black text-white text-sm font-semibold hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-40 cursor-pointer"
            >
              {actionBusy
                ? mode === 'create'
                  ? 'Creating room…'
                  : 'Joining room…'
                : mode === 'create'
                  ? 'Create room'
                  : 'Join & start'}
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-neutral-200 flex items-center justify-center gap-2.5 text-xs text-neutral-500 tabular-nums">
            <span>{LESSONS.length} lessons</span>
            <span aria-hidden="true">·</span>
            <span>{MCQ_COUNT} MCQs</span>
            <span aria-hidden="true">·</span>
            <span>{TF_COUNT} True/False</span>
          </div>
        </div>
      </main>
    </div>
  );
}
