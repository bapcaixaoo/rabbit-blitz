import {
  COLOR_TO_ITEM,
  ITEM_IDS_LV1,
  ITEM_IDS_LV2,
  ITEM_TO_COLOR,
  TOTAL_MATCH_ROUNDS_LV1,
  TOTAL_MATCH_ROUNDS_LV2,
  type AnyStaticCardDef,
  type CardItemPlacement,
  type GameLevel,
  type ItemId,
  type RuleType,
  type StaticCardDef,
  type StaticCardLv2Def,
} from './types.js';

const ITEM_IDS_LV1_SET = new Set<ItemId>(ITEM_IDS_LV1);

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function card(
  id: number,
  a: CardItemPlacement,
  b: CardItemPlacement,
  layoutVariant: 0 | 1 | 2 | 3 | 4,
  backdropVariant: 0 | 1 | 2 | 3,
  ruleType: RuleType,
  answer: ItemId,
): StaticCardDef {
  return {
    id,
    imageUrl: `/assets/cards/card_${pad2(id)}.svg`,
    a,
    b,
    layoutVariant,
    backdropVariant,
    ruleType,
    answer,
  };
}

function cardLv2(
  id: number,
  a: CardItemPlacement,
  b: CardItemPlacement,
  c: CardItemPlacement,
  layoutVariant: 0 | 1 | 2 | 3 | 4,
  backdropVariant: 0 | 1 | 2 | 3,
  ruleType: RuleType,
  answer: ItemId,
): StaticCardLv2Def {
  return {
    id,
    imageUrl: `/assets/cards-lv2/card_${pad2(id)}.svg`,
    a,
    b,
    c,
    layoutVariant,
    backdropVariant,
    ruleType,
    answer,
  };
}

/**
 * Hardcoded fixed pool of 50 Rabbit Blitz Level 1 standard-rule cards.
 * - IDs 1..25: 25 Match cards (5 per answer item)
 * - IDs 26..50: 25 Exclusion cards (5 per answer item)
 */
