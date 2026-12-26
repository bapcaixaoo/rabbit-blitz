import { useEffect, useState } from 'react';
import { ITEM_BY_ID, ROUND_TIMEOUT_MS, getCardImageUrl, type RoomPublicState } from '@rabbit-blitz/shared';

interface CardStageProps {
  room: RoomPublicState;
  myId: string | null;
  roundDeadline: number | null;
  cardShakeNonce: number;
}

export function CardStage({ room, myId, roundDeadline, cardShakeNonce }: CardStageProps) {
  const [remainingPct, setRemainingPct] = useState(100);
  const [shaking, setShaking] = useState(false);

  const isFlipped = (room.roundStatus === 'open' || room.roundStatus === 'resolving') && room.activeCardId !== null;
  const activeCardUrl =
    room.activeCardId !== null ? getCardImageUrl(room.level, room.activeCardId) : null;

  const myLocked = myId ? room.lockedPlayerIds.includes(myId) : false;
  const resolution = room.lastResolution;
  const winnerPlayer = resolution?.winnerId
    ? room.players.find((p) => p.id === resolution.winnerId)
    : null;
  const answerDef = resolution ? ITEM_BY_ID[resolution.answer] : null;
  const remainingDeck = Math.max(0, room.totalRounds - room.roundIndex);

  useEffect(() => {
    if (!roundDeadline || room.roundStatus !== 'open') {
      setRemainingPct(room.roundStatus === 'open' ? 100 : 0);
      return;
    }
    let timer = 0;
    const update = () => {
      const left = Math.max(0, roundDeadline - Date.now());
      setRemainingPct((left / ROUND_TIMEOUT_MS) * 100);
      if (left <= 0 && timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    };
    update();
    if (roundDeadline > Date.now()) {
      timer = window.setInterval(update, 60);
    }
    return () => {
      if (timer) window.clearInterval(timer);
    };
  }, [roundDeadline, room.roundStatus]);

  useEffect(() => {
    if (cardShakeNonce === 0) return;
    setShaking(true);
    const t = window.setTimeout(() => setShaking(false), 400);
    return () => window.clearTimeout(t);
  }, [cardShakeNonce]);

  return (
    <main className="table-surface relative flex min-h-0 flex-1 flex-col items-center justify-center px-3 py-2 overflow-hidden">
      {/* 10s round timer bar */}
      <div className="mb-2 h-2 w-full max-w-[340px] sm:max-w-[420px] overflow-hidden rounded-full bg-slate-800/90 border border-slate-700/70">
        <div
          className={[
            'h-full rounded-full transition-[width] duration-75 ease-linear',
            remainingPct > 45 ? 'bg-emerald-400' : remainingPct > 20 ? 'bg-amber-400' : 'bg-rose-500',
          ].join(' ')}
          style={{ width: `${room.roundStatus === 'open' ? remainingPct : 0}%` }}
        />
      </div>

      {/* Deck pile + Active full-bleed static card */}
      <div className="relative flex w-full max-w-3xl flex-1 min-h-0 items-center justify-center gap-4 sm:gap-8">
        {/* Draw deck pile */}
        <div className="hidden sm:flex flex-col items-center gap-1.5 shrink-0">
          <div className="relative h-[220px] w-[165px] md:h-[260px] md:w-[195px]">
            {remainingDeck > 2 && (
              <img
                src="/assets/board/cardBack_red3.png"
                alt=""
                className="absolute inset-0 h-full w-full translate-x-2 translate-y-2 rounded-2xl object-cover opacity-55 shadow-lg border-2 border-slate-900"
              />
            )}
            {remainingDeck > 1 && (
              <img
                src="/assets/board/cardBack_red3.png"
                alt=""
                className="absolute inset-0 h-full w-full translate-x-1 translate-y-1 rounded-2xl object-cover opacity-80 shadow-lg border-2 border-slate-900"
              />
            )}
            <img
              src="/assets/board/cardBack_red3.png"
              alt="Chồng bài úp"
              className="relative h-full w-full rounded-2xl object-cover shadow-2xl border-2 border-slate-900"
            />
          </div>
          <span className="rounded-full bg-slate-900/90 px-2.5 py-0.5 text-xs font-bold text-slate-300 border border-slate-700 tabular-nums">
            Còn {remainingDeck} lá
          </span>
        </div>

        {/* Active card with 3D flip */}
        <div className="relative flex h-full max-h-[380px] sm:max-h-[400px] items-center justify-center">
          <div
            className={[
              'card-scene relative aspect-[3/4] h-[250px] sm:h-[310px] md:h-[345px]',
              shaking ? 'animate-card-shake' : '',
            ].join(' ')}
          >
            <div className={`card-flipper ${isFlipped ? 'is-flipped' : ''}`}>
              {/* Back face */}
              <div className="card-face shadow-2xl border-[3px] border-slate-900 bg-slate-800">
                <img
                  src="/assets/board/cardBack_red3.png"
                  alt="Mặt sau lá bài"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Front face (full-bleed static SVG) */}
              <div
                className={[
                  'card-face card-face-front shadow-2xl border-[3px] bg-slate-500',
                  resolution ? 'border-amber-300' : myLocked ? 'border-rose-500' : 'border-slate-900',
                ].join(' ')}
              >
                {activeCardUrl && (
                  <img
                    src={activeCardUrl}
                    alt={`Thẻ bài #${room.activeCardId}`}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                )}
              </div>
            </div>

            {/* Locked wrong-pick badge */}
            {myLocked && room.roundStatus === 'open' && (
              <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl border border-rose-400/80 bg-rose-950/90 px-2.5 py-1.5 text-center text-xs sm:text-sm font-extrabold text-rose-200 shadow-lg">
                Sai! -1 điểm · Chờ vòng mới
              </div>
            )}

            {/* 3 -> 2 -> 1 Countdown overlay */}
            {room.roundStatus === 'countdown' && room.countdownStep !== null && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-slate-950/55">
                {room.roundIndex === room.totalRounds && (
                  <span className="mb-1 rounded-full bg-amber-400 px-3 py-0.5 text-xs font-extrabold uppercase text-slate-950">
                    Vòng cuối!
                  </span>
                )}
                <div
                  key={`${room.roundIndex}-${room.countdownStep}`}
                  className="animate-pop-in font-display text-8xl sm:text-9xl font-extrabold leading-none text-amber-300 drop-shadow-[0_6px_0_rgba(15,23,42,0.9)] tabular-nums"
                >
                  {room.countdownStep}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Crisp 1-line post-round explanation / live status */}
      <div className="mt-2 flex min-h-[38px] w-full max-w-xl items-center justify-center">
        {resolution && answerDef ? (
          <div className="animate-pop-in flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-xl border border-amber-400/60 bg-slate-900/95 px-3 py-1.5 text-center text-xs sm:text-sm font-bold shadow-lg">
            {resolution.outcome === 'correct' && winnerPlayer ? (
              <span className="text-emerald-300">
                {winnerPlayer.name} +1 ({resolution.reactionMs}ms)
              </span>
            ) : resolution.outcome === 'all_wrong' ? (
              <span className="text-rose-300">Cả hai đều chọn sai</span>
            ) : (
              <span className="text-amber-300">Hết giờ!</span>
            )}
            <span className="text-slate-500">•</span>
            <span className="inline-flex items-center gap-1.5 text-white">
              Đáp án:
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-white/40"
                style={{ backgroundColor: answerDef.hex }}
              />
              <span className="text-amber-300">{answerDef.name}</span>
            </span>
            <span className="text-slate-500">—</span>
            <span className="text-slate-200">{resolution.explanation}</span>
          </div>
        ) : room.roundStatus === 'open' ? (
          <div className="text-xs sm:text-sm font-bold text-slate-300">
            Bấm phím <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300 border border-slate-600">1</kbd>–
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300 border border-slate-600">
              {room.level === 2 ? 6 : 5}
            </kbd>{' '}
            hoặc chạm bệ 3D!
          </div>
        ) : room.roundStatus === 'countdown' ? (
          <div className="text-xs sm:text-sm font-bold text-amber-300">
            Chuẩn bị lật thẻ {room.roundIndex}/{room.totalRounds}…
          </div>
        ) : null}
      </div>
    </main>
  );
}
