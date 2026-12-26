import { RotateCcw, Trophy, Users } from 'lucide-react';
import type { MatchFinishedPayload } from '@rabbit-blitz/shared';

interface VictoryModalProps {
  summary: MatchFinishedPayload;
  myId: string | null;
  onRematch: () => void;
  onReturnLobby: () => void;
}

export function VictoryModal({ summary, myId, onRematch, onReturnLobby }: VictoryModalProps) {
  const me = summary.players.find((p) => p.id === myId) ?? null;
  const iWon = !summary.isTie && summary.winnerId === myId;
  const winner = summary.winnerId ? summary.players.find((p) => p.id === summary.winnerId) : null;

  const sorted = [...summary.players].sort((a, b) => b.score - a.score);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="animate-pop-in w-full max-w-lg rounded-3xl border border-amber-400/50 bg-slate-900 p-5 sm:p-6 shadow-2xl">
        <div className="text-center mb-4">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 border border-amber-400/40">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight text-white">
            {summary.isTie ? 'Hòa điểm!' : iWon ? 'Bạn chiến thắng!' : `${winner?.name ?? 'Đối thủ'} thắng!`}
          </h2>
          {summary.reason === 'opponent_left' && (
            <p className="mt-1 text-xs font-bold text-amber-300">Đối thủ đã rời phòng giữa ván đấu</p>
          )}
        </div>

        {/* Score & Stats table */}
        <div className="space-y-2.5 mb-5">
          {sorted.map((p, idx) => (
            <div
              key={p.id}
              className={[
                'rounded-2xl border p-3 sm:p-3.5',
                idx === 0 && !summary.isTie
                  ? 'border-amber-400/60 bg-amber-400/10'
                  : 'border-slate-700 bg-slate-950/70',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-4 w-4 rounded-full shrink-0 border border-white/40"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="truncate font-bold text-white">{p.name}</span>
                  {p.rematchReady && (
                    <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      Sẵn sàng tái đấu
                    </span>
                  )}
                </div>
                <span className="font-display text-2xl font-extrabold text-amber-300 tabular-nums">
                  {p.score} điểm
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center text-[11px] sm:text-xs">
                <div className="rounded-lg bg-slate-900/90 px-1.5 py-1">
                  <div className="text-slate-400">Đúng / Sai</div>
                  <div className="font-bold text-emerald-300 tabular-nums">
                    {p.correctCount} / <span className="text-rose-300">{p.wrongCount}</span>
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/90 px-1.5 py-1">
                  <div className="text-slate-400">Chuỗi max</div>
                  <div className="font-bold text-orange-300 tabular-nums">{p.bestStreak}</div>
                </div>
                <div className="rounded-lg bg-slate-900/90 px-1.5 py-1">
                  <div className="text-slate-400">Nhanh nhất</div>
                  <div className="font-bold text-sky-300 tabular-nums">
                    {p.fastestMs !== null ? `${p.fastestMs}ms` : '—'}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-900/90 px-1.5 py-1">
                  <div className="text-slate-400">Trung bình</div>
                  <div className="font-bold text-slate-200 tabular-nums">
                    {p.avgMs !== null ? `${p.avgMs}ms` : '—'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={Boolean(me?.rematchReady)}
            onClick={onRematch}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-3 font-display text-lg font-extrabold text-slate-950 hover:bg-amber-300 active:scale-95 disabled:opacity-60"
          >
            <RotateCcw className="h-5 w-5" />
            {me?.rematchReady ? 'Đang chờ đối thủ…' : 'Tái đấu ngay'}
          </button>
          <button
            type="button"
            onClick={onReturnLobby}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-extrabold text-slate-100 hover:bg-slate-700"
          >
            <Users className="h-4 w-4" />
            Về phòng chờ
          </button>
        </div>
      </div>
    </div>
  );
}
