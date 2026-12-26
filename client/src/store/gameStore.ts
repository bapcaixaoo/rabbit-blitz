import { create } from 'zustand';
import {
  getItemIdsForLevel,
  type ChatMessage,
  type EmoteEventPayload,
  type EmoteId,
  type GameLevel,
  type ItemId,
  type MatchFinishedPayload,
  type PlayerPublicState,
  type RoomAckResponse,
  type RoomPublicState,
  type RoundCountdownPayload,
  type RoundResolutionPayload,
  type RoundRevealPayload,
  type RoundWrongPayload,
} from '@rabbit-blitz/shared';
import { audio } from '../lib/audio';
import { getOrCreatePlayerToken, getSocket, loadLowPower, saveColor, saveLowPower, saveName } from '../lib/socket';

export type BurstEvent =
  | { id: number; kind: 'correct'; item: ItemId }
  | { id: number; kind: 'wrong'; item: ItemId }
  | { id: number; kind: 'victory' };

export type PedestalPulse = {
  id: number;
  item: ItemId;
  kind: 'hover' | 'pick' | 'wrong' | 'answer';
};

interface GameStoreState {
  connected: boolean;
  room: RoomPublicState | null;
  playerId: string | null;
  error: string | null;
  loading: boolean;
  muted: boolean;
  lowPowerMode: boolean;
  roundDeadline: number | null;
  cardShakeNonce: number;
  emotes: EmoteEventPayload[];
  burstEvent: BurstEvent | null;
  pedestalPulse: PedestalPulse | null;
  showRules: boolean;
  showChat: boolean;
  unreadChat: number;

  initListeners: () => () => void;
  createRoom: (name: string, color: string, level: GameLevel) => Promise<string | null>;
  joinRoom: (roomId: string, name: string, color: string) => Promise<boolean>;
  updateLevel: (level: GameLevel) => Promise<void>;
  updateColor: (color: string) => Promise<void>;
  toggleReady: () => Promise<void>;
  startMatch: () => Promise<void>;
  pickItem: (item: ItemId) => void;
  requestRematch: () => void;
  returnToLobby: () => void;
  leaveRoom: () => void;
  sendEmote: (emote: EmoteId) => void;
  sendChat: (text: string) => void;
  toggleMute: () => void;
  toggleLowPower: () => void;
  setShowRules: (open: boolean) => void;
  setShowChat: (open: boolean) => void;
  clearError: () => void;
}

let listenersBound = false;
let burstCounter = 1;
let pulseCounter = 1;
let preloadedCardsLv1 = false;
let preloadedCardsLv2 = false;
const activeTimers = new Set<number>();

function scheduleTimer(fn: () => void, ms: number): void {
  const id = window.setTimeout(() => {
    activeTimers.delete(id);
    fn();
  }, ms);
  activeTimers.add(id);
}

function clearTransientTimers(): void {
  for (const id of activeTimers) {
    window.clearTimeout(id);
  }
  activeTimers.clear();
}