export const CARD_POOL_LV1_50: readonly StaticCardDef[] = [
  // === MATCH CARDS (25 total: 5 per item) ===
  // bunny (1..5)
  card(1, { item: 'bunny', color: 'white' }, { item: 'mushroom', color: 'green' }, 0, 0, 'match', 'bunny'),
  card(2, { item: 'tent', color: 'blue' }, { item: 'bunny', color: 'white' }, 1, 1, 'match', 'bunny'),
  card(3, { item: 'bunny', color: 'white' }, { item: 'canoe', color: 'yellow' }, 2, 2, 'match', 'bunny'),
  card(4, { item: 'ring', color: 'red' }, { item: 'bunny', color: 'white' }, 3, 3, 'match', 'bunny'),
  card(5, { item: 'bunny', color: 'white' }, { item: 'mushroom', color: 'blue' }, 4, 0, 'match', 'bunny'),

  // mushroom (6..10)
  card(6, { item: 'mushroom', color: 'red' }, { item: 'tent', color: 'yellow' }, 0, 1, 'match', 'mushroom'),
  card(7, { item: 'canoe', color: 'white' }, { item: 'mushroom', color: 'red' }, 1, 2, 'match', 'mushroom'),
  card(8, { item: 'mushroom', color: 'red' }, { item: 'ring', color: 'green' }, 2, 3, 'match', 'mushroom'),
  card(9, { item: 'bunny', color: 'blue' }, { item: 'mushroom', color: 'red' }, 3, 0, 'match', 'mushroom'),
  card(10, { item: 'mushroom', color: 'red' }, { item: 'tent', color: 'white' }, 4, 1, 'match', 'mushroom'),

  // tent (11..15)
  card(11, { item: 'tent', color: 'green' }, { item: 'canoe', color: 'red' }, 0, 2, 'match', 'tent'),
  card(12, { item: 'ring', color: 'blue' }, { item: 'tent', color: 'green' }, 1, 3, 'match', 'tent'),
  card(13, { item: 'tent', color: 'green' }, { item: 'bunny', color: 'yellow' }, 2, 0, 'match', 'tent'),
  card(14, { item: 'mushroom', color: 'white' }, { item: 'tent', color: 'green' }, 3, 1, 'match', 'tent'),
  card(15, { item: 'tent', color: 'green' }, { item: 'canoe', color: 'yellow' }, 4, 2, 'match', 'tent'),

  // canoe (16..20)
  card(16, { item: 'canoe', color: 'blue' }, { item: 'ring', color: 'white' }, 0, 3, 'match', 'canoe'),
  card(17, { item: 'bunny', color: 'red' }, { item: 'canoe', color: 'blue' }, 1, 0, 'match', 'canoe'),
  card(18, { item: 'canoe', color: 'blue' }, { item: 'mushroom', color: 'yellow' }, 2, 1, 'match', 'canoe'),
  card(19, { item: 'tent', color: 'red' }, { item: 'canoe', color: 'blue' }, 3, 2, 'match', 'canoe'),
  card(20, { item: 'canoe', color: 'blue' }, { item: 'ring', color: 'green' }, 4, 3, 'match', 'canoe'),

  // ring (21..25)
  card(21, { item: 'ring', color: 'yellow' }, { item: 'bunny', color: 'green' }, 0, 0, 'match', 'ring'),
  card(22, { item: 'mushroom', color: 'blue' }, { item: 'ring', color: 'yellow' }, 1, 1, 'match', 'ring'),
  card(23, { item: 'ring', color: 'yellow' }, { item: 'tent', color: 'white' }, 2, 2, 'match', 'ring'),
  card(24, { item: 'canoe', color: 'green' }, { item: 'ring', color: 'yellow' }, 3, 3, 'match', 'ring'),
  card(25, { item: 'ring', color: 'yellow' }, { item: 'bunny', color: 'red' }, 4, 0, 'match', 'ring'),

  // === EXCLUSION CARDS (25 total: 5 per item) ===
  // bunny (26..30)
  card(26, { item: 'mushroom', color: 'blue' }, { item: 'tent', color: 'yellow' }, 0, 1, 'exclude', 'bunny'),
  card(27, { item: 'mushroom', color: 'yellow' }, { item: 'canoe', color: 'green' }, 1, 2, 'exclude', 'bunny'),
  card(28, { item: 'tent', color: 'red' }, { item: 'ring', color: 'blue' }, 2, 3, 'exclude', 'bunny'),
  card(29, { item: 'canoe', color: 'red' }, { item: 'ring', color: 'green' }, 3, 0, 'exclude', 'bunny'),
  card(30, { item: 'mushroom', color: 'green' }, { item: 'ring', color: 'blue' }, 4, 1, 'exclude', 'bunny'),

  // mushroom (31..35)
  card(31, { item: 'bunny', color: 'blue' }, { item: 'tent', color: 'yellow' }, 0, 2, 'exclude', 'mushroom'),
  card(32, { item: 'bunny', color: 'yellow' }, { item: 'canoe', color: 'green' }, 1, 3, 'exclude', 'mushroom'),
  card(33, { item: 'tent', color: 'white' }, { item: 'ring', color: 'blue' }, 2, 0, 'exclude', 'mushroom'),
  card(34, { item: 'canoe', color: 'white' }, { item: 'ring', color: 'green' }, 3, 1, 'exclude', 'mushroom'),
  card(35, { item: 'bunny', color: 'green' }, { item: 'ring', color: 'blue' }, 4, 2, 'exclude', 'mushroom'),

  // tent (36..40)
  card(36, { item: 'bunny', color: 'blue' }, { item: 'mushroom', color: 'yellow' }, 0, 3, 'exclude', 'tent'),
  card(37, { item: 'bunny', color: 'yellow' }, { item: 'canoe', color: 'red' }, 1, 0, 'exclude', 'tent'),
  card(38, { item: 'mushroom', color: 'white' }, { item: 'ring', color: 'blue' }, 2, 1, 'exclude', 'tent'),
  card(39, { item: 'canoe', color: 'white' }, { item: 'ring', color: 'red' }, 3, 2, 'exclude', 'tent'),
  card(40, { item: 'bunny', color: 'red' }, { item: 'ring', color: 'blue' }, 4, 3, 'exclude', 'tent'),

  // canoe (41..45)
  card(41, { item: 'bunny', color: 'green' }, { item: 'mushroom', color: 'yellow' }, 0, 0, 'exclude', 'canoe'),
  card(42, { item: 'bunny', color: 'yellow' }, { item: 'tent', color: 'red' }, 1, 1, 'exclude', 'canoe'),
  card(43, { item: 'mushroom', color: 'white' }, { item: 'ring', color: 'green' }, 2, 2, 'exclude', 'canoe'),
  card(44, { item: 'tent', color: 'white' }, { item: 'ring', color: 'red' }, 3, 3, 'exclude', 'canoe'),
  card(45, { item: 'bunny', color: 'red' }, { item: 'ring', color: 'green' }, 4, 0, 'exclude', 'canoe'),

  // ring (46..50)
  card(46, { item: 'bunny', color: 'green' }, { item: 'mushroom', color: 'blue' }, 0, 1, 'exclude', 'ring'),
  card(47, { item: 'bunny', color: 'blue' }, { item: 'tent', color: 'red' }, 1, 2, 'exclude', 'ring'),
  card(48, { item: 'mushroom', color: 'white' }, { item: 'canoe', color: 'green' }, 2, 3, 'exclude', 'ring'),
  card(49, { item: 'tent', color: 'white' }, { item: 'canoe', color: 'red' }, 3, 0, 'exclude', 'ring'),
  card(50, { item: 'bunny', color: 'red' }, { item: 'canoe', color: 'green' }, 4, 1, 'exclude', 'ring'),
] as const;

