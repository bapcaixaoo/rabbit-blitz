import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Crown, Play, Users, BookOpen } from 'lucide-react';
import {
  AVATAR_COLORS,
  LEVEL_CONFIG,
  getItemsForLevel,
  type GameLevel,
  type RoomPublicState,
} from '@rabbit-blitz/shared';
import { loadSavedColor, loadSavedName } from '../lib/socket';

interface LobbyViewProps {
  connected: boolean;
  room: RoomPublicState | null;
  myId: string | null;
  urlRoomId: string | null;
  loading: boolean;
  error: string | null;
  onCreateRoom: (name: string, color: string, level: GameLevel) => void;
  onJoinRoom: (roomId: string, name: string, color: string) => void;
  onUpdateLevel: (level: GameLevel) => void;
  onUpdateColor: (color: string) => void;
  onToggleReady: () => void;
  onStartMatch: () => void;
  onLeave: () => void;
  onOpenRules: () => void;
  onClearError: () => void;
}

export function LobbyView({
  connected,
  room,
  myId,
  urlRoomId,
  loading,
  error,
  onCreateRoom,
  onJoinRoom,
  onUpdateLevel,
  onUpdateColor,
  onToggleReady,
  onStartMatch,
  onLeave,
  onOpenRules,
  onClearError,
}: LobbyViewProps) {
  const [name, setName] = useState(() => loadSavedName());
  const [color, setColor] = useState(() => loadSavedColor());
  const [selectedLevel, setSelectedLevel] = useState<GameLevel>(1);
  const [joinCode, setJoinCode] = useState(urlRoomId ?? '');
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const me = room?.players.find((p) => p.id === myId) ?? null;
  const opp = room?.players.find((p) => p.id !== myId) ?? null;
  const canHostStart = Boolean(me?.isHost && room && room.players.length === 2 && opp?.ready);

  const handleCopyLink = () => {
    if (!room) return;
    const url = `${window.location.origin}/r/${room.roomId}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  // Waiting room view (/r/:roomId)
  if (room) {
    const usedColors = new Set(room.players.filter((p) => p.id !== myId).map((p) => p.color));
    return (
      <div className="flex h-full w-full items-center justify-center p-4 overflow-y-auto">
        <div className="w-full max-w-lg rounded-3xl border border-slate-700/80 bg-slate-900/95 p-5 sm:p-6 shadow-2xl">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-amber-300 leading-tight">
                Phòng Chờ 1v1
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Mã phòng: <span className="font-mono font-bold text-white">{room.roomId}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-2 text-xs sm:text-sm font-bold text-sky-200 hover:bg-sky-500/30 active:scale-95"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Đã copy!' : 'Copy link'}
            </button>
          </div>

          {error && (
            <div className="mb-3 rounded-xl border border-rose-500/50 bg-rose-950/70 px-3 py-2 text-xs font-bold text-rose-200">
              {error}
            </div>
          )}

          {/* Room Level badge + host quick switcher */}
          <div className="mb-4 rounded-2xl border border-slate-700/80 bg-slate-950/80 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={[
                    'rounded-lg px-2 py-0.5 font-display text-xs font-extrabold uppercase tracking-wide',
                    room.level === 2
                      ? 'bg-purple-500/25 text-purple-200 border border-purple-400/50'
                      : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40',
                  ].join(' ')}
                >
                  {LEVEL_CONFIG[room.level].label} — {LEVEL_CONFIG[room.level].title}
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  {LEVEL_CONFIG[room.level].description}
                </span>
              </div>

              {me?.isHost && (
                <div className="flex items-center gap-1">
                  {([1, 2] as const).map((lv) => {
                    const active = room.level === lv;
                    return (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => onUpdateLevel(lv)}
                        className={[
                          'rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors',
                          active
                            ? lv === 2
                              ? 'bg-purple-500 text-white'
                              : 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700',
                        ].join(' ')}
                      >
                        Lv {lv}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 2 Player slots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            {[0, 1].map((idx) => {
              const p = room.players[idx];
              if (!p) {
                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 p-5 text-center"
                  >
                    <Users className="h-7 w-7 text-slate-500 mb-1.5" />
                    <span className="text-sm font-bold text-slate-400">Đang chờ đối thủ…</span>
                    <span className="mt-1 text-[11px] text-slate-500">Gửi link phòng cho bạn bè</span>
                  </div>
                );
              }
              const isMe = p.id === myId;
              return (
                <div
                  key={p.id}
                  className={[
                    'rounded-2xl border p-4 transition-colors',
                    isMe ? 'border-amber-400/60 bg-slate-800/80' : 'border-slate-700 bg-slate-950/70',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="h-10 w-10 rounded-full shrink-0 border-2 border-white/40 shadow-inner"
                      style={{ backgroundColor: p.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="truncate font-bold text-white">{p.name}</span>
                        {p.isHost && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />}
                      </div>
                      <div className="text-xs font-semibold">
                        {p.ready ? (
                          <span className="text-emerald-400">● Sẵn sàng</span>
                        ) : (
                          <span className="text-amber-300">● Chưa sẵn sàng</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Color picker (unique color enforced by server) */}
          <div className="mb-5">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Chọn màu đại diện
            </label>
            <div className="flex items-center gap-2.5">
              {AVATAR_COLORS.map((c) => {
                const taken = usedColors.has(c);
                const selected = me?.color === c;
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={taken}
                    onClick={() => onUpdateColor(c)}
                    className={[
                      'h-9 w-9 rounded-full border-2 transition-transform',
                      selected ? 'scale-110 border-white ring-2 ring-amber-400' : 'border-slate-900',
                      taken ? 'cursor-not-allowed opacity-25' : 'cursor-pointer hover:scale-105',
                    ].join(' ')}
                    style={{ backgroundColor: c }}
                    title={taken ? 'Màu đã được đối thủ chọn' : 'Chọn màu'}
                  />
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {me?.isHost ? (
              <button
                type="button"
                disabled={!canHostStart}
                onClick={onStartMatch}
                className={[
                  'flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 font-display text-lg font-extrabold transition-all',
                  canHostStart
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-95 shadow-lg'
                    : 'cursor-not-allowed bg-slate-800 text-slate-500 border border-slate-700',
                ].join(' ')}
              >
                <Play className="h-5 w-5 fill-current" />
                {room.players.length < 2 ? 'Chờ người thứ 2' : !opp?.ready ? 'Chờ đối thủ sẵn sàng' : 'Bắt đầu ngay!'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleReady}
                className={[
                  'flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 font-display text-lg font-extrabold transition-all active:scale-95',
                  me?.ready
                    ? 'bg-slate-700 text-white hover:bg-slate-600'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg',
                ].join(' ')}
              >
                {me?.ready ? 'Hủy sẵn sàng' : 'Sẵn sàng!'}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenRules}
              className="rounded-2xl border border-slate-700 bg-slate-800 px-3.5 py-3 text-sm font-bold text-slate-200 hover:bg-slate-700"
            >
              <BookOpen className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onLeave}
              className="rounded-2xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-3 text-sm font-bold text-rose-300 hover:bg-rose-900/70"
            >
              Rời
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Home / Create / Join screen
  return (
    <div className="flex h-full w-full items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl border border-slate-700/80 bg-slate-900/95 p-5 sm:p-7 shadow-2xl">
        <div className="text-center mb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-300 mb-2">
            Luật Chuẩn 1v1 PvP · Level 1 & Level 2
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-none text-white">
            RABBIT <span className="text-amber-300">BLITZ</span>
          </h1>
          <div className="mt-2.5 flex items-center justify-center gap-1.5">
            {getItemsForLevel(selectedLevel).map((item) => (
              <span
                key={item.id}
                title={item.name}
                className="flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-extrabold shadow"
                style={{
                  backgroundColor: item.hex,
                  color: item.color === 'white' || item.color === 'yellow' ? '#0F172A' : '#FFFFFF',
                  border: item.color === 'white' ? '2px solid #94A3B8' : '2px solid rgba(15,23,42,0.35)',
                }}
              >
                {item.key}
              </span>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-rose-500/50 bg-rose-950/70 px-3 py-2 text-xs font-bold text-rose-200">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Tên hiển thị
            </label>
            <input
              type="text"
              maxLength={18}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) onClearError();
              }}
              placeholder="Ví dụ: Minh"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-bold text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Màu đại diện
            </label>
            <div className="flex items-center justify-between gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={[
                    'h-9 w-9 rounded-full border-2 transition-transform',
                    color === c ? 'scale-110 border-white ring-2 ring-amber-400' : 'border-slate-900 opacity-85 hover:opacity-100',
                  ].join(' ')}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Chọn chế độ (Level)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((lv) => {
                const cfg = LEVEL_CONFIG[lv];
                const active = selectedLevel === lv;
                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setSelectedLevel(lv)}
                    className={[
                      'rounded-2xl border p-2.5 text-left transition-all',
                      active
                        ? lv === 2
                          ? 'border-purple-400 bg-purple-500/20 shadow-[0_0_16px_rgba(168,85,247,0.22)]'
                          : 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_16px_rgba(52,211,153,0.18)]'
                        : 'border-slate-700 bg-slate-950/70 hover:border-slate-500',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={[
                          'font-display text-sm font-extrabold leading-tight',
                          active ? (lv === 2 ? 'text-purple-200' : 'text-emerald-200') : 'text-white',
                        ].join(' ')}
                      >
                        {cfg.label}
                      </span>
                      <span
                        className={[
                          'rounded-md px-1.5 py-0.5 text-[10px] font-bold',
                          active
                            ? lv === 2
                              ? 'bg-purple-500 text-white'
                              : 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400',
                        ].join(' ')}
                      >
                        {cfg.title}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-slate-300 leading-snug">
                      {cfg.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={!connected || loading}
            onClick={() => onCreateRoom(name.trim() || 'Người chơi', color, selectedLevel)}
            className="w-full rounded-2xl bg-amber-400 px-4 py-3 font-display text-xl font-extrabold text-slate-950 shadow-lg transition-all hover:bg-amber-300 active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? 'Đang kết nối…' : `Tạo phòng Level ${selectedLevel}`}
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <div className="h-px flex-1 bg-slate-800" />
            <span>hoặc vào phòng bạn bè</span>
            <div className="h-px flex-1 bg-slate-800" />
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              maxLength={8}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="MÃ PHÒNG"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-sm font-bold uppercase tracking-widest text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={!connected || loading || !joinCode.trim()}
              onClick={() => onJoinRoom(joinCode, name.trim() || 'Người chơi', color)}
              className="rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-sky-400 active:scale-95 disabled:opacity-50"
            >
              Vào
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenRules}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/70 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Xem luật chơi (Level 1 & Level 2)
          </button>
        </div>

        <div className="mt-4 text-center text-[11px] font-semibold text-slate-500">
          {connected ? '● Đã kết nối máy chủ' : '○ Đang kết nối máy chủ…'}
        </div>
      </div>
    </div>
  );
}