function preloadStaticCards(level: GameLevel = 1): void {
  if (typeof window === 'undefined') return;
  if (level === 1 && preloadedCardsLv1) return;
  if (level === 2 && preloadedCardsLv2) return;

  if (level === 1) preloadedCardsLv1 = true;
  if (level === 2) preloadedCardsLv2 = true;

  const total = level === 2 ? 60 : 50;
  const dir = level === 2 ? 'cards-lv2' : 'cards';
  let idx = 1;
  const loadNextBatch = () => {
    const end = Math.min(total, idx + 4);
    for (; idx <= end; idx++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/assets/${dir}/card_${String(idx).padStart(2, '0')}.svg`;
    }
    if (idx <= total) {
      window.setTimeout(loadNextBatch, 180);
    }
  };
  window.setTimeout(loadNextBatch, 350);
}

function updateRoomUrl(roomId: string | null): void {
  if (typeof window === 'undefined') return;
  const target = roomId ? `/r/${roomId}` : '/';
  if (window.location.pathname !== target) {
    window.history.pushState({}, '', target);
  }
}

export function getRoomIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const m = window.location.pathname.match(/^\/r\/([A-Za-z0-9]{4,10})\/?$/);
  return m ? m[1].toUpperCase() : null;
}

export function getMyPlayer(room: RoomPublicState | null, playerId: string | null): PlayerPublicState | null {
  if (!room || !playerId) return null;
  return room.players.find((p) => p.id === playerId) ?? null;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  connected: false,
  room: null,
  playerId: null,
  error: null,
  loading: false,
  muted: audio.isMuted(),
  lowPowerMode: loadLowPower(),
  roundDeadline: null,
  cardShakeNonce: 0,
  emotes: [],
  burstEvent: null,
  pedestalPulse: null,
  showRules: false,
  showChat: false,
  unreadChat: 0,

  initListeners: () => {
    const socket = getSocket();
    preloadStaticCards();

    if (!listenersBound) {
      listenersBound = true;

      socket.on('connect', () => {
        set({ connected: true });
        // Auto-rejoin if user is on /r/:roomId after refresh or reconnect
        const urlRoomId = getRoomIdFromUrl();
        const existingRoom = get().room;
        const targetRoomId = existingRoom?.roomId || urlRoomId;
        if (targetRoomId && existingRoom) {
          socket.emit(
            'room:join',
            { roomId: targetRoomId, token: getOrCreatePlayerToken() },
            (res: RoomAckResponse) => {
              if (res.ok && res.state && res.playerId) {
                set({ room: res.state, playerId: res.playerId });
              }
            },
          );
        }
      });

      socket.on('disconnect', () => {
        set({ connected: false });
      });

      socket.on('room:sync', (room: RoomPublicState) => {
        if (room.level === 2) preloadStaticCards(2);
        const deadline =
          room.roundStatus === 'open' && room.remainingMs !== null ? Date.now() + room.remainingMs : null;
        if (room.phase === 'lobby') {
          clearTransientTimers();
          set({
            room,
            roundDeadline: null,
            cardShakeNonce: 0,
            emotes: [],
            burstEvent: null,
            pedestalPulse: null,
            error: null,
          });
          return;
        }
        set({ room, roundDeadline: deadline, error: null });
      });

      socket.on('round:countdown', (p: RoundCountdownPayload) => {
        if (p.roundIndex === 1 && p.step === 3) {
          clearTransientTimers();
        }
        set((state) => {
          if (!state.room) return state;
          return {
            room: {
              ...state.room,
              phase: 'playing',
              roundIndex: p.roundIndex,
              totalRounds: p.totalRounds,
              roundStatus: 'countdown',
              countdownStep: p.step,
              activeCardId: null,
              lockedPlayerIds: [],
              lastResolution: null,
            },
            roundDeadline: null,
            ...(p.roundIndex === 1 && p.step === 3
              ? { burstEvent: null, pedestalPulse: null, emotes: [] }
              : {}),
          };
        });

        audio.play('tick', 0.45);
        if (p.isFinalRound && p.step === 3) {
          audio.play('voFinalRound', 0.9);
        } else if (p.step === 3) {
          audio.play('vo3', 0.85);
        } else if (p.step === 2) {
          audio.play('vo2', 0.85);
        } else if (p.step === 1) {
          audio.play('vo1', 0.9);
        }
      });

      socket.on('round:reveal', (p: RoundRevealPayload) => {
        set((state) => {
          if (!state.room) return state;
          return {
            room: {
              ...state.room,
              phase: 'playing',
              roundIndex: p.roundIndex,
              totalRounds: p.totalRounds,
              roundStatus: 'open',
              countdownStep: null,
              activeCardId: p.cardId,
              lockedPlayerIds: [],
              lastResolution: null,
            },
            roundDeadline: Date.now() + p.timeoutMs,
          };
        });
        audio.play('cardSlide1', 0.72);
        scheduleTimer(() => audio.play('cardPlace1', 0.55), 110);
      });

      socket.on('round:wrong', (p: RoundWrongPayload) => {
        const myId = get().playerId;
        set((state) => {
          if (!state.room) return state;
          return {
            room: {
              ...state.room,
              lockedPlayerIds: p.lockedPlayerIds,
              players: p.players,
            },
            cardShakeNonce: p.playerId === myId ? state.cardShakeNonce + 1 : state.cardShakeNonce,
            burstEvent:
              p.playerId === myId ? { id: ++burstCounter, kind: 'wrong', item: p.pickedItem } : state.burstEvent,
            pedestalPulse: { id: ++pulseCounter, item: p.pickedItem, kind: 'wrong' },
          };
        });

        audio.play('error', 0.78);
        if (p.playerId === myId) {
          audio.play('voWrong', 0.75);
        }
      });

      socket.on('round:resolved', (p: RoundResolutionPayload) => {
        const myId = get().playerId;
        set((state) => {
          if (!state.room) return state;
          return {
            room: {
              ...state.room,
              roundStatus: 'resolving',
              countdownStep: null,
              lastResolution: p,
              players: p.players,
            },
            roundDeadline: null,
            pedestalPulse: { id: ++pulseCounter, item: p.answer, kind: 'answer' },
            burstEvent:
              p.outcome === 'correct'
                ? { id: ++burstCounter, kind: 'correct', item: p.answer }
                : state.burstEvent,
          };
        });

        if (p.outcome === 'correct') {
          audio.play('confirm', 0.75);
          if (p.winnerId === myId) {
            audio.play('voCorrect', 0.8);
          } else {
            audio.play('chipsCollide1', 0.65);
          }
        } else {
          audio.play('error', 0.5);
        }
      });

      socket.on('match:finished', (p: MatchFinishedPayload) => {
        const myId = get().playerId;
        set((state) => {
          if (!state.room) return state;
          return {
            room: {
              ...state.room,
              phase: 'finished',
              roundStatus: 'idle',
              countdownStep: null,
              matchSummary: p,
              players: p.players,
            },
            roundDeadline: null,
            burstEvent: { id: ++burstCounter, kind: 'victory' },
          };
        });

        if (p.isTie) {
          audio.play('voTie', 0.9);
        } else if (p.winnerId === myId) {
          audio.play('voWin', 0.9);
          scheduleTimer(() => audio.play('voCongrats', 0.85), 950);
        } else {
          audio.play('voLose', 0.85);
        }
      });

      socket.on('room:emote', (e: EmoteEventPayload) => {
        set((state) => ({
          emotes: [...state.emotes.slice(-5), e],
        }));
        audio.play('rollover1', 0.4);
        scheduleTimer(() => {
          set((state) => ({
            emotes: state.emotes.filter((item) => item.id !== e.id),
          }));
        }, 1850);
      });

      socket.on('room:chat', (msg: ChatMessage) => {
        set((state) => {
          if (!state.room) return state;
          return {
            room: {
              ...state.room,
              chat: [...state.room.chat.slice(-29), msg],
            },
            unreadChat: state.showChat ? 0 : state.unreadChat + 1,
          };
        });
      });
    }

    set({ connected: socket.connected });
    return () => {
      // Keep listeners alive across React StrictMode remounts
    };
  },

  createRoom: (name, color, level) => {
    audio.unlock();
    audio.play('click1', 0.7);
    saveName(name);
    saveColor(color);
    if (level === 2) preloadStaticCards(2);
    set({ loading: true, error: null });
    return new Promise((resolve) => {
      getSocket().emit(
        'room:create',
        { name, color, level, token: getOrCreatePlayerToken() },
        (res: RoomAckResponse) => {
          if (res.ok && res.state && res.roomId && res.playerId) {
            updateRoomUrl(res.roomId);
            set({ room: res.state, playerId: res.playerId, loading: false, error: null });
            resolve(res.roomId);
          } else {
            set({ loading: false, error: res.error || 'Không thể tạo phòng.' });
            resolve(null);
          }
        },
      );
    });
  },

  updateLevel: (level) => {
    audio.unlock();
    audio.play('click1', 0.55);
    if (level === 2) preloadStaticCards(2);
    return new Promise((resolve) => {
      getSocket().emit('room:level', level, (res: RoomAckResponse) => {
        if (!res.ok) {
          set({ error: res.error || 'Không thể đổi Level.' });
          audio.play('error', 0.5);
        } else {
          set({ error: null });
        }
        resolve();
      });
    });
  },

  joinRoom: (roomId, name, color) => {
    audio.unlock();
    audio.play('click1', 0.7);
    if (name.trim()) saveName(name.trim());
    saveColor(color);
    const normalized = roomId.trim().toUpperCase();
    set({ loading: true, error: null });
    return new Promise((resolve) => {
      getSocket().emit(
        'room:join',
        { roomId: normalized, name, color, token: getOrCreatePlayerToken() },
        (res: RoomAckResponse) => {
          if (res.ok && res.state && res.roomId && res.playerId) {
            updateRoomUrl(res.roomId);
            set({ room: res.state, playerId: res.playerId, loading: false, error: null });
            resolve(true);
          } else {
            set({ loading: false, error: res.error || 'Không thể vào phòng.' });
            resolve(false);
          }
        },
      );
    });
  },

  updateColor: (color) => {
    audio.unlock();
    audio.play('click1', 0.55);
    return new Promise((resolve) => {
      getSocket().emit('room:color', color, (res: RoomAckResponse) => {
        if (!res.ok) {
          set({ error: res.error || 'Không thể đổi màu.' });
          audio.play('error', 0.5);
        } else {
          saveColor(color);
          set({ error: null });
        }
        resolve();
      });
    });
  },

  toggleReady: () => {
    audio.unlock();
    audio.play('click1', 0.65);
    return new Promise((resolve) => {
      getSocket().emit('room:ready', (res: RoomAckResponse) => {
        if (!res.ok) set({ error: res.error || 'Lỗi cập nhật trạng thái.' });
        resolve();
      });
    });
  },

  startMatch: () => {
    audio.unlock();
    audio.play('maximize', 0.65);
    return new Promise((resolve) => {
      getSocket().emit('room:start', (res: RoomAckResponse) => {
        if (!res.ok) {
          set({ error: res.error || 'Chưa thể bắt đầu ván đấu.' });
          audio.play('error', 0.55);
        } else {
          set({ error: null });
        }
        resolve();
      });
    });
  },

  pickItem: (item) => {
    audio.unlock();
    const { room, playerId } = get();
    if (!room || room.phase !== 'playing' || room.roundStatus !== 'open') return;
    if (playerId && room.lockedPlayerIds.includes(playerId)) return;
    if (!getItemIdsForLevel(room.level).includes(item)) return;

    set({ pedestalPulse: { id: ++pulseCounter, item, kind: 'pick' } });
    audio.play('click1', 0.55);
    getSocket().emit('round:pick', item);
  },

  requestRematch: () => {
    audio.unlock();
    audio.play('click1', 0.65);
    getSocket().emit('match:rematch');
  },

  returnToLobby: () => {
    audio.stopAll();
    clearTransientTimers();
    audio.unlock();
    audio.play('click1', 0.65);
    set({
      roundDeadline: null,
      cardShakeNonce: 0,
      emotes: [],
      burstEvent: null,
      pedestalPulse: null,
    });
    getSocket().emit('room:to_lobby');
  },

  leaveRoom: () => {
    audio.stopAll();
    clearTransientTimers();
    audio.unlock();
    audio.play('click1', 0.6);
    getSocket().emit('room:leave');
    updateRoomUrl(null);
    set({
      room: null,
      playerId: null,
      roundDeadline: null,
      cardShakeNonce: 0,
      emotes: [],
      burstEvent: null,
      pedestalPulse: null,
      error: null,
      showChat: false,
      unreadChat: 0,
    });
  },

  sendEmote: (emote) => {
    audio.unlock();
    getSocket().emit('room:emote', emote);
  },

  sendChat: (text) => {
    const clean = text.trim();
    if (!clean) return;
    getSocket().emit('room:chat', clean);
  },

  toggleMute: () => {
    const next = !get().muted;
    audio.setMuted(next);
    set({ muted: next });
  },

  toggleLowPower: () => {
    const next = !get().lowPowerMode;
    saveLowPower(next);
    set({ lowPowerMode: next });
  },

  setShowRules: (open) => set({ showRules: open }),
  setShowChat: (open) => set({ showChat: open, unreadChat: open ? 0 : get().unreadChat }),
  clearError: () => set({ error: null }),
}));