// Back-compat alias for Level 1 pool
export const CARD_POOL_50 = CARD_POOL_LV1_50;

/**
 * Hardcoded fixed pool of 60 Rabbit Blitz Level 2 standard-rule cards (6 items, 3 objects/card).
 * - IDs 1..30: 30 Match cards (5 per answer item)
 * - IDs 31..60: 30 Exclusion cards (5 per answer item, Set(a,b,c,colorA,colorB,colorC).size === 5)
 */
export const CARD_POOL_LV2_60: readonly StaticCardLv2Def[] = [
  // === MATCH CARDS (30 total: 5 per item) ===
  // bunny (1..5)
  cardLv2(1, { item: 'bunny', color: 'white' }, { item: 'mushroom', color: 'blue' }, { item: 'tent', color: 'yellow' }, 0, 0, 'match', 'bunny'),
  cardLv2(2, { item: 'tent', color: 'yellow' }, { item: 'bunny', color: 'white' }, { item: 'canoe', color: 'purple' }, 1, 1, 'match', 'bunny'),
  cardLv2(3, { item: 'canoe', color: 'purple' }, { item: 'ring', color: 'red' }, { item: 'bunny', color: 'white' }, 2, 2, 'match', 'bunny'),
  cardLv2(4, { item: 'bunny', color: 'white' }, { item: 'ring', color: 'red' }, { item: 'cactus', color: 'green' }, 3, 3, 'match', 'bunny'),
  cardLv2(5, { item: 'cactus', color: 'green' }, { item: 'bunny', color: 'white' }, { item: 'mushroom', color: 'blue' }, 4, 0, 'match', 'bunny'),

  // mushroom (6..10)
  cardLv2(6, { item: 'mushroom', color: 'red' }, { item: 'tent', color: 'yellow' }, { item: 'canoe', color: 'purple' }, 0, 1, 'match', 'mushroom'),
  cardLv2(7, { item: 'canoe', color: 'purple' }, { item: 'mushroom', color: 'red' }, { item: 'ring', color: 'white' }, 1, 2, 'match', 'mushroom'),
  cardLv2(8, { item: 'ring', color: 'white' }, { item: 'cactus', color: 'green' }, { item: 'mushroom', color: 'red' }, 2, 3, 'match', 'mushroom'),
  cardLv2(9, { item: 'mushroom', color: 'red' }, { item: 'cactus', color: 'green' }, { item: 'bunny', color: 'blue' }, 3, 0, 'match', 'mushroom'),
  cardLv2(10, { item: 'bunny', color: 'blue' }, { item: 'mushroom', color: 'red' }, { item: 'tent', color: 'yellow' }, 4, 1, 'match', 'mushroom'),

  // tent (11..15)
  cardLv2(11, { item: 'tent', color: 'green' }, { item: 'canoe', color: 'purple' }, { item: 'ring', color: 'white' }, 0, 2, 'match', 'tent'),
  cardLv2(12, { item: 'ring', color: 'white' }, { item: 'tent', color: 'green' }, { item: 'cactus', color: 'red' }, 1, 3, 'match', 'tent'),
  cardLv2(13, { item: 'cactus', color: 'red' }, { item: 'bunny', color: 'blue' }, { item: 'tent', color: 'green' }, 2, 0, 'match', 'tent'),
  cardLv2(14, { item: 'tent', color: 'green' }, { item: 'bunny', color: 'blue' }, { item: 'mushroom', color: 'yellow' }, 3, 1, 'match', 'tent'),
  cardLv2(15, { item: 'mushroom', color: 'yellow' }, { item: 'tent', color: 'green' }, { item: 'canoe', color: 'purple' }, 4, 2, 'match', 'tent'),

  // canoe (16..20)
  cardLv2(16, { item: 'canoe', color: 'blue' }, { item: 'ring', color: 'white' }, { item: 'cactus', color: 'red' }, 0, 3, 'match', 'canoe'),
  cardLv2(17, { item: 'cactus', color: 'red' }, { item: 'canoe', color: 'blue' }, { item: 'bunny', color: 'green' }, 1, 0, 'match', 'canoe'),
  cardLv2(18, { item: 'bunny', color: 'green' }, { item: 'mushroom', color: 'yellow' }, { item: 'canoe', color: 'blue' }, 2, 1, 'match', 'canoe'),
  cardLv2(19, { item: 'canoe', color: 'blue' }, { item: 'mushroom', color: 'yellow' }, { item: 'tent', color: 'purple' }, 3, 2, 'match', 'canoe'),
  cardLv2(20, { item: 'tent', color: 'purple' }, { item: 'canoe', color: 'blue' }, { item: 'ring', color: 'white' }, 4, 3, 'match', 'canoe'),

  // ring (21..25)
  cardLv2(21, { item: 'ring', color: 'yellow' }, { item: 'cactus', color: 'red' }, { item: 'bunny', color: 'green' }, 0, 0, 'match', 'ring'),
  cardLv2(22, { item: 'bunny', color: 'green' }, { item: 'ring', color: 'yellow' }, { item: 'mushroom', color: 'blue' }, 1, 1, 'match', 'ring'),
  cardLv2(23, { item: 'mushroom', color: 'blue' }, { item: 'tent', color: 'purple' }, { item: 'ring', color: 'yellow' }, 2, 2, 'match', 'ring'),
  cardLv2(24, { item: 'ring', color: 'yellow' }, { item: 'tent', color: 'purple' }, { item: 'canoe', color: 'white' }, 3, 3, 'match', 'ring'),
  cardLv2(25, { item: 'canoe', color: 'white' }, { item: 'ring', color: 'yellow' }, { item: 'cactus', color: 'red' }, 4, 0, 'match', 'ring'),

  // cactus (26..30)
  cardLv2(26, { item: 'cactus', color: 'purple' }, { item: 'bunny', color: 'green' }, { item: 'mushroom', color: 'blue' }, 0, 1, 'match', 'cactus'),
  cardLv2(27, { item: 'mushroom', color: 'blue' }, { item: 'cactus', color: 'purple' }, { item: 'tent', color: 'yellow' }, 1, 2, 'match', 'cactus'),
  cardLv2(28, { item: 'tent', color: 'yellow' }, { item: 'canoe', color: 'white' }, { item: 'cactus', color: 'purple' }, 2, 3, 'match', 'cactus'),
  cardLv2(29, { item: 'cactus', color: 'purple' }, { item: 'canoe', color: 'white' }, { item: 'ring', color: 'red' }, 3, 0, 'match', 'cactus'),
  cardLv2(30, { item: 'ring', color: 'red' }, { item: 'cactus', color: 'purple' }, { item: 'bunny', color: 'green' }, 4, 1, 'match', 'cactus'),

  // === EXCLUSION CARDS (30 total: 5 per item) ===
  // bunny (31..35)
  cardLv2(31, { item: 'mushroom', color: 'yellow' }, { item: 'tent', color: 'red' }, { item: 'canoe', color: 'purple' }, 0, 1, 'exclude', 'bunny'),
  cardLv2(32, { item: 'canoe', color: 'green' }, { item: 'ring', color: 'red' }, { item: 'tent', color: 'purple' }, 1, 2, 'exclude', 'bunny'),
  cardLv2(33, { item: 'cactus', color: 'green' }, { item: 'canoe', color: 'red' }, { item: 'ring', color: 'blue' }, 2, 3, 'exclude', 'bunny'),
  cardLv2(34, { item: 'ring', color: 'green' }, { item: 'cactus', color: 'yellow' }, { item: 'mushroom', color: 'blue' }, 3, 0, 'exclude', 'bunny'),
  cardLv2(35, { item: 'mushroom', color: 'purple' }, { item: 'tent', color: 'yellow' }, { item: 'cactus', color: 'blue' }, 4, 1, 'exclude', 'bunny'),

  // mushroom (36..40)
  cardLv2(36, { item: 'tent', color: 'purple' }, { item: 'canoe', color: 'green' }, { item: 'ring', color: 'white' }, 0, 2, 'exclude', 'mushroom'),
  cardLv2(37, { item: 'ring', color: 'blue' }, { item: 'cactus', color: 'green' }, { item: 'canoe', color: 'white' }, 1, 3, 'exclude', 'mushroom'),
  cardLv2(38, { item: 'bunny', color: 'blue' }, { item: 'ring', color: 'green' }, { item: 'cactus', color: 'yellow' }, 2, 0, 'exclude', 'mushroom'),
  cardLv2(39, { item: 'cactus', color: 'blue' }, { item: 'bunny', color: 'purple' }, { item: 'tent', color: 'yellow' }, 3, 1, 'exclude', 'mushroom'),
  cardLv2(40, { item: 'tent', color: 'white' }, { item: 'canoe', color: 'yellow' }, { item: 'bunny', color: 'purple' }, 4, 2, 'exclude', 'mushroom'),

  // tent (41..45)
  cardLv2(41, { item: 'canoe', color: 'white' }, { item: 'ring', color: 'blue' }, { item: 'cactus', color: 'red' }, 0, 3, 'exclude', 'tent'),
  cardLv2(42, { item: 'cactus', color: 'yellow' }, { item: 'bunny', color: 'blue' }, { item: 'ring', color: 'red' }, 1, 0, 'exclude', 'tent'),
  cardLv2(43, { item: 'mushroom', color: 'yellow' }, { item: 'cactus', color: 'blue' }, { item: 'bunny', color: 'purple' }, 2, 1, 'exclude', 'tent'),
  cardLv2(44, { item: 'bunny', color: 'yellow' }, { item: 'mushroom', color: 'purple' }, { item: 'canoe', color: 'white' }, 3, 2, 'exclude', 'tent'),
  cardLv2(45, { item: 'canoe', color: 'red' }, { item: 'ring', color: 'white' }, { item: 'mushroom', color: 'purple' }, 4, 3, 'exclude', 'tent'),

  // canoe (46..50)
  cardLv2(46, { item: 'ring', color: 'red' }, { item: 'cactus', color: 'yellow' }, { item: 'bunny', color: 'green' }, 0, 0, 'exclude', 'canoe'),
  cardLv2(47, { item: 'bunny', color: 'purple' }, { item: 'mushroom', color: 'yellow' }, { item: 'cactus', color: 'green' }, 1, 1, 'exclude', 'canoe'),
  cardLv2(48, { item: 'tent', color: 'purple' }, { item: 'bunny', color: 'yellow' }, { item: 'mushroom', color: 'white' }, 2, 2, 'exclude', 'canoe'),
  cardLv2(49, { item: 'mushroom', color: 'purple' }, { item: 'tent', color: 'white' }, { item: 'ring', color: 'green' }, 3, 3, 'exclude', 'canoe'),
  cardLv2(50, { item: 'ring', color: 'green' }, { item: 'cactus', color: 'red' }, { item: 'tent', color: 'white' }, 4, 0, 'exclude', 'canoe'),

  // ring (51..55)
  cardLv2(51, { item: 'cactus', color: 'green' }, { item: 'bunny', color: 'purple' }, { item: 'mushroom', color: 'blue' }, 0, 1, 'exclude', 'ring'),
  cardLv2(52, { item: 'mushroom', color: 'white' }, { item: 'tent', color: 'purple' }, { item: 'bunny', color: 'blue' }, 1, 2, 'exclude', 'ring'),
  cardLv2(53, { item: 'canoe', color: 'white' }, { item: 'mushroom', color: 'purple' }, { item: 'tent', color: 'red' }, 2, 3, 'exclude', 'ring'),
  cardLv2(54, { item: 'tent', color: 'white' }, { item: 'canoe', color: 'red' }, { item: 'cactus', color: 'green' }, 3, 0, 'exclude', 'ring'),
  cardLv2(55, { item: 'cactus', color: 'blue' }, { item: 'bunny', color: 'red' }, { item: 'canoe', color: 'green' }, 4, 1, 'exclude', 'ring'),

  // cactus (56..60)
  cardLv2(56, { item: 'bunny', color: 'blue' }, { item: 'mushroom', color: 'white' }, { item: 'tent', color: 'yellow' }, 0, 2, 'exclude', 'cactus'),
  cardLv2(57, { item: 'tent', color: 'red' }, { item: 'canoe', color: 'white' }, { item: 'mushroom', color: 'yellow' }, 1, 3, 'exclude', 'cactus'),
  cardLv2(58, { item: 'ring', color: 'red' }, { item: 'tent', color: 'white' }, { item: 'canoe', color: 'green' }, 2, 0, 'exclude', 'cactus'),
  cardLv2(59, { item: 'canoe', color: 'red' }, { item: 'ring', color: 'green' }, { item: 'bunny', color: 'blue' }, 3, 1, 'exclude', 'cactus'),
  cardLv2(60, { item: 'bunny', color: 'yellow' }, { item: 'mushroom', color: 'green' }, { item: 'ring', color: 'blue' }, 4, 2, 'exclude', 'cactus'),
] as const;

