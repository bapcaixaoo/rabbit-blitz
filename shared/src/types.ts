export type GameLevel = 1 | 2;
export type ItemId = 'bunny' | 'mushroom' | 'tent' | 'canoe' | 'ring' | 'cactus';
export type ColorId = 'white' | 'red' | 'green' | 'blue' | 'yellow' | 'purple';
export type RuleType = 'match' | 'exclude';
export type EmoteId = 'happy' | 'laugh' | 'angry' | 'sad' | 'exclamation' | 'question';

export interface ItemDef {
  id: ItemId;
  key: 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  shortName: string;
  color: ColorId;
  hex: string;
  modelUrl: string;
}

export const ITEMS: readonly ItemDef[] = [
  {
    id: 'bunny',
    key: 1,
    name: 'Thỏ Trắng',
    shortName: 'Thỏ',
    color: 'white',
    hex: '#FFFFFF',
    modelUrl: '/assets/items/animal-bunny.glb',
  },
  {
    id: 'mushroom',
    key: 2,
    name: 'Nấm Đỏ',
    shortName: 'Nấm',
    color: 'red',
    hex: '#DC2626',
    modelUrl: '/assets/items/mushroom_red.glb',
  },
  {
    id: 'tent',
    key: 3,
    name: 'Lều Xanh Lá',
    shortName: 'Lều',
    color: 'green',
    hex: '#16A34A',
    modelUrl: '/assets/items/tent_detailedClosed.glb',
  },
  {
    id: 'canoe',
    key: 4,
    name: 'Thuyền Xanh Dương',
    shortName: 'Thuyền',
    color: 'blue',
    hex: '#2563EB',
    modelUrl: '/assets/items/canoe.glb',
  },
  {
    id: 'ring',
    key: 5,
    name: 'Vòng Nhẫn Vàng',
    shortName: 'Nhẫn',
    color: 'yellow',
    hex: '#F59E0B',
    modelUrl: '/assets/items/statue_ring.glb',
  },
  {
    id: 'cactus',
    key: 6,
    name: 'Xương Rồng Tím',
    shortName: 'Xương Rồng',
    color: 'purple',
    hex: '#9333EA',
    modelUrl: '/assets/items/cactus_tall.glb',
  },
] as const;

export const ITEMS_LV1: readonly ItemDef[] = ITEMS.slice(0, 5);
export const ITEMS_LV2: readonly ItemDef[] = ITEMS;

export const ITEM_IDS_LV1: readonly ItemId[] = ['bunny', 'mushroom', 'tent', 'canoe', 'ring'] as const;
export const ITEM_IDS_LV2: readonly ItemId[] = ['bunny', 'mushroom', 'tent', 'canoe', 'ring', 'cactus'] as const;
export const ITEM_IDS: readonly ItemId[] = ITEM_IDS_LV2;

export function getItemsForLevel(level: GameLevel): readonly ItemDef[] {
  return level === 2 ? ITEMS_LV2 : ITEMS_LV1;
}

export function getItemIdsForLevel(level: GameLevel): readonly ItemId[] {
  return level === 2 ? ITEM_IDS_LV2 : ITEM_IDS_LV1;
}

export const ITEM_BY_ID: Record<ItemId, ItemDef> = {
  bunny: ITEMS[0],
  mushroom: ITEMS[1],
  tent: ITEMS[2],
  canoe: ITEMS[3],
  ring: ITEMS[4],
  cactus: ITEMS[5],
};

export const ITEM_BY_KEY: Record<number, ItemDef> = {
  1: ITEMS[0],
  2: ITEMS[1],
  3: ITEMS[2],
  4: ITEMS[3],
  5: ITEMS[4],
  6: ITEMS[5],
};

export const COLOR_HEX: Record<ColorId, string> = {
  white: '#FFFFFF',
  red: '#DC2626',
  green: '#16A34A',
  blue: '#2563EB',
  yellow: '#F59E0B',
  purple: '#9333EA',
};

export const ITEM_TO_COLOR: Record<ItemId, ColorId> = {
  bunny: 'white',
  mushroom: 'red',
  tent: 'green',
  canoe: 'blue',
  ring: 'yellow',
  cactus: 'purple',
};

export const COLOR_TO_ITEM: Record<ColorId, ItemId> = {
  white: 'bunny',
  red: 'mushroom',
  green: 'tent',
  blue: 'canoe',
  yellow: 'ring',
  purple: 'cactus',
};

export const AVATAR_COLORS: readonly string[] = [
  '#EF4444',
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
] as const;

