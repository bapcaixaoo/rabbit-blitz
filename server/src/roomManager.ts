import crypto from 'node:crypto';
import type { Server, Socket } from 'socket.io';
import {
  AVATAR_COLORS,
  CARD_POOL_LV1_50,
  CARD_POOL_LV2_60,
  COUNTDOWN_STEP_MS,
  ITEM_IDS_LV1,
  ITEM_IDS_LV2,
  RESOLVE_DELAY_MS,
  ROUND_TIMEOUT_MS,
  assertCardPoolLv1_50,
  assertCardPoolLv2_60,
  dealMatchDeckForLevel,
  getExplanationText,
  getTotalRoundsForLevel,
  type AnyStaticCardDef,
  type ChatMessage,
  type EmoteEventPayload,
  type EmoteId,
  type GameLevel,
  type ItemId,
  type MatchFinishedPayload,
  type PlayerPublicState,
  type RoomAckResponse,
  type RoomPhase,
  type RoomPublicState,
  type RoundCountdownPayload,
  type RoundResolutionPayload,
  type RoundRevealPayload,
  type RoundStatus,
  type RoundWrongPayload,
} from '@rabbit-blitz/shared';

const VALID_ITEMS_LV1 = new Set<string>(ITEM_IDS_LV1);
const VALID_ITEMS_LV2 = new Set<string>(ITEM_IDS_LV2);
const VALID_EMOTES = new Set<string>(['happy', 'laugh', 'angry', 'sad', 'exclamation', 'question']);
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function parseLevel(raw: unknown): GameLevel {
  return raw === 2 ? 2 : 1;
}

const GC_INTERVAL_MS = 60_000;
const FINISHED_TTL_MS = 5 * 60_000;
const FINISHED_ALL_LEFT_TTL_MS = 15_000;
const EMPTY_ROOM_TTL_MS = 90_000;
const STALE_ROOM_TTL_MS = 25 * 60_000;

interface ServerPlayer {
  id: string;
  token: string;
  socketId: string;
  name: string;
  color: string;
  isHost: boolean;
  ready: boolean;
  rematchReady: boolean;
  connected: boolean;
  score: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  bestStreak: number;
  fastestMs: number | null;
  reactionTotalMs: number;
  reactionSamples: number;
  lastEmoteAt: number;
  lastChatAt: number;
}

interface RoomTimers {
  countdown?: NodeJS.Timeout;
  round?: NodeJS.Timeout;
  nextRound?: NodeJS.Timeout;
}

interface RoomState {
  roomId: string;
  level: GameLevel;
  phase: RoomPhase;
  players: Map<string, ServerPlayer>;
  deck: AnyStaticCardDef[];
  roundIndex: number;
  roundStatus: RoundStatus;
  countdownStep: 3 | 2 | 1 | null;
  roundOpenedAt: number | null;
  lockedPlayerIds: Set<string>;
  timers: RoomTimers;
  lastResolution: RoundResolutionPayload | null;
  matchSummary: MatchFinishedPayload | null;
  chat: ChatMessage[];
  createdAt: number;
  lastActivityAt: number;
  finishedAt: number | null;
  allDisconnectedAt: number | null;
}

interface SocketMeta {
  roomId: string;
  playerId: string;
}

function sanitizeName(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
  return (s || 'Người chơi').slice(0, 18);
}

function normalizeRoomId(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) : '';
}

function isValidAvatarColor(color: unknown): color is string {
  return typeof color === 'string' && AVATAR_COLORS.includes(color);
}

function pickAvailableColor(room: RoomState, preferred?: string): string {
  const used = new Set(Array.from(room.players.values()).map((p) => p.color));
  if (preferred && isValidAvatarColor(preferred) && !used.has(preferred)) {
    return preferred;
  }
  for (const c of AVATAR_COLORS) {
    if (!used.has(c)) return c;
  }
  return AVATAR_COLORS[0];
}