export function solveCard(
  a: CardItemPlacement,
  b: CardItemPlacement,
): { answer: ItemId; ruleType: RuleType } {
  if (!ITEM_IDS_LV1_SET.has(a.item) || !ITEM_IDS_LV1_SET.has(b.item)) {
    throw new Error(`Invalid Lv1 card item: (${a.item}, ${b.item})`);
  }
  const aColorItem = COLOR_TO_ITEM[a.color];
  const bColorItem = COLOR_TO_ITEM[b.color];
  if (!ITEM_IDS_LV1_SET.has(aColorItem) || !ITEM_IDS_LV1_SET.has(bColorItem)) {
    throw new Error(`Invalid Lv1 card color: (${a.color}, ${b.color})`);
  }
  if (a.item === b.item) {
    throw new Error(`Invalid card: duplicate item "${a.item}"`);
  }
  if (a.color === b.color) {
    throw new Error(`Invalid card: duplicate color "${a.color}"`);
  }

  const aNative = ITEM_TO_COLOR[a.item] === a.color;
  const bNative = ITEM_TO_COLOR[b.item] === b.color;

  if (aNative && bNative) {
    throw new Error(`Invalid card: both items match native colors (${a.item}/${a.color}, ${b.item}/${b.color})`);
  }

  if (aNative) {
    return { answer: a.item, ruleType: 'match' };
  }
  if (bNative) {
    return { answer: b.item, ruleType: 'match' };
  }

  const used = new Set<ItemId>([a.item, b.item, aColorItem, bColorItem]);

  if (used.size !== 4) {
    throw new Error(
      `Invalid exclusion card: expected 4 distinct values, got ${used.size} (${a.item}/${a.color}, ${b.item}/${b.color})`,
    );
  }

  const missing = ITEM_IDS_LV1.filter((id) => !used.has(id));
  if (missing.length !== 1) {
    throw new Error(`Invalid exclusion card: expected 1 missing item, got ${missing.length}`);
  }

  return { answer: missing[0], ruleType: 'exclude' };
}

