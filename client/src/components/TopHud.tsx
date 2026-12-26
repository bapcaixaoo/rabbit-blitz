import {
  BookOpen,
  Flame,
  LogOut,
  Maximize2,
  MessageSquare,
  Minimize2,
  Smile,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import type { EmoteId, GameLevel, PlayerPublicState } from '@rabbit-blitz/shared';
import { EmotePicker } from './EmotePicker';

interface TopHudProps {
  players: PlayerPublicState[];
  myId: string | null;
  level: GameLevel;
  roundIndex: number;
  totalRounds: number;
  muted: boolean;
  lowPowerMode: boolean;
  isFullscreen: boolean;
  unreadChat: number;
  onToggleMute: () => void;
  onToggleLowPower: () => void;
  onToggleFullscreen: () => void;
  onOpenRules: () => void;
  onToggleChat: () => void;
  onSendEmote: (emote: EmoteId) => void;
  onLeave: () => void;
}

export function TopHud({
  players,
  myId,
  level,
  roundIndex,
  totalRounds,
  muted,
  lowPowerMode,
  isFullscreen,
  unreadChat,
  onToggleMute,
  onToggleLowPower,
  onToggleFullscreen,
  onOpenRules,
  onToggleChat,
  onSendEmote,
  onLeave,
}: TopHudProps) {
  const [showEmotes, setShowEmotes] = useState(false);

  const me = players.find((p) => p.id === myId) ?? players[0];
  const opp = players.find((p) => p.id !== me?.id) ?? null;

  return (
    <header className="relative z-20 shrink-0 safe-top border-b border-slate-700/60 bg-slate-950/90 px-2 sm:px-3 py-1.5">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2">
        {/* Player scores + streaks */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          {me && (
            <div className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-700/80 bg-slate-900 px-2 py-1">
              <span
                className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/30"
                style={{ backgroundColor: me.color }}
              />
              <span className="max-w-[72px] sm:max-w-[110px] truncate text-xs sm:text-sm font-bold text-white">
                {me.name}
              </span>
              <span className="font-display text-lg sm:text-xl font-extrabold leading-none text-amber-300 tabular-nums">
                {me.score}
              </span>
              {me.streak >= 2 && (
                <span className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-orange-500/20 px-1.5 py-0.5 text-[11px] font-bold text-orange-300 tabular-nums">
                  <Flame className="h-3 w-3" />
                  {me.streak}
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 rounded-lg bg-slate-800/90 px-2 py-1 border border-slate-700/70">
            <span
              className={[
                'rounded px-1.5 py-0.5 font-display text-[11px] sm:text-xs font-extrabold leading-none',
                level === 2
                  ? 'bg-purple-500/30 text-purple-200 border border-purple-400/50'
                  : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40',
              ].join(' ')}
            >
              Lv {level}
            </span>
            <div className="text-center">
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-slate-400 leading-none">
                Thẻ
              </div>
              <div className="font-display text-sm sm:text-base font-extrabold leading-tight text-white tabular-nums">
                {Math.max(0, roundIndex)}/{totalRounds}
              </div>
            </div>
          </div>

          {opp ? (
            <div className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-700/80 bg-slate-900 px-2 py-1">
              <span
                className={`h-3.5 w-3.5 rounded-full shrink-0 border border-white/30 ${opp.connected ? '' : 'opacity-40'}`}
                style={{ backgroundColor: opp.color }}
              />
              <span className="max-w-[72px] sm:max-w-[110px] truncate text-xs sm:text-sm font-bold text-slate-200">
                {opp.name}
              </span>
              <span className="font-display text-lg sm:text-xl font-extrabold leading-none text-sky-300 tabular-nums">
                {opp.score}
              </span>
              {opp.streak >= 2 && (
                <span className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-orange-500/20 px-1.5 py-0.5 text-[11px] font-bold text-orange-300 tabular-nums">
                  <Flame className="h-3 w-3" />
                  {opp.streak}
                </span>
              )}
            </div>
          ) : (
            <div className="hidden sm:block rounded-xl border border-dashed border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-400">
              Đang chờ đối thủ…
            </div>
          )}
        </div>

        {/* Compact toolbar */}
        <div className="relative flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            title="Luật nhanh"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmotes((v) => !v)}
              title="Biểu cảm"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-amber-300 hover:bg-slate-800"
            >
              <Smile className="h-4 w-4" />
            </button>
            {showEmotes && (
              <EmotePicker
                onPick={(emote) => {
                  onSendEmote(emote);
                  setShowEmotes(false);
                }}
              />
            )}
          </div>

          <button
            type="button"
            onClick={onToggleChat}
            title="Chat nhanh"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-sky-300 hover:bg-slate-800"
          >
            <MessageSquare className="h-4 w-4" />
            {unreadChat > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadChat}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLowPower}
            title={lowPowerMode ? 'Đồ họa: Siêu nhẹ' : 'Đồ họa: Đẹp'}
            className="hidden sm:flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            {lowPowerMode ? (
              <>
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                <span>Siêu nhẹ</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                <span>Đẹp</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title="Toàn màn hình (F)"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onLeave}
            title="Rời phòng"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/40 bg-rose-950/60 text-rose-300 hover:bg-rose-900/70"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