function toPublicPlayer(p: ServerPlayer): PlayerPublicState {
  return {
    id: p.id,
    name: p.name,
    color: p.color,
    isHost: p.isHost,
    ready: p.ready,
    rematchReady: p.rematchReady,
    connected: p.connected,
    score: p.score,
    correctCount: p.correctCount,
    wrongCount: p.wrongCount,
    streak: p.streak,
    bestStreak: p.bestStreak,
    fastestMs: p.fastestMs,
    avgMs: p.reactionSamples > 0 ? Math.round(p.reactionTotalMs / p.reactionSamples) : null,
  };
}

export class RoomManager {
  private readonly io: Server;
  private readonly rooms = new Map<string, RoomState>();
  private readonly socketMeta = new Map<string, SocketMeta>();
  private readonly gcTimer: NodeJS.Timeout;

  constructor(io: Server) {
    this.io = io;
    // Validate both fixed card pools once on startup
    assertCardPoolLv1_50(CARD_POOL_LV1_50);
    assertCardPoolLv2_60(CARD_POOL_LV2_60);
    this.gcTimer = setInterval(() => this.runGc(), GC_INTERVAL_MS);
    this.gcTimer.unref?.();
  }

  private releaseMatchData(room: RoomState): void {
    room.deck = [];
    room.lockedPlayerIds.clear();
    room.lastResolution = null;
    room.roundOpenedAt = null;
    room.countdownStep = null;
  }