export function solveCardLv2(
  a: CardItemPlacement,
  b: CardItemPlacement,
  c: CardItemPlacement,
): { answer: ItemId; ruleType: RuleType } {
  const items = [a, b, c];
  const itemSet = new Set<ItemId>([a.item, b.item, c.item]);
  if (itemSet.size !== 3) {
    throw new Error(`Invalid Lv2 card: items must be 3 distinct shapes (${a.item}, ${b.item}, ${c.item})`);
  }

  const colorSet = new Set([a.color, b.color, c.color]);
  if (colorSet.size !== 3) {
    throw new Error(`Invalid Lv2 card: colors must be 3 distinct colors (${a.color}, ${b.color}, ${c.color})`);
  }

  const matches = items.filter((p) => ITEM_TO_COLOR[p.item] === p.color);
  if (matches.length > 1) {
    throw new Error(
      `Invalid Lv2 card: multiple native matches (${matches.map((m) => `${m.item}/${m.color}`).join(', ')})`,
    );
  }
  if (matches.length === 1) {
    return { answer: matches[0].item, ruleType: 'match' };
  }

  const used = new Set<ItemId>([
    a.item,
    b.item,
    c.item,
    COLOR_TO_ITEM[a.color],
    COLOR_TO_ITEM[b.color],
    COLOR_TO_ITEM[c.color],
  ]);

  if (used.size !== 5) {
    throw new Error(
      `Invalid Lv2 exclusion card: expected 5 distinct values, got ${used.size} (${items
        .map((p) => `${p.item}/${p.color}`)
        .join(', ')})`,
    );
  }

  const missing = ITEM_IDS_LV2.filter((id) => !used.has(id));
  if (missing.length !== 1) {
    throw new Error(`Invalid Lv2 exclusion card: expected 1 missing item, got ${missing.length}`);
  }

  return { answer: missing[0], ruleType: 'exclude' };
}

