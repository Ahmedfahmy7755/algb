import { FormEvent, useState } from 'react';
import { ArrowRight, Check, Copy, Link2, Users } from 'lucide-react';
import { MCQ_COUNT, TF_COUNT } from '../data/questions';
import {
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
      // Clipboard may be blocked in restricted iframes; ignore quietly
    }
  };

  if (waitingRoom) {
    const host = waitingPlayers.find((p) => p.role === 'host') ?? null;
    const guest = waitingPlayers.find((p) => p.role === 'guest') ?? null;

    return (
      <div className="min-h-dvh bg-slate-50 flex flex-col">
        <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Combinatorics Duel
          </span>
          <button
            type="button"
            onClick={onLeaveRoom}
            className="min-h-[40px] px-3 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Leave room
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Waiting room · Stopwatch starts when Player 2 joins
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 text-balance">
              Invite your partner
            </h1>

            <div className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-xs text-slate-500">Room code</p>
              <p className="mt-1 font-mono tabular-nums text-3xl sm:text-4xl font-semibold tracking-[0.18em] text-slate-900">
                {waitingRoom.roomId}
              </p>
              <div className="mt-4 flex flex-col sm:flex-row gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={() => copyText(waitingRoom.roomId, 'code')}
                  className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedCode ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copiedCode ? 'Code copied' : 'Copy code'}
                </button>
                <button
                  type="button"
                  onClick={() => copyText(shareUrl, 'link')}
                  className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedLink ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                  {copiedLink ? 'Link copied' : 'Copy invite link'}
                </button>
              </div>
            </div>

            <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
              <div className="py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {host?.name ?? 'Player 1'}
                  </p>
                  <p className="text-xs text-slate-500">Player 1 · Ready</p>
                </div>
                <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                  Joined
                </span>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500 truncate">
                    {guest ? guest.name : 'Waiting for Player 2…'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {guest ? 'Player 2 · Ready' : 'Share the room code or invite link'}
                  </p>
                </div>
                <Users className="h-4 w-4 text-slate-400 shrink-0" />
              </div>
            </div>

            <p className="mt-5 text-xs text-slate-500 text-center tabular-nums">
              {MCQ_COUNT} MCQ · {TF_COUNT} True/False · {TOTAL_QUESTIONS} total questions
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-slate-50 flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Combinatorics Duel
        </span>
        <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
          Two-player math exam
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <section className="lg:col-span-7">
          <p className="text-sm font-medium text-slate-500 tabular-nums">
            {TOTAL_QUESTIONS} questions · {MCQ_COUNT} MCQ first · {TF_COUNT} True/False
          </p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] text-balance">
            Enter your names and start solving together.
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
            No account needed. One player creates a room, the second joins with the code, and the shared stopwatch starts immediately. Solve all MCQs first, then True/False, with live scores and corrections side by side.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-6 max-w-md border-t border-slate-200 pt-6">
            <div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                {MCQ_COUNT}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">MCQ first</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900">
                {TF_COUNT}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">True / False</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900">2</p>
              <p className="mt-0.5 text-xs text-slate-500">Players synced</p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <form onSubmit={handleSubmit}>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => setMode('create')}
                  className={`flex-1 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'create'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create room
                </button>
                <button
                  type="button"
                  onClick={() => setMode('join')}
                  className={`flex-1 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'join'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Join room
                </button>
              </div>

              <div>
                <label htmlFor="player-name" className="block text-sm font-medium text-slate-700">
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
                  placeholder="Enter your name"
                  className="mt-1.5 w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                />
              </div>

              {mode === 'join' && (
                <div className="mt-4">
                  <label htmlFor="room-code" className="block text-sm font-medium text-slate-700">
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
                    className="mt-1.5 w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white font-mono tabular-nums tracking-[0.16em] uppercase text-base text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                  />
                </div>
              )}

              {errorMessage && (
                <p className="mt-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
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
                className="mt-6 w-full min-h-[48px] px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {actionBusy
                  ? mode === 'create'
                    ? 'Creating room…'
                    : 'Joining room…'
                  : mode === 'create'
                    ? 'Create exam room'
                    : 'Join & start stopwatch'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
