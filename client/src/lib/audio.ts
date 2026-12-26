export type SoundKey =
  | 'cardSlide1'
  | 'cardPlace1'
  | 'chipsCollide1'
  | 'click1'
  | 'rollover1'
  | 'tick'
  | 'confirm'
  | 'error'
  | 'maximize'
  | 'vo3'
  | 'vo2'
  | 'vo1'
  | 'voReady'
  | 'voGo'
  | 'voCorrect'
  | 'voWrong'
  | 'voFinalRound'
  | 'voCongrats'
  | 'voWin'
  | 'voLose'
  | 'voTie';

const SOUND_PATHS: Record<SoundKey, string> = {
  cardSlide1: '/assets/audio/cardSlide1.ogg',
  cardPlace1: '/assets/audio/cardPlace1.ogg',
  chipsCollide1: '/assets/audio/chipsCollide1.ogg',
  click1: '/assets/audio/click1.ogg',
  rollover1: '/assets/audio/rollover1.ogg',
  tick: '/assets/audio/tick_002.ogg',
  confirm: '/assets/audio/confirmation_002.ogg',
  error: '/assets/audio/error_004.ogg',
  maximize: '/assets/audio/maximize_006.ogg',
  vo3: '/assets/audio/3.ogg',
  vo2: '/assets/audio/2.ogg',
  vo1: '/assets/audio/1.ogg',
  voReady: '/assets/audio/ready.ogg',
  voGo: '/assets/audio/go.ogg',
  voCorrect: '/assets/audio/correct.ogg',
  voWrong: '/assets/audio/wrong.ogg',
  voFinalRound: '/assets/audio/final_round.ogg',
  voCongrats: '/assets/audio/congratulations.ogg',
  voWin: '/assets/audio/you_win.ogg',
  voLose: '/assets/audio/you_lose.ogg',
  voTie: '/assets/audio/its_a_tie.ogg',
};

const POOL_SIZE = 3;
const THROTTLE_MS = 50;

class AudioManager {
  private readonly pools = new Map<SoundKey, HTMLAudioElement[]>();
  private readonly cursors = new Map<SoundKey, number>();
  private readonly lastPlayed = new Map<SoundKey, number>();
  private audioCtx: AudioContext | null = null;
  private canPlayOgg: boolean | null = null;
  private muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = localStorage.getItem('rb_muted') === '1';
      } catch {
        this.muted = false;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    try {
      localStorage.setItem('rb_muted', m ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  private supportsOgg(): boolean {
    if (this.canPlayOgg !== null) return this.canPlayOgg;
    if (typeof document === 'undefined') return false;
    const probe = document.createElement('audio');
    const res = probe.canPlayType('audio/ogg; codecs="vorbis"');
    this.canPlayOgg = res === 'probably' || res === 'maybe';
    return this.canPlayOgg;
  }

  private getAudio(key: SoundKey): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    let pool = this.pools.get(key);
    if (!pool) {
      pool = [];
      for (let i = 0; i < POOL_SIZE; i++) {
        const el = new Audio(SOUND_PATHS[key]);
        el.preload = 'none';
        pool.push(el);
      }
      this.pools.set(key, pool);
      this.cursors.set(key, 0);
    }
    const idx = this.cursors.get(key) ?? 0;
    this.cursors.set(key, (idx + 1) % POOL_SIZE);
    return pool[idx];
  }

  private playFallbackTone(key: SoundKey): void {
    if (!this.audioCtx) return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      let freq = 440;
      let dur = 0.08;
      let type: OscillatorType = 'triangle';

      if (key === 'confirm' || key === 'voCorrect' || key === 'voWin') {
        freq = 660;
        dur = 0.14;
      } else if (key === 'error' || key === 'voWrong' || key === 'voLose') {
        freq = 180;
        type = 'sawtooth';
        dur = 0.18;
      } else if (key === 'tick' || key === 'vo3' || key === 'vo2' || key === 'vo1') {
        freq = key === 'vo1' ? 740 : 520;
        dur = 0.07;
      } else if (key === 'cardSlide1' || key === 'cardPlace1') {
        freq = 320;
        dur = 0.06;
      }

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + dur);
    } catch {
      // ignore fallback errors
    }
  }

  public stopAll(): void {
    for (const pool of this.pools.values()) {
      for (const el of pool) {
        try {
          el.pause();
          el.currentTime = 0;
        } catch {
          // ignore
        }
      }
    }
  }

  public play(key: SoundKey, volume = 0.8): void {
    if (this.muted || typeof window === 'undefined') return;
    const now = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < THROTTLE_MS) return;
    this.lastPlayed.set(key, now);

    if (!this.supportsOgg()) {
      this.playFallbackTone(key);
      return;
    }

    const el = this.getAudio(key);
    if (!el) {
      this.playFallbackTone(key);
      return;
    }

    try {
      el.currentTime = 0;
      el.volume = Math.max(0, Math.min(1, volume));
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => this.playFallbackTone(key));
      }
    } catch {
      this.playFallbackTone(key);
    }
  }
}

export const audio = new AudioManager();
