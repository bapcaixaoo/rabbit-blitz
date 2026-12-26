import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CARD_POOL_LV1_50,
  CARD_POOL_LV2_60,
  ITEMS,
  ITEMS_LV1,
  ITEMS_LV2,
  assertCardPoolLv1_50,
  assertCardPoolLv2_60,
  dealMatchDeckForLevel,
} from '../shared/dist/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../client/public');
const CARDS_LV1_DIR = path.resolve(PUBLIC_DIR, 'assets/cards');
const CARDS_LV2_DIR = path.resolve(PUBLIC_DIR, 'assets/cards-lv2');

// Level 1 checks
const statsLv1 = assertCardPoolLv1_50(CARD_POOL_LV1_50);
console.log('CARD_POOL_LV1_50 assertion passed:', {
  total: statsLv1.total,
  matchCount: statsLv1.matchCount,
  excludeCount: statsLv1.excludeCount,
});

let lv1Bytes = 0;
for (let i = 1; i <= 50; i++) {
  const file = path.join(CARDS_LV1_DIR, `card_${String(i).padStart(2, '0')}.svg`);
  if (!fs.existsSync(file)) throw new Error(`Missing Lv1 static card SVG: ${file}`);
  const size = fs.statSync(file).size;
  if (size < 200) throw new Error(`Suspiciously small Lv1 SVG (${size} bytes): ${file}`);
  lv1Bytes += size;
}

const lv1Deck1 = dealMatchDeckForLevel(1);
const lv1Deck2 = dealMatchDeckForLevel(1);
if (lv1Deck1.length !== 40) throw new Error(`Expected 40 dealt Lv1 cards, got ${lv1Deck1.length}`);
if (new Set(lv1Deck1.map((c) => c.id)).size !== 40) throw new Error('Lv1 dealt deck has duplicates');

console.log(`Lv1 static SVGs: 50/50 OK (${(lv1Bytes / 1024).toFixed(1)} KB total)`);
console.log(`Lv1 dealMatchDeckForLevel(1): 40 unique cards, shuffle differs=${!lv1Deck1.every((c, i) => c.id === lv1Deck2[i].id)}`);
console.log('Lv1 per-item distribution:');
for (const it of ITEMS_LV1) {
  const s = statsLv1.perItem[it.id];
  console.log(`  [${it.key}] ${it.id.padEnd(8)} (${it.name}): ${s.match} match + ${s.exclude} exclude = ${s.total}`);
}

// Level 2 checks
const statsLv2 = assertCardPoolLv2_60(CARD_POOL_LV2_60);
console.log('\nCARD_POOL_LV2_60 assertion passed:', {
  total: statsLv2.total,
  matchCount: statsLv2.matchCount,
  excludeCount: statsLv2.excludeCount,
});

let lv2Bytes = 0;
for (let i = 1; i <= 60; i++) {
  const expectedUrl = `/assets/cards-lv2/card_${String(i).padStart(2, '0')}.svg`;
  if (CARD_POOL_LV2_60[i - 1].imageUrl !== expectedUrl) {
    throw new Error(`Lv2 card ${i} imageUrl mismatch: ${CARD_POOL_LV2_60[i - 1].imageUrl}`);
  }
  const file = path.join(CARDS_LV2_DIR, `card_${String(i).padStart(2, '0')}.svg`);
  if (!fs.existsSync(file)) throw new Error(`Missing Lv2 static card SVG: ${file}`);
  const size = fs.statSync(file).size;
  if (size < 200) throw new Error(`Suspiciously small Lv2 SVG (${size} bytes): ${file}`);
  lv2Bytes += size;
}

const lv2Deck1 = dealMatchDeckForLevel(2);
const lv2Deck2 = dealMatchDeckForLevel(2);
if (lv2Deck1.length !== 50) throw new Error(`Expected 50 dealt Lv2 cards, got ${lv2Deck1.length}`);
if (new Set(lv2Deck1.map((c) => c.id)).size !== 50) throw new Error('Lv2 dealt deck has duplicates');

console.log(`Lv2 static SVGs: 60/60 OK (${(lv2Bytes / 1024).toFixed(1)} KB total)`);
console.log(`Lv2 dealMatchDeckForLevel(2): 50 unique cards, shuffle differs=${!lv2Deck1.every((c, i) => c.id === lv2Deck2[i].id)}`);
console.log('Lv2 per-item distribution:');
for (const it of ITEMS_LV2) {
  const s = statsLv2.perItem[it.id];
  console.log(`  [${it.key}] ${it.id.padEnd(8)} (${it.name}): ${s.match} match + ${s.exclude} exclude = ${s.total}`);
}

// Verify all 6 GLB model files exist
console.log('\n3D GLB model check:');
let glbBytes = 0;
for (const it of ITEMS) {
  const file = path.join(PUBLIC_DIR, it.modelUrl.replace(/^\//, ''));
  if (!fs.existsSync(file)) throw new Error(`Missing GLB model: ${file}`);
  const size = fs.statSync(file).size;
  if (size < 500) throw new Error(`Suspiciously small GLB (${size} bytes): ${file}`);
  glbBytes += size;
  console.log(`  [${it.key}] ${it.modelUrl} -> ${(size / 1024).toFixed(1)} KB`);
}
console.log(`Total 6 GLB models: ${(glbBytes / 1024).toFixed(1)} KB`);
