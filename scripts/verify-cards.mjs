import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARD_POOL_50, ITEMS, assertCardPool50, dealMatchDeck } from '../shared/dist/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CARDS_DIR = path.resolve(__dirname, '../client/public/assets/cards');

const stats = assertCardPool50(CARD_POOL_50);
console.log('CARD_POOL_50 assertion passed:', stats);

let totalBytes = 0;
for (let i = 1; i <= 50; i++) {
  const file = path.join(CARDS_DIR, `card_${String(i).padStart(2, '0')}.svg`);
  if (!fs.existsSync(file)) {
    throw new Error(`Missing static card SVG: ${file}`);
  }
  const size = fs.statSync(file).size;
  if (size < 200) {
    throw new Error(`Suspiciously small SVG (${size} bytes): ${file}`);
  }
  totalBytes += size;
}

const deck1 = dealMatchDeck(CARD_POOL_50, 40);
const deck2 = dealMatchDeck(CARD_POOL_50, 40);
if (deck1.length !== 40) throw new Error(`Expected 40 dealt cards, got ${deck1.length}`);
const ids1 = new Set(deck1.map((c) => c.id));
if (ids1.size !== 40) throw new Error(`Dealt deck contains duplicates: unique=${ids1.size}`);

const sameOrder = deck1.every((c, idx) => c.id === deck2[idx].id);
console.log(`Static SVG check: 50/50 files OK (${(totalBytes / 1024).toFixed(1)} KB total)`);
console.log(`dealMatchDeck check: 40 unique cards per match, shuffle differs=${!sameOrder}`);
console.log('Per-item distribution:');
for (const it of ITEMS) {
  const s = stats.perItem[it.id];
  console.log(`  [${it.key}] ${it.id.padEnd(8)} (${it.name}): ${s.match} match + ${s.exclude} exclude = ${s.total}`);
}