export function assertCardPoolLv1_50(pool: readonly StaticCardDef[] = CARD_POOL_LV1_50): {
  total: number;
  matchCount: number;
  excludeCount: number;
  perItem: Record<ItemId, { match: number; exclude: number; total: number }>;
} {
  if (pool.length !== 50) {
    throw new Error(`CARD_POOL_LV1_50 must have exactly 50 cards, got ${pool.length}`);
  }

  const seenIds = new Set<number>();
  const seenPairs = new Set<string>();
  let matchCount = 0;
  let excludeCount = 0;

  const perItem: Record<ItemId, { match: number; exclude: number; total: number }> = {
    bunny: { match: 0, exclude: 0, total: 0 },
    mushroom: { match: 0, exclude: 0, total: 0 },
    tent: { match: 0, exclude: 0, total: 0 },
    canoe: { match: 0, exclude: 0, total: 0 },
    ring: { match: 0, exclude: 0, total: 0 },
    cactus: { match: 0, exclude: 0, total: 0 },
  };

  for (let i = 0; i < pool.length; i++) {
    const c = pool[i];
    const expectedId = i + 1;
    if (c.id !== expectedId) {
      throw new Error(`Lv1 card at index ${i} must have id ${expectedId}, got ${c.id}`);
    }
    if (seenIds.has(c.id)) {
      throw new Error(`Duplicate Lv1 card id ${c.id}`);
    }
    seenIds.add(c.id);

    const expectedUrl = `/assets/cards/card_${pad2(c.id)}.svg`;
    if (c.imageUrl !== expectedUrl) {
      throw new Error(`Lv1 card ${c.id} has imageUrl "${c.imageUrl}", expected "${expectedUrl}"`);
    }

    const p1 = `${c.a.item}:${c.a.color}`;
    const p2 = `${c.b.item}:${c.b.color}`;
    const canonical = p1 < p2 ? `${p1}|${p2}` : `${p2}|${p1}`;
    if (seenPairs.has(canonical)) {
      throw new Error(`Duplicate Lv1 card composition on card ${c.id}: ${canonical}`);
    }
    seenPairs.add(canonical);

    const solved = solveCard(c.a, c.b);
    if (solved.answer !== c.answer || solved.ruleType !== c.ruleType) {
      throw new Error(
        `Lv1 card ${c.id} mismatch: expected (${c.ruleType}, ${c.answer}) but solved (${solved.ruleType}, ${solved.answer})`,
      );
    }

    if (solved.ruleType === 'match') {
      matchCount++;
      perItem[solved.answer].match++;
    } else {
      excludeCount++;
      perItem[solved.answer].exclude++;
    }
    perItem[solved.answer].total++;
  }

  if (matchCount !== 25 || excludeCount !== 25) {
    throw new Error(`Lv1 expected 25 match + 25 exclude cards, got ${matchCount} match + ${excludeCount} exclude`);
  }

  for (const itemId of ITEM_IDS_LV1) {
    const s = perItem[itemId];
    if (s.match !== 5 || s.exclude !== 5 || s.total !== 10) {
      throw new Error(
        `Lv1 item "${itemId}" must have 5 match + 5 exclude = 10 total, got ${s.match} + ${s.exclude} = ${s.total}`,
      );
    }
  }

  return { total: pool.length, matchCount, excludeCount, perItem };
}

