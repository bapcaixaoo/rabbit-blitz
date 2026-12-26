import { useEffect, useRef } from 'react';
import { getItemsForLevel, type GameLevel, type ItemId } from '@rabbit-blitz/shared';
import type { BurstEvent } from '../store/gameStore';

interface KenneyParticleCanvasProps {
  burstEvent: BurstEvent | null;
  lowPowerMode: boolean;
  level: GameLevel;
}

type TexKey = 'star' | 'spark' | 'circle' | 'flare' | 'smoke';

const TEX_URLS: Record<TexKey, string> = {
  star: '/assets/particles/star_07.png',
  spark: '/assets/particles/spark_04.png',
  circle: '/assets/particles/circle_05.png',
  flare: '/assets/particles/flare_01.png',
  smoke: '/assets/particles/smoke_04.png',
};

interface Particle {
  active: boolean;
  tex: TexKey;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  grow: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  gravity: number;
  tint: string;
}

const POOL_SIZE = 96;

export function KenneyParticleCanvas({ burstEvent, lowPowerMode, level }: KenneyParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spawnRef = useRef<((ev: BurstEvent) => void) | null>(null);
  const clearRef = useRef<(() => void) | null>(null);
  const lastIdRef = useRef<number>(0);
  const levelRef = useRef<GameLevel>(level);
  const lowPowerRef = useRef(lowPowerMode);
  levelRef.current = level;
  lowPowerRef.current = lowPowerMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const images: Partial<Record<TexKey, HTMLImageElement>> = {};
    (Object.keys(TEX_URLS) as TexKey[]).forEach((k) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = TEX_URLS[k];
      images[k] = img;
    });

    const pool: Particle[] = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      tex: 'star',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 24,
      grow: 0,
      rot: 0,
      vrot: 0,
      life: 0,
      maxLife: 1,
      gravity: 0,
      tint: '#FFFFFF',
    }));

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let running = false;
    let lastTs = performance.now();

    const alloc = (): Particle | null => {
      for (let i = 0; i < POOL_SIZE; i++) {
        if (!pool[i].active) return pool[i];
      }
      return pool[0];
    };

    const getColumnX = (item: ItemId): number => {
      const items = getItemsForLevel(levelRef.current);
      const colCount = items.length;
      const idx = Math.max(0, items.findIndex((i) => i.id === item));
      const stageWidth = Math.min(width, 1024);
      const startX = (width - stageWidth) / 2;
      return startX + stageWidth * ((idx + 0.5) / colCount);
    };

    const spawnBurst = (ev: BurstEvent) => {
      if (document.hidden) return;
      const countScale = lowPowerRef.current ? 0.55 : 1;

      if (ev.kind === 'correct') {
        const cx = getColumnX(ev.item);
        const cy = height - 155;
        const n = Math.round(18 * countScale);
        for (let i = 0; i < n; i++) {
          const p = alloc();
          if (!p) break;
          const ang = -Math.PI + Math.random() * Math.PI * 2;
          const spd = 110 + Math.random() * 260;
          p.active = true;
          p.tex = i % 3 === 0 ? 'flare' : i % 2 === 0 ? 'star' : 'spark';
          p.x = cx;
          p.y = cy;
          p.vx = Math.cos(ang) * spd;
          p.vy = Math.sin(ang) * spd - 140;
          p.size = 24 + Math.random() * 26;
          p.grow = -18;
          p.rot = Math.random() * Math.PI * 2;
          p.vrot = (Math.random() - 0.5) * 6;
          p.life = 0;
          p.maxLife = 0.55 + Math.random() * 0.35;
          p.gravity = 380;
          p.tint = '#FACC15';
        }
        // Center shockwave ring on card
        const ring = alloc();
        if (ring) {
          ring.active = true;
          ring.tex = 'circle';
          ring.x = cx;
          ring.y = cy;
          ring.vx = 0;
          ring.vy = 0;
          ring.size = 38;
          ring.grow = 240;
          ring.rot = 0;
          ring.vrot = 0;
          ring.life = 0;
          ring.maxLife = 0.38;
          ring.gravity = 0;
          ring.tint = '#4ADE80';
        }
      } else if (ev.kind === 'wrong') {
        const cx = getColumnX(ev.item);
        const cy = height - 145;
        const n = Math.round(10 * countScale);
        for (let i = 0; i < n; i++) {
          const p = alloc();
          if (!p) break;
          const ang = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 140;
          p.active = true;
          p.tex = i % 2 === 0 ? 'smoke' : 'circle';
          p.x = cx;
          p.y = cy;
          p.vx = Math.cos(ang) * spd;
          p.vy = Math.sin(ang) * spd - 35;
          p.size = 30 + Math.random() * 28;
          p.grow = 35;
          p.rot = Math.random() * Math.PI * 2;
          p.vrot = (Math.random() - 0.5) * 3;
          p.life = 0;
          p.maxLife = 0.48 + Math.random() * 0.25;
          p.gravity = 60;
          p.tint = '#EF4444';
        }
      } else if (ev.kind === 'victory') {
        const centers = [
          { x: width * 0.25, y: height * 0.3 },
          { x: width * 0.5, y: height * 0.22 },
          { x: width * 0.75, y: height * 0.3 },
        ];
        centers.forEach((c) => {
          const n = Math.round(16 * countScale);
          for (let i = 0; i < n; i++) {
            const p = alloc();
            if (!p) break;
            const ang = Math.random() * Math.PI * 2;
            const spd = 90 + Math.random() * 280;
            p.active = true;
            p.tex = i % 3 === 0 ? 'flare' : i % 2 === 0 ? 'star' : 'spark';
            p.x = c.x;
            p.y = c.y;
            p.vx = Math.cos(ang) * spd;
            p.vy = Math.sin(ang) * spd - 80;
            p.size = 28 + Math.random() * 34;
            p.grow = -14;
            p.rot = Math.random() * Math.PI * 2;
            p.vrot = (Math.random() - 0.5) * 5;
            p.life = 0;
            p.maxLife = 0.9 + Math.random() * 0.5;
            p.gravity = 240;
            p.tint = '#FDE047';
          }
        });
      }

      wake();
    };

    const clearAll = () => {
      for (let i = 0; i < POOL_SIZE; i++) {
        pool[i].active = false;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
      ctx.clearRect(0, 0, width, height);
    };

    spawnRef.current = spawnBurst;
    clearRef.current = clearAll;

    const tick = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      ctx.clearRect(0, 0, width, height);

      let anyActive = false;
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        anyActive = true;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.size = Math.max(4, p.size + p.grow * dt);
        p.rot += p.vrot * dt;

        const alpha = 1 - p.life / p.maxLife;
        const img = images[p.tex];
        if (!img || !img.complete || img.naturalWidth === 0) continue;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha * 0.9);
        ctx.globalCompositeOperation = p.tex === 'smoke' ? 'source-over' : 'lighter';
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'source-over';

      if (anyActive && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        running = false;
      }
    };

    const wake = () => {
      if (running || document.hidden) return;
      running = true;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        running = false;
        ctx.clearRect(0, 0, width, height);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      spawnRef.current = null;
      clearRef.current = null;
      clearAll();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      (Object.keys(images) as TexKey[]).forEach((k) => {
        const img = images[k];
        if (img) img.src = '';
      });
    };
  }, []);

  useEffect(() => {
    if (!burstEvent) {
      lastIdRef.current = 0;
      clearRef.current?.();
      return;
    }
    if (burstEvent.id === lastIdRef.current) return;
    lastIdRef.current = burstEvent.id;
    spawnRef.current?.(burstEvent);
  }, [burstEvent]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      aria-hidden="true"
    />
  );
}