export const EMOTE_FILES: Record<EmoteId, string> = {
  happy: '/assets/emotes/emote_faceHappy.png',
  laugh: '/assets/emotes/emote_laugh.png',
  angry: '/assets/emotes/emote_faceAngry.png',
  sad: '/assets/emotes/emote_faceSad.png',
  exclamation: '/assets/emotes/emote_exclamation.png',
  question: '/assets/emotes/emote_question.png',
};

export interface CardItemPlacement {
  item: ItemId;
  color: ColorId;
}

export interface StaticCardDef {
  id: number;
  imageUrl: string;
  a: CardItemPlacement;
  b: CardItemPlacement;
  layoutVariant: 0 | 1 | 2 | 3 | 4;
  backdropVariant: 0 | 1 | 2 | 3;
  ruleType: RuleType;
  answer: ItemId;
}

export interface StaticCardLv2Def {
  id: number;
  imageUrl: string;
  a: CardItemPlacement;
  b: CardItemPlacement;
  c: CardItemPlacement;
  layoutVariant: 0 | 1 | 2 | 3 | 4;
  backdropVariant: 0 | 1 | 2 | 3;
  ruleType: RuleType;
  answer: ItemId;
}

export type AnyStaticCardDef = StaticCardDef | StaticCardLv2Def;

export interface LevelConfig {
  level: GameLevel;
  label: string;
  title: string;
  description: string;
  itemCount: 5 | 6;
  objectsPerCard: 2 | 3;
  poolSize: 50 | 60;
  totalRounds: 40 | 50;
}

export const TOTAL_MATCH_ROUNDS_LV1 = 40;
export const TOTAL_MATCH_ROUNDS_LV2 = 50;
export const TOTAL_MATCH_ROUNDS = TOTAL_MATCH_ROUNDS_LV1;

export const LEVEL_CONFIG: Record<GameLevel, LevelConfig> = {
  1: {
    level: 1,
    label: 'Level 1',
    title: 'Cơ Bản',
    description: '5 món, 2 hình/thẻ, 40 vòng',
    itemCount: 5,
    objectsPerCard: 2,
    poolSize: 50,
    totalRounds: 40,
  },
  2: {
    level: 2,
    label: 'Level 2',
    title: 'Siêu Tốc',
    description: '6 món, 3 hình/thẻ, 50 vòng',
    itemCount: 6,
    objectsPerCard: 3,
    poolSize: 60,
    totalRounds: 50,
  },
};

export function getTotalRoundsForLevel(level: GameLevel): number {
  return level === 2 ? TOTAL_MATCH_ROUNDS_LV2 : TOTAL_MATCH_ROUNDS_LV1;
}

export const COUNTDOWN_STEP_MS = 550;
export const ROUND_TIMEOUT_MS = 10_000;
export const RESOLVE_DELAY_MS = 1_250;

export interface PlayerPublicState {
  id: string;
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
  avgMs: number | null;
}

export type RoomPhase = 'lobby' | 'playing' | 'finished';
export type RoundStatus = 'idle' | 'countdown' | 'open' | 'resolving';

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: string;
  text: string;
  ts: number;
}

export interface RoundCountdownPayload {
  roundIndex: number;
  totalRounds: number;
  step: 3 | 2 | 1;
  durationMs: number;
  isFinalRound: boolean;
}

export interface RoundRevealPayload {
  roundIndex: number;
  totalRounds: number;
  cardId: number;
  timeoutMs: number;
  serverNow: number;
}

export interface RoundWrongPayload {
  playerId: string;
  pickedItem: ItemId;
  newScore: number;
  lockedPlayerIds: string[];
  players: PlayerPublicState[];
}

export interface RoundResolutionPayload {
  roundIndex: number;
  outcome: 'correct' | 'all_wrong' | 'timeout';
  winnerId: string | null;
  pickedItem: ItemId | null;
  reactionMs: number | null;
  answer: ItemId;
  ruleType: RuleType;
  explanation: string;
  players: PlayerPublicState[];
}

export interface MatchFinishedPayload {
  winnerId: string | null;
  isTie: boolean;
  players: PlayerPublicState[];
  reason?: 'completed' | 'opponent_left';
}

export interface EmoteEventPayload {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: string;
  emote: EmoteId;
  ts: number;
}

export interface RoomPublicState {
  roomId: string;
  level: GameLevel;
  phase: RoomPhase;
  players: PlayerPublicState[];
  totalRounds: number;
  roundIndex: number;
  roundStatus: RoundStatus;
  countdownStep: 3 | 2 | 1 | null;
  activeCardId: number | null;
  remainingMs: number | null;
  lockedPlayerIds: string[];
  lastResolution: RoundResolutionPayload | null;
  matchSummary: MatchFinishedPayload | null;
  chat: ChatMessage[];
}

export interface RoomAckResponse {
  ok: boolean;
  error?: string;
  roomId?: string;
  playerId?: string;
  state?: RoomPublicState;
}