export const assertCardPool50 = assertCardPoolLv1_50;

export function assertCardPoolLv2_60(pool: readonly StaticCardLv2Def[] = CARD_POOL_LV2_60): {
  total: number;
  matchCount: number;
  excludeCount: number;
  perItem: Record<ItemId, { match: number; exclude: number; total: number }>;
} {
  if (pool.length !== 60) {
    throw new Error(`CARD_POOL_LV2_60 must have exactly 60 cards, got ${pool.length}`);
  }

  const seenIds = new Set<number>();
  const seenTriplets = new Set<string>();
  let matchCount = 0;
  let excludeCount = 0;

  const perItem: Record<ItemId, { match: number; exclude: number; total: number }> = {
    bunny: { match: 0, exclude: 0, total: 0 },
    mushroom: { match: 0, exclude: 0, total: 0 },
    tent: { match: 0, exclude: 0, total: 0 },
    canoe: { match: 0, exclude: 0, total: 0 },
    ring: { match: 0, exclude: 0, total: 0 },
    cactus: { match: 0, exclude: 0, total: 0 },
  };

  for (let i = 0; i < pool.length; i++) {
    const c = pool[i];
    const expectedId = i + 1;
    if (c.id !== expectedId) {
      throw new Error(`Lv2 card at index ${i} must have id ${expectedId}, got ${c.id}`);
    }
    if (seenIds.has(c.id)) {
      throw new Error(`Duplicate Lv2 card id ${c.id}`);
    }
    seenIds.add(c.id);

    const expectedUrl = `/assets/cards-lv2/card_${pad2(c.id)}.svg`;
    if (c.imageUrl !== expectedUrl) {
      throw new Error(`Lv2 card ${c.id} has imageUrl "${c.imageUrl}", expected "${expectedUrl}"`);
    }

    const parts = [
      `${c.a.item}:${c.a.color}`,
      `${c.b.item}:${c.b.color}`,
      `${c.c.item}:${c.c.color}`,
    ].sort();
    const canonical = parts.join('|');
    if (seenTriplets.has(canonical)) {
      throw new Error(`Duplicate Lv2 card composition on card ${c.id}: ${canonical}`);
    }
    seenTriplets.add(canonical);

    const solved = solveCardLv2(c.a, c.b, c.c);
    if (solved.answer !== c.answer || solved.ruleType !== c.ruleType) {
      throw new Error(
        `Lv2 card ${c.id} mismatch: expected (${c.ruleType}, ${c.answer}) but solved (${solved.ruleType}, ${solved.answer})`,
      );
    }

    if (solved.ruleType === 'match') {
      matchCount++;
      perItem[solved.answer].match++;
    } else {
      excludeCount++;
      perItem[solved.answer].exclude++;
    }
    perItem[solved.answer].total++;
  }

  if (matchCount !== 30 || excludeCount !== 30) {
    throw new Error(`Lv2 expected 30 match + 30 exclude cards, got ${matchCount} match + ${excludeCount} exclude`);
  }

  for (const itemId of ITEM_IDS_LV2) {
    const s = perItem[itemId];
    if (s.match !== 5 || s.exclude !== 5 || s.total !== 10) {
      throw new Error(
        `Lv2 item "${itemId}" must have 5 match + 5 exclude = 10 total, got ${s.match} + ${s.exclude} = ${s.total}`,
      );
    }
  }

  return { total: pool.length, matchCount, excludeCount, perItem };
}

