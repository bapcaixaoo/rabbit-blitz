import {
  COLOR_TO_ITEM,
  ITEM_IDS,
  ITEM_TO_COLOR,
  type CardItemPlacement,
  type ItemId,
  type RuleType,
  type StaticCardDef,
} from './types.js';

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

/**
 * Hardcoded fixed pool of 50 Ghost Blitz standard-rule cards.
 * - IDs 1..25: 25 Match cards (5 per answer item)
 * - IDs 26..50: 25 Exclusion cards (5 per answer item)
 */
export const CARD_POOL_50: readonly StaticCardDef[] = [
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

export function solveCard(
  a: CardItemPlacement,
  b: CardItemPlacement,
): { answer: ItemId; ruleType: RuleType } {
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

  const used = new Set<ItemId>([
    a.item,
    b.item,
    COLOR_TO_ITEM[a.color],
    COLOR_TO_ITEM[b.color],
  ]);

  if (used.size !== 4) {
    throw new Error(
      `Invalid exclusion card: expected 4 distinct values, got ${used.size} (${a.item}/${a.color}, ${b.item}/${b.color})`,
    );
  }

  const missing = ITEM_IDS.filter((id) => !used.has(id));
  if (missing.length !== 1) {
    throw new Error(`Invalid exclusion card: expected 1 missing item, got ${missing.length}`);
  }

  return { answer: missing[0], ruleType: 'exclude' };
}

export function assertCardPool50(pool: readonly StaticCardDef[] = CARD_POOL_50): {
  total: number;
  matchCount: number;
  excludeCount: number;
  perItem: Record<ItemId, { match: number; exclude: number; total: number }>;
} {
  if (pool.length !== 50) {
    throw new Error(`CARD_POOL_50 must have exactly 50 cards, got ${pool.length}`);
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
  };

  for (let i = 0; i < pool.length; i++) {
    const c = pool[i];
    const expectedId = i + 1;
    if (c.id !== expectedId) {
      throw new Error(`Card at index ${i} must have id ${expectedId}, got ${c.id}`);
    }
    if (seenIds.has(c.id)) {
      throw new Error(`Duplicate card id ${c.id}`);
    }
    seenIds.add(c.id);

    const expectedUrl = `/assets/cards/card_${pad2(c.id)}.svg`;
    if (c.imageUrl !== expectedUrl) {
      throw new Error(`Card ${c.id} has imageUrl "${c.imageUrl}", expected "${expectedUrl}"`);
    }

    const p1 = `${c.a.item}:${c.a.color}`;
    const p2 = `${c.b.item}:${c.b.color}`;
    const canonical = p1 < p2 ? `${p1}|${p2}` : `${p2}|${p1}`;
    if (seenPairs.has(canonical)) {
      throw new Error(`Duplicate card composition on card ${c.id}: ${canonical}`);
    }
    seenPairs.add(canonical);

    const solved = solveCard(c.a, c.b);
    if (solved.answer !== c.answer || solved.ruleType !== c.ruleType) {
      throw new Error(
        `Card ${c.id} mismatch: expected (${c.ruleType}, ${c.answer}) but solved (${solved.ruleType}, ${solved.answer})`,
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
    throw new Error(`Expected 25 match + 25 exclude cards, got ${matchCount} match + ${excludeCount} exclude`);
  }

  for (const itemId of ITEM_IDS) {
    const s = perItem[itemId];
    if (s.match !== 5 || s.exclude !== 5 || s.total !== 10) {
      throw new Error(
        `Item "${itemId}" must have 5 match + 5 exclude = 10 total, got ${s.match} + ${s.exclude} = ${s.total}`,
      );
    }
  }

  return { total: pool.length, matchCount, excludeCount, perItem };
}

const CARD_BY_ID_MAP = new Map<number, StaticCardDef>(CARD_POOL_50.map((c) => [c.id, c]));

export function getCardById(id: number): StaticCardDef {
  const found = CARD_BY_ID_MAP.get(id);
  if (!found) {
    throw new Error(`Unknown cardId: ${id}`);
  }
  return found;
}

export function dealMatchDeck(
  pool: readonly StaticCardDef[] = CARD_POOL_50,
  count = 40,
): StaticCardDef[] {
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

export function getExplanationText(ruleType: RuleType): string {
  return ruleType === 'match'
    ? 'Đúng cả hình và màu gốc'
    : 'Loại trừ: chỉ món này không có hình và màu trên thẻ';
}