  private destroyRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;
    this.clearRoomTimers(room);
    this.releaseMatchData(room);
    room.players.clear();
    room.chat.length = 0;
    room.matchSummary = null;
    for (const [socketId, meta] of this.socketMeta.entries()) {
      if (meta.roomId === roomId) {
        this.socketMeta.delete(socketId);
      }
    }
    this.rooms.delete(roomId);
  }

  public dispose(): void {
    clearInterval(this.gcTimer);
    for (const roomId of Array.from(this.rooms.keys())) {
      this.destroyRoom(roomId);
    }
    this.socketMeta.clear();
  }

  public roomCount(): number {
    return this.rooms.size;
  }

  private generateRoomId(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      let id = '';
      for (let i = 0; i < 6; i++) {
        id += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
      }
      if (!this.rooms.has(id)) return id;
    }
    return crypto.randomBytes(3).toString('hex').toUpperCase();
  }

  private clearRoomTimers(room: RoomState): void {
    if (room.timers.countdown) {
      clearTimeout(room.timers.countdown);
      room.timers.countdown = undefined;
    }
    if (room.timers.round) {
      clearTimeout(room.timers.round);
      room.timers.round = undefined;
    }
    if (room.timers.nextRound) {
      clearTimeout(room.timers.nextRound);
      room.timers.nextRound = undefined;
    }
  }

  private getPublicPlayers(room: RoomState): PlayerPublicState[] {
    return Array.from(room.players.values()).map(toPublicPlayer);
  }

  private getPublicState(room: RoomState): RoomPublicState {
    const activeCard =
      room.roundStatus === 'open' && room.roundIndex >= 1 && room.roundIndex <= room.deck.length
        ? room.deck[room.roundIndex - 1]
        : null;
    const remainingMs =
      activeCard && room.roundOpenedAt !== null
        ? Math.max(0, ROUND_TIMEOUT_MS - (Date.now() - room.roundOpenedAt))
        : null;

    return {
      roomId: room.roomId,
      level: room.level,
      phase: room.phase,
      players: this.getPublicPlayers(room),
      totalRounds: getTotalRoundsForLevel(room.level),
      roundIndex: room.roundIndex,
      roundStatus: room.roundStatus,
      countdownStep: room.countdownStep,
      activeCardId: activeCard ? activeCard.id : null,
      remainingMs,
      lockedPlayerIds: Array.from(room.lockedPlayerIds),
      lastResolution: room.lastResolution,
      matchSummary: room.matchSummary,
      chat: room.chat,
    };
  }

  private emitRoomSync(room: RoomState): void {
    this.io.to(room.roomId).emit('room:sync', this.getPublicState(room));
  }

  private getSocketContext(socket: Socket): { room: RoomState; player: ServerPlayer } | null {
    const meta = this.socketMeta.get(socket.id);
    if (!meta) return null;
    const room = this.rooms.get(meta.roomId);
    if (!room) return null;
    const player = room.players.get(meta.playerId);
    if (!player) return null;
    return { room, player };
  }

  private resetPlayerStats(p: ServerPlayer): void {
    p.score = 0;
    p.correctCount = 0;
    p.wrongCount = 0;
    p.streak = 0;
    p.bestStreak = 0;
    p.fastestMs = null;
    p.reactionTotalMs = 0;
    p.reactionSamples = 0;
    p.rematchReady = false;
  }

  private detachSocket(socket: Socket): void {
    const meta = this.socketMeta.get(socket.id);
    if (!meta) return;
    socket.leave(meta.roomId);
    this.socketMeta.delete(socket.id);
  }

  private promoteNextHost(room: RoomState): void {
    const players = Array.from(room.players.values());
    if (players.some((p) => p.isHost)) return;
    const candidate = players.find((p) => p.connected) ?? players[0];
    if (candidate) {
      candidate.isHost = true;
      candidate.ready = true;
    }
  }

  public createRoom(
    socket: Socket,
    payload: { name?: unknown; color?: unknown; token?: unknown; level?: unknown },
  ): RoomAckResponse {
    this.detachSocket(socket);
    const now = Date.now();
    const roomId = this.generateRoomId();
    const token =
      typeof payload.token === 'string' && payload.token.length >= 6
        ? payload.token.slice(0, 64)
        : crypto.randomUUID();
    const playerId = crypto.randomUUID();
    const color = isValidAvatarColor(payload.color) ? payload.color : AVATAR_COLORS[0];

    const host: ServerPlayer = {
      id: playerId,
      token,
      socketId: socket.id,
      name: sanitizeName(payload.name),
      color,
      isHost: true,
      ready: true,
      rematchReady: false,
      connected: true,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      bestStreak: 0,
      fastestMs: null,
      reactionTotalMs: 0,
      reactionSamples: 0,
      lastEmoteAt: 0,
      lastChatAt: 0,
    };

    const room: RoomState = {
      roomId,
      level: parseLevel(payload.level),
      phase: 'lobby',
      players: new Map([[playerId, host]]),
      deck: [],
      roundIndex: 0,
      roundStatus: 'idle',
      countdownStep: null,
      roundOpenedAt: null,
      lockedPlayerIds: new Set(),
      timers: {},
      lastResolution: null,
      matchSummary: null,
      chat: [],
      createdAt: now,
      lastActivityAt: now,
      finishedAt: null,
      allDisconnectedAt: null,
    };

    this.rooms.set(roomId, room);
    this.socketMeta.set(socket.id, { roomId, playerId });
    socket.join(roomId);

    const state = this.getPublicState(room);
    return { ok: true, roomId, playerId, state };
  }

  public joinRoom(
    socket: Socket,
    payload: { roomId?: unknown; name?: unknown; color?: unknown; token?: unknown },
  ): RoomAckResponse {
    const roomId = normalizeRoomId(payload.roomId);
    const room = this.rooms.get(roomId);
    if (!room) {
      return { ok: false, error: 'Không tìm thấy phòng hoặc phòng đã hết hạn.' };
    }

    const token =
      typeof payload.token === 'string' && payload.token.length >= 6 ? payload.token.slice(0, 64) : '';
    const now = Date.now();

    // Seamless F5 reconnect by persistent player token
    if (token) {
      for (const existing of room.players.values()) {
        if (existing.token === token) {
          this.detachSocket(socket);
          existing.socketId = socket.id;
          existing.connected = true;
          if (payload.name && typeof payload.name === 'string' && payload.name.trim()) {
            existing.name = sanitizeName(payload.name);
          }
          room.allDisconnectedAt = null;
          room.lastActivityAt = now;
          this.socketMeta.set(socket.id, { roomId, playerId: existing.id });
          socket.join(roomId);
          this.emitRoomSync(room);
          return { ok: true, roomId, playerId: existing.id, state: this.getPublicState(room) };
        }
      }
    }

    if (room.players.size >= 2) {
      return { ok: false, error: 'Phòng đã đủ 2 người chơi.' };
    }
    if (room.phase !== 'lobby') {
      return { ok: false, error: 'Phòng đang thi đấu, không thể vào giữa ván.' };
    }

    this.detachSocket(socket);
    const playerId = crypto.randomUUID();
    const assignedColor = pickAvailableColor(room, typeof payload.color === 'string' ? payload.color : undefined);
    const newToken = token || crypto.randomUUID();

    const guest: ServerPlayer = {
      id: playerId,
      token: newToken,
      socketId: socket.id,
      name: sanitizeName(payload.name),
      color: assignedColor,
      isHost: false,
      ready: false,
      rematchReady: false,
      connected: true,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      bestStreak: 0,
      fastestMs: null,
      reactionTotalMs: 0,
      reactionSamples: 0,
      lastEmoteAt: 0,
      lastChatAt: 0,
    };

    room.players.set(playerId, guest);
    room.allDisconnectedAt = null;
    room.lastActivityAt = now;
    this.socketMeta.set(socket.id, { roomId, playerId });
    socket.join(roomId);
    this.emitRoomSync(room);
    return { ok: true, roomId, playerId, state: this.getPublicState(room) };
  }

  public updateLevel(socket: Socket, levelRaw: unknown): RoomAckResponse {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return { ok: false, error: 'Bạn chưa ở trong phòng.' };
    const { room, player } = ctx;
    if (!player.isHost) return { ok: false, error: 'Chỉ chủ phòng mới được đổi Level.' };
    if (room.phase !== 'lobby') return { ok: false, error: 'Chỉ đổi Level được ở phòng chờ.' };
    if (levelRaw !== 1 && levelRaw !== 2) return { ok: false, error: 'Level không hợp lệ.' };

    room.level = levelRaw;
    room.lastActivityAt = Date.now();
    this.emitRoomSync(room);
    return { ok: true, state: this.getPublicState(room) };
  }

  public updateColor(socket: Socket, color: unknown): RoomAckResponse {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return { ok: false, error: 'Bạn chưa ở trong phòng.' };
    const { room, player } = ctx;
    if (room.phase !== 'lobby') return { ok: false, error: 'Chỉ đổi màu được ở phòng chờ.' };
    if (!isValidAvatarColor(color)) return { ok: false, error: 'Màu không hợp lệ.' };

    for (const other of room.players.values()) {
      if (other.id !== player.id && other.color === color) {
        return { ok: false, error: 'Màu này đã được đối thủ chọn!' };
      }
    }

    player.color = color;
    room.lastActivityAt = Date.now();
    this.emitRoomSync(room);
    return { ok: true, state: this.getPublicState(room) };
  }

  public toggleReady(socket: Socket): RoomAckResponse {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return { ok: false, error: 'Bạn chưa ở trong phòng.' };
    const { room, player } = ctx;
    if (room.phase !== 'lobby') return { ok: false, error: 'Trận đấu đã bắt đầu.' };

    player.ready = !player.ready;
    room.lastActivityAt = Date.now();
    this.emitRoomSync(room);
    return { ok: true, state: this.getPublicState(room) };
  }

  public startMatch(socket: Socket): RoomAckResponse {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return { ok: false, error: 'Bạn chưa ở trong phòng.' };
    const { room, player } = ctx;
    if (!player.isHost) return { ok: false, error: 'Chỉ chủ phòng mới được bắt đầu.' };
    if (room.phase !== 'lobby') return { ok: false, error: 'Ván đấu đang diễn ra.' };

    const players = Array.from(room.players.values());
    if (players.length < 2) return { ok: false, error: 'Cần đủ 2 người chơi để bắt đầu.' };
    const guest = players.find((p) => !p.isHost);
    if (guest && !guest.ready) return { ok: false, error: 'Đang chờ đối thủ nhấn Sẵn sàng.' };

    this.beginMatch(room);
    return { ok: true, state: this.getPublicState(room) };
  }

  private beginMatch(room: RoomState): void {
    this.clearRoomTimers(room);
    room.deck = dealMatchDeckForLevel(room.level);
    room.phase = 'playing';
    room.roundIndex = 0;
    room.roundStatus = 'idle';
    room.countdownStep = null;
    room.roundOpenedAt = null;
    room.lockedPlayerIds.clear();
    room.lastResolution = null;
    room.matchSummary = null;
    room.finishedAt = null;
    room.lastActivityAt = Date.now();

    for (const p of room.players.values()) {
      this.resetPlayerStats(p);
    }

    this.emitRoomSync(room);
    this.startRound(room, 1);
  }

  private startRound(room: RoomState, roundIndex: number): void {
    if (room.phase !== 'playing') return;
    this.clearRoomTimers(room);

    room.roundIndex = roundIndex;
    room.roundStatus = 'countdown';
    room.roundOpenedAt = null;
    room.lockedPlayerIds.clear();
    room.lastResolution = null;
    room.lastActivityAt = Date.now();

    const totalRounds = getTotalRoundsForLevel(room.level);
    const steps: Array<3 | 2 | 1> = [3, 2, 1];
    const runStep = (idx: number): void => {
      if (room.phase !== 'playing') return;
      const step = steps[idx];
      room.countdownStep = step;
      const payload: RoundCountdownPayload = {
        roundIndex,
        totalRounds,
        step,
        durationMs: COUNTDOWN_STEP_MS,
        isFinalRound: roundIndex === totalRounds,
      };
      this.io.to(room.roomId).emit('round:countdown', payload);

      room.timers.countdown = setTimeout(() => {
        if (idx + 1 < steps.length) {
          runStep(idx + 1);
        } else {
          this.openRound(room, roundIndex);
        }
      }, COUNTDOWN_STEP_MS);
    };

    runStep(0);
  }

  private openRound(room: RoomState, roundIndex: number): void {
    if (room.phase !== 'playing') return;
    const card = room.deck[roundIndex - 1];
    if (!card) {
      this.finishMatch(room, 'completed');
      return;
    }

    const now = Date.now();
    room.countdownStep = null;
    room.roundStatus = 'open';
    room.roundOpenedAt = now;
    room.lockedPlayerIds.clear();
    room.lastActivityAt = now;

    // Strictly do NOT send answer or ruleType
    const payload: RoundRevealPayload = {
      roundIndex,
      totalRounds: getTotalRoundsForLevel(room.level),
      cardId: card.id,
      timeoutMs: ROUND_TIMEOUT_MS,
      serverNow: now,
    };
    this.io.to(room.roomId).emit('round:reveal', payload);

    room.timers.round = setTimeout(() => {
      this.resolveTimeout(room, roundIndex);
    }, ROUND_TIMEOUT_MS);
  }

  public handlePick(socket: Socket, itemRaw: unknown): void {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return;
    const { room, player } = ctx;

    if (room.phase !== 'playing' || room.roundStatus !== 'open') return;
    const validSet = room.level === 2 ? VALID_ITEMS_LV2 : VALID_ITEMS_LV1;
    if (typeof itemRaw !== 'string' || !validSet.has(itemRaw)) return;
    if (room.lockedPlayerIds.has(player.id)) return;

    const pickedItem = itemRaw as ItemId;
    const card = room.deck[room.roundIndex - 1];
    if (!card) return;

    const now = Date.now();
    room.lastActivityAt = now;

    if (pickedItem === card.answer) {
      this.clearRoomTimers(room);
      room.roundStatus = 'resolving';

      const reactionMs = room.roundOpenedAt !== null ? Math.max(0, now - room.roundOpenedAt) : 0;
      player.score += 1;
      player.correctCount += 1;
      player.streak += 1;
      if (player.streak > player.bestStreak) {
        player.bestStreak = player.streak;
      }
      if (player.fastestMs === null || reactionMs < player.fastestMs) {
        player.fastestMs = reactionMs;
      }
      player.reactionTotalMs += reactionMs;
      player.reactionSamples += 1;

      for (const other of room.players.values()) {
        if (other.id !== player.id) {
          other.streak = 0;
        }
      }

      const resolution: RoundResolutionPayload = {
        roundIndex: room.roundIndex,
        outcome: 'correct',
        winnerId: player.id,
        pickedItem,
        reactionMs,
        answer: card.answer,
        ruleType: card.ruleType,
        explanation: getExplanationText(card.ruleType),
        players: this.getPublicPlayers(room),
      };
      room.lastResolution = resolution;
      this.io.to(room.roomId).emit('round:resolved', resolution);
      this.scheduleNextRound(room);
      return;
    }

    // Wrong pick: -1 point (negative allowed), lock player for remainder of round
    player.score -= 1;
    player.wrongCount += 1;
    player.streak = 0;
    room.lockedPlayerIds.add(player.id);

    const wrongPayload: RoundWrongPayload = {
      playerId: player.id,
      pickedItem,
      newScore: player.score,
      lockedPlayerIds: Array.from(room.lockedPlayerIds),
      players: this.getPublicPlayers(room),
    };
    this.io.to(room.roomId).emit('round:wrong', wrongPayload);

    if (room.lockedPlayerIds.size >= room.players.size) {
      this.clearRoomTimers(room);
      room.roundStatus = 'resolving';
      const resolution: RoundResolutionPayload = {
        roundIndex: room.roundIndex,
        outcome: 'all_wrong',
        winnerId: null,
        pickedItem: null,
        reactionMs: null,
        answer: card.answer,
        ruleType: card.ruleType,
        explanation: getExplanationText(card.ruleType),
        players: this.getPublicPlayers(room),
      };
      room.lastResolution = resolution;
      this.io.to(room.roomId).emit('round:resolved', resolution);
      this.scheduleNextRound(room);
    }
  }

  private resolveTimeout(room: RoomState, roundIndex: number): void {
    if (room.phase !== 'playing' || room.roundStatus !== 'open' || room.roundIndex !== roundIndex) return;
    const card = room.deck[roundIndex - 1];
    if (!card) return;

    this.clearRoomTimers(room);
    room.roundStatus = 'resolving';
    for (const p of room.players.values()) {
      p.streak = 0;
    }

    const resolution: RoundResolutionPayload = {
      roundIndex,
      outcome: 'timeout',
      winnerId: null,
      pickedItem: null,
      reactionMs: null,
      answer: card.answer,
      ruleType: card.ruleType,
      explanation: getExplanationText(card.ruleType),
      players: this.getPublicPlayers(room),
    };
    room.lastResolution = resolution;
    this.io.to(room.roomId).emit('round:resolved', resolution);
    this.scheduleNextRound(room);
  }

  private scheduleNextRound(room: RoomState): void {
    const totalRounds = getTotalRoundsForLevel(room.level);
    room.timers.nextRound = setTimeout(() => {
      if (room.phase !== 'playing') return;
      if (room.roundIndex >= totalRounds) {
        this.finishMatch(room, 'completed');
      } else {
        this.startRound(room, room.roundIndex + 1);
      }
    }, RESOLVE_DELAY_MS);
  }

  private finishMatch(room: RoomState, reason: 'completed' | 'opponent_left', forcedWinnerId?: string): void {
    this.clearRoomTimers(room);
    room.phase = 'finished';
    room.roundStatus = 'idle';
    this.releaseMatchData(room);
    room.finishedAt = Date.now();
    room.lastActivityAt = room.finishedAt;

    const players = this.getPublicPlayers(room);
    let winnerId: string | null = forcedWinnerId ?? null;
    let isTie = false;

    if (!winnerId && players.length >= 2) {
      const sorted = [...players].sort((a, b) => b.score - a.score);
      if (sorted[0].score === sorted[1].score) {
        isTie = true;
      } else {
        winnerId = sorted[0].id;
      }
    } else if (!winnerId && players.length === 1) {
      winnerId = players[0].id;
    }

    const summary: MatchFinishedPayload = {
      winnerId,
      isTie,
      players,
      reason,
    };
    room.matchSummary = summary;
    this.io.to(room.roomId).emit('match:finished', summary);
  }

  public requestRematch(socket: Socket): void {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return;
    const { room, player } = ctx;
    if (room.phase !== 'finished') return;

    player.rematchReady = true;
    room.lastActivityAt = Date.now();

    const players = Array.from(room.players.values());
    if (players.length === 2 && players.every((p) => p.rematchReady && p.connected)) {
      this.beginMatch(room);
    } else {
      this.emitRoomSync(room);
    }
  }

  public returnToLobby(socket: Socket): void {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return;
    const { room } = ctx;

    this.clearRoomTimers(room);
    room.phase = 'lobby';
    room.deck = [];
    room.roundIndex = 0;
    room.roundStatus = 'idle';
    room.countdownStep = null;
    room.roundOpenedAt = null;
    room.lockedPlayerIds.clear();
    room.lastResolution = null;
    room.matchSummary = null;
    room.finishedAt = null;
    room.lastActivityAt = Date.now();

    for (const p of room.players.values()) {
      this.resetPlayerStats(p);
      p.ready = p.isHost;
    }

    this.emitRoomSync(room);
  }

  public sendEmote(socket: Socket, emoteRaw: unknown): void {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return;
    if (typeof emoteRaw !== 'string' || !VALID_EMOTES.has(emoteRaw)) return;

    const { room, player } = ctx;
    const now = Date.now();
    if (now - player.lastEmoteAt < 600) return;
    player.lastEmoteAt = now;
    room.lastActivityAt = now;

    const payload: EmoteEventPayload = {
      id: crypto.randomUUID(),
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      emote: emoteRaw as EmoteId,
      ts: now,
    };
    this.io.to(room.roomId).emit('room:emote', payload);
  }

  public sendChat(socket: Socket, textRaw: unknown): void {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return;
    const text = typeof textRaw === 'string' ? textRaw.trim().slice(0, 140) : '';
    if (!text) return;

    const { room, player } = ctx;
    const now = Date.now();
    if (now - player.lastChatAt < 500) return;
    player.lastChatAt = now;
    room.lastActivityAt = now;

    const msg: ChatMessage = {
      id: crypto.randomUUID(),
      playerId: player.id,
      playerName: player.name,
      playerColor: player.color,
      text,
      ts: now,
    };
    room.chat.push(msg);
    if (room.chat.length > 30) {
      room.chat.shift();
    }
    this.io.to(room.roomId).emit('room:chat', msg);
  }

  public leaveRoom(socket: Socket): void {
    const ctx = this.getSocketContext(socket);
    if (!ctx) return;
    const { room, player } = ctx;

    this.detachSocket(socket);
    room.players.delete(player.id);
    room.lastActivityAt = Date.now();

    if (room.players.size === 0) {
      this.destroyRoom(room.roomId);
      return;
    }

    this.promoteNextHost(room);

    if (room.phase === 'playing') {
      const remaining = Array.from(room.players.values())[0];
      this.finishMatch(room, 'opponent_left', remaining?.id);
    } else {
      this.emitRoomSync(room);
    }
  }

  public handleDisconnect(socket: Socket): void {
    const meta = this.socketMeta.get(socket.id);
    if (!meta) return;
    this.socketMeta.delete(socket.id);

    const room = this.rooms.get(meta.roomId);
    if (!room) return;
    const player = room.players.get(meta.playerId);
    if (!player) return;
    // Ignore stale socket disconnect after reconnect
    if (player.socketId !== socket.id) return;

    player.connected = false;
    const now = Date.now();
    room.lastActivityAt = now;

    const anyConnected = Array.from(room.players.values()).some((p) => p.connected);
    if (!anyConnected) {
      room.allDisconnectedAt = now;
    }
    this.emitRoomSync(room);
  }

  private runGc(): void {
    const now = Date.now();
    for (const [roomId, room] of this.rooms.entries()) {
      const connectedCount = Array.from(room.players.values()).filter((p) => p.connected).length;
      let shouldDelete = false;

      if (room.phase === 'finished') {
        if (room.allDisconnectedAt !== null && now - room.allDisconnectedAt >= FINISHED_ALL_LEFT_TTL_MS) {
          shouldDelete = true;
        } else if (room.finishedAt !== null && now - room.finishedAt >= FINISHED_TTL_MS) {
          shouldDelete = true;
        }
      }

      if (room.players.size === 0 || (room.phase === 'lobby' && connectedCount === 0)) {
        const emptySince = room.allDisconnectedAt ?? room.lastActivityAt;
        if (now - emptySince >= EMPTY_ROOM_TTL_MS) {
          shouldDelete = true;
        }
      }

      if (now - room.lastActivityAt >= STALE_ROOM_TTL_MS) {
        shouldDelete = true;
      }

      if (shouldDelete) {
        this.destroyRoom(roomId);
      }
    }
  }
}