const CARD_LV1_BY_ID_MAP = new Map<number, StaticCardDef>(CARD_POOL_LV1_50.map((c) => [c.id, c]));
const CARD_LV2_BY_ID_MAP = new Map<number, StaticCardLv2Def>(CARD_POOL_LV2_60.map((c) => [c.id, c]));

export function getCardImageUrl(level: GameLevel, cardId: number): string {
  return level === 2
    ? `/assets/cards-lv2/card_${pad2(cardId)}.svg`
    : `/assets/cards/card_${pad2(cardId)}.svg`;
}

export function getCardById(id: number, level: GameLevel = 1): AnyStaticCardDef {
  const found = level === 2 ? CARD_LV2_BY_ID_MAP.get(id) : CARD_LV1_BY_ID_MAP.get(id);
  if (!found) {
    throw new Error(`Unknown cardId ${id} for level ${level}`);
  }
  return found;
}

export function dealMatchDeck<T = StaticCardDef>(
  pool: readonly T[] = CARD_POOL_LV1_50 as unknown as readonly T[],
  count = 40,
): T[] {
  if (count < 1 || count > pool.length) {
    throw new Error(`dealMatchDeck count must be in 1..${pool.length}, got ${count}`);
  }
  const deck = [...pool];
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck.slice(0, count);
}

export function dealMatchDeckForLevel(level: GameLevel): AnyStaticCardDef[] {
  return level === 2
    ? dealMatchDeck(CARD_POOL_LV2_60, TOTAL_MATCH_ROUNDS_LV2)
    : dealMatchDeck(CARD_POOL_LV1_50, TOTAL_MATCH_ROUNDS_LV1);
}

export function getExplanationText(ruleType: RuleType): string {
  return ruleType === 'match'
    ? 'Đúng cả hình và màu gốc'
    : 'Loại trừ: chỉ món này không có hình và màu trên thẻ';
}
