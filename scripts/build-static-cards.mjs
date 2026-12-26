import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CARD_POOL_LV1_50,
  CARD_POOL_LV2_60,
  assertCardPoolLv1_50,
  assertCardPoolLv2_60,
} from '../shared/dist/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../client/public/assets/cards');
const OUT_DIR_LV2 = path.resolve(__dirname, '../client/public/assets/cards-lv2');

const PALETTES = {
  white: {
    base: '#FFFFFF',
    hi: '#FFFFFF',
    mid: '#E2E8F0',
    shade: '#CBD5E1',
    deep: '#94A3B8',
    detail: '#475569',
    dot: '#E2E8F0',
  },
  red: {
    base: '#DC2626',
    hi: '#F87171',
    mid: '#EF4444',
    shade: '#B91C1C',
    deep: '#7F1D1D',
    detail: '#991B1B',
    dot: '#FCA5A5',
  },
  green: {
    base: '#16A34A',
    hi: '#4ADE80',
    mid: '#22C55E',
    shade: '#15803D',
    deep: '#14532D',
    detail: '#166534',
    dot: '#86EFAC',
  },
  blue: {
    base: '#2563EB',
    hi: '#60A5FA',
    mid: '#3B82F6',
    shade: '#1D4ED8',
    deep: '#1E3A8A',
    detail: '#1E40AF',
    dot: '#93C5FD',
  },
  yellow: {
    base: '#F59E0B',
    hi: '#FCD34D',
    mid: '#FBBF24',
    shade: '#D97706',
    deep: '#92400E',
    detail: '#B45309',
    dot: '#FDE68A',
  },
  purple: {
    base: '#9333EA',
    hi: '#C084FC',
    mid: '#A855F7',
    shade: '#7E22CE',
    deep: '#581C87',
    detail: '#6B21A8',
    dot: '#D8B4FE',
  },
};

const OUTLINE = '#1E293B';

function renderBackdrop(variant, id) {
  const lightX = [180, 145, 215, 180][variant];
  const lightY = [165, 190, 175, 155][variant];
  const baseGrad = `
    <defs>
      <linearGradient id="bg_${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#CBD5E1"/>
        <stop offset="52%" stop-color="#94A3B8"/>
        <stop offset="100%" stop-color="#64748B"/>
      </linearGradient>
      <radialGradient id="gl_${id}" cx="${lightX}" cy="${lightY}" r="225" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#CBD5E1" stop-opacity="0.72"/>
        <stop offset="65%" stop-color="#94A3B8" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="#475569" stop-opacity="0.28"/>
      </radialGradient>
    </defs>
    <rect width="360" height="480" fill="url(#bg_${id})"/>
    <rect width="360" height="480" fill="url(#gl_${id})"/>
  `;

  if (variant === 0) {
    return (
      baseGrad +
      `<path d="M0 325 Q95 270 190 315 T360 295 L360 480 L0 480 Z" fill="#7D8FA3" opacity="0.58"/>` +
      `<path d="M0 385 Q120 345 240 380 T360 365 L360 480 L0 480 Z" fill="#5B6B7F" opacity="0.62"/>` +
      `<circle cx="72" cy="86" r="46" fill="#B8C4D4" opacity="0.32"/>` +
      `<circle cx="295" cy="112" r="34" fill="#B8C4D4" opacity="0.24"/>`
    );
  }
  if (variant === 1) {
    return (
      baseGrad +
      `<path d="M0 300 L110 265 L235 305 L360 260 L360 480 L0 480 Z" fill="#7B8C9F" opacity="0.5"/>` +
      `<rect x="0" y="370" width="360" height="110" fill="#59687B" opacity="0.56"/>` +
      `<path d="M0 370 L360 370" stroke="#475569" stroke-width="3" opacity="0.38"/>` +
      `<ellipse cx="180" cy="410" rx="195" ry="44" fill="#64748B" opacity="0.45"/>`
    );
  }
  if (variant === 2) {
    return (
      baseGrad +
      `<ellipse cx="75" cy="340" rx="145" ry="88" fill="#7C8D9F" opacity="0.55"/>` +
      `<ellipse cx="295" cy="355" rx="150" ry="92" fill="#6F8093" opacity="0.58"/>` +
      `<path d="M0 405 Q180 355 360 405 L360 480 L0 480 Z" fill="#556476" opacity="0.65"/>` +
      `<circle cx="180" cy="140" r="105" fill="#B8C4D4" opacity="0.18"/>`
    );
  }
  return (
    baseGrad +
    `<path d="M0 295 L360 295 L360 480 L0 480 Z" fill="#76879B" opacity="0.45"/>` +
    `<path d="M0 345 L360 345 L360 480 L0 480 Z" fill="#64748B" opacity="0.52"/>` +
    `<path d="M0 400 L360 400 L360 480 L0 480 Z" fill="#526173" opacity="0.62"/>` +
    `<path d="M40 0 L150 480 M320 0 L210 480" stroke="#CBD5E1" stroke-width="2" opacity="0.18"/>`
  );
}

function drawBunny(p) {
  return `
    <!-- shadow -->
    <ellipse cx="0" cy="70" rx="44" ry="13" fill="${OUTLINE}" opacity="0.24"/>
    <!-- ears back -->
    <rect x="-27" y="-82" width="19" height="46" rx="9" fill="${p.shade}" stroke="${OUTLINE}" stroke-width="5.2" stroke-linejoin="round"/>
    <rect x="8" y="-82" width="19" height="46" rx="9" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.2" stroke-linejoin="round"/>
    <!-- inner ears (same hue family) -->
    <rect x="-21" y="-73" width="7" height="25" rx="3.5" fill="${p.deep}" opacity="0.55"/>
    <rect x="14" y="-73" width="7" height="25" rx="3.5" fill="${p.shade}" opacity="0.7"/>
    <!-- body cube -->
    <rect x="-34" y="8" width="68" height="58" rx="16" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M-28 24 Q0 18 28 24 L28 52 Q28 63 16 63 L-16 63 Q-28 63 -28 52 Z" fill="${p.shade}" opacity="0.45"/>
    <!-- feet -->
    <rect x="-28" y="56" width="22" height="15" rx="7" fill="${p.mid}" stroke="${OUTLINE}" stroke-width="4.5"/>
    <rect x="6" y="56" width="22" height="15" rx="7" fill="${p.mid}" stroke="${OUTLINE}" stroke-width="4.5"/>
    <!-- head cube -->
    <rect x="-40" y="-44" width="80" height="62" rx="18" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- head highlight -->
    <rect x="-31" y="-37" width="44" height="14" rx="7" fill="${p.hi}" opacity="0.55"/>
    <!-- eyes -->
    <circle cx="-15" cy="-13" r="5.6" fill="${OUTLINE}"/>
    <circle cx="15" cy="-13" r="5.6" fill="${OUTLINE}"/>
    <!-- nose -->
    <ellipse cx="0" cy="-3" rx="6.5" ry="4.5" fill="${OUTLINE}" opacity="0.88"/>
    <path d="M-6 4 Q0 10 6 4" fill="none" stroke="${OUTLINE}" stroke-width="3.6" stroke-linecap="round"/>
    <!-- paws -->
    <rect x="-42" y="24" width="16" height="26" rx="8" fill="${p.shade}" stroke="${OUTLINE}" stroke-width="4.5"/>
    <rect x="26" y="24" width="16" height="26" rx="8" fill="${p.base}" stroke="${OUTLINE}" stroke-width="4.5"/>
  `;
}

function drawMushroom(p) {
  return `
    <!-- shadow -->
    <ellipse cx="0" cy="64" rx="52" ry="13" fill="${OUTLINE}" opacity="0.24"/>
    <!-- stem -->
    <path d="M-24 6 L24 6 L30 55 Q30 66 0 66 Q-30 66 -30 55 Z" fill="${p.mid}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M-12 10 L10 10 L12 60 Q0 62 -14 60 Z" fill="${p.hi}" opacity="0.32"/>
    <path d="M12 10 L21 10 L26 54 Q26 60 18 62 Z" fill="${p.shade}" opacity="0.5"/>
    <!-- cap -->
    <path d="M-68 12 Q-68 -64 0 -64 Q68 -64 68 12 Q68 24 0 24 Q-68 24 -68 12 Z" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.8" stroke-linejoin="round"/>
    <!-- underside rim -->
    <path d="M-60 13 Q0 28 60 13 Q0 6 -60 13 Z" fill="${p.deep}" opacity="0.72"/>
    <!-- cap shade right -->
    <path d="M14 -60 Q64 -48 64 10 Q42 18 22 18 Q44 -14 14 -60 Z" fill="${p.shade}" opacity="0.5"/>
    <!-- cap highlight left -->
    <path d="M-50 -2 Q-46 -40 -10 -48" fill="none" stroke="${p.hi}" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
    <!-- same-hue spots -->
    <ellipse cx="-26" cy="-24" rx="14" ry="10" transform="rotate(-18 -26 -24)" fill="${p.dot}" opacity="0.72"/>
    <ellipse cx="22" cy="-30" rx="11" ry="8" transform="rotate(20 22 -30)" fill="${p.dot}" opacity="0.65"/>
    <ellipse cx="4" cy="-4" rx="10" ry="7" fill="${p.dot}" opacity="0.58"/>
  `;
}

function drawTent(p) {
  return `
    <!-- shadow -->
    <ellipse cx="0" cy="60" rx="70" ry="14" fill="${OUTLINE}" opacity="0.25"/>
    <!-- rear side depth -->
    <path d="M0 -64 L66 48 L36 62 L0 54 Z" fill="${p.shade}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- front face -->
    <path d="M0 -64 L-66 48 L0 62 L44 50 Z" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- roof highlight -->
    <path d="M-4 -50 L-50 40 L-30 44 Z" fill="${p.hi}" opacity="0.34"/>
    <!-- ridge bar -->
    <line x1="0" y1="-64" x2="0" y2="62" stroke="${p.deep}" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
    <!-- door flap opening -->
    <path d="M-8 -8 L-30 56 L16 58 Z" fill="${p.deep}" stroke="${OUTLINE}" stroke-width="4.8" stroke-linejoin="round"/>
    <!-- door seam -->
    <line x1="-8" y1="-8" x2="-8" y2="57" stroke="${OUTLINE}" stroke-width="3.6" opacity="0.7"/>
    <!-- top cap pin -->
    <circle cx="0" cy="-64" r="6" fill="${p.hi}" stroke="${OUTLINE}" stroke-width="4"/>
  `;
}

function drawCanoe(p) {
  return `
    <!-- shadow -->
    <ellipse cx="0" cy="36" rx="76" ry="12" fill="${OUTLINE}" opacity="0.25"/>
    <!-- outer hull -->
    <path d="M-82 -14 Q-58 34 0 34 Q58 34 82 -14 L68 -24 Q0 -4 -68 -24 Z" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- lower hull shade -->
    <path d="M-66 8 Q0 32 66 8 Q48 28 0 28 Q-48 28 -66 8 Z" fill="${p.shade}" opacity="0.62"/>
    <!-- inner cavity -->
    <path d="M-68 -22 Q0 -34 68 -22 Q48 -4 0 -4 Q-48 -4 -68 -22 Z" fill="${p.deep}" stroke="${OUTLINE}" stroke-width="4.8" stroke-linejoin="round"/>
    <!-- thwarts / seat benches -->
    <rect x="-36" y="-23" width="12" height="15" rx="3" fill="${p.mid}" stroke="${OUTLINE}" stroke-width="3.5"/>
    <rect x="-6" y="-26" width="12" height="19" rx="3" fill="${p.mid}" stroke="${OUTLINE}" stroke-width="3.5"/>
    <rect x="24" y="-23" width="12" height="15" rx="3" fill="${p.mid}" stroke="${OUTLINE}" stroke-width="3.5"/>
    <!-- top gunwale rim highlight -->
    <path d="M-66 -17 Q0 -1 66 -17" fill="none" stroke="${p.hi}" stroke-width="6" stroke-linecap="round" opacity="0.58"/>
  `;
}

function drawRing(p) {
  // True transparent center hole using fill-rule="evenodd"
  const outerR = 64;
  const innerR = 32;
  const ringPath = `M 0 ${-outerR} A ${outerR} ${outerR} 0 1 0 0 ${outerR} A ${outerR} ${outerR} 0 1 0 0 ${-outerR} Z M 0 ${-innerR} A ${innerR} ${innerR} 0 1 1 0 ${innerR} A ${innerR} ${innerR} 0 1 1 0 ${-innerR} Z`;
  return `
    <!-- shadow -->
    <ellipse cx="0" cy="74" rx="52" ry="12" fill="${OUTLINE}" opacity="0.24"/>
    <!-- ring solid band with transparent hole -->
    <path d="${ringPath}" fill="${p.base}" fill-rule="evenodd" stroke="${OUTLINE}" stroke-width="5.6" stroke-linejoin="round"/>
    <!-- specular arc top-left -->
    <path d="M-38 -28 A 47 47 0 0 1 26 -38" fill="none" stroke="${p.hi}" stroke-width="9" stroke-linecap="round" opacity="0.62"/>
    <!-- shade arc bottom-right -->
    <path d="M38 28 A 47 47 0 0 1 -26 38" fill="none" stroke="${p.shade}" stroke-width="9" stroke-linecap="round" opacity="0.55"/>
    <!-- bevel inner highlight -->
    <circle cx="0" cy="0" r="${innerR + 2}" fill="none" stroke="${p.deep}" stroke-width="2.5" opacity="0.35"/>
  `;
}

function drawCactus(p) {
  return `
    <!-- shadow -->
    <ellipse cx="0" cy="68" rx="44" ry="12" fill="${OUTLINE}" opacity="0.24"/>
    <!-- left lower arm -->
    <path d="M-16 14 L-40 14 Q-54 14 -54 -2 L-54 -24 Q-54 -36 -43 -36 Q-32 -36 -32 -24 L-32 -6 L-16 -6 Z" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M-47 -25 L-47 -2" fill="none" stroke="${p.hi}" stroke-width="5" stroke-linecap="round" opacity="0.52"/>
    <path d="M-36 10 L-18 10" fill="none" stroke="${p.shade}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>
    <!-- right higher arm -->
    <path d="M16 -4 L40 -4 Q54 -4 54 -20 L54 -44 Q54 -56 43 -56 Q32 -56 32 -44 L32 -24 L16 -24 Z" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M39 -45 L39 -22" fill="none" stroke="${p.hi}" stroke-width="4.5" stroke-linecap="round" opacity="0.45"/>
    <path d="M49 -40 Q49 -12 36 -8 L18 -8" fill="none" stroke="${p.shade}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>
    <!-- main thick upright trunk -->
    <rect x="-18" y="-68" width="36" height="134" rx="18" fill="${p.base}" stroke="${OUTLINE}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- trunk shading & specular highlight -->
    <path d="M4 -63 Q15 -56 15 -42 L15 50 Q15 62 4 62 L2 62 L2 -63 Z" fill="${p.shade}" opacity="0.52"/>
    <rect x="-11" y="-56" width="8" height="106" rx="4" fill="${p.hi}" opacity="0.52"/>
    <!-- subtle vertical ribs -->
    <line x1="-5" y1="-54" x2="-5" y2="54" stroke="${p.deep}" stroke-width="2.4" stroke-linecap="round" opacity="0.42"/>
    <line x1="6" y1="-54" x2="6" y2="54" stroke="${p.deep}" stroke-width="2.4" stroke-linecap="round" opacity="0.42"/>
    <!-- crisp small spine ticks -->
    <path d="M-21 -38 L-26 -42 M-21 36 L-26 32 M21 -36 L26 -40 M21 26 L26 22 M-57 -18 L-61 -21 M57 -34 L61 -38" stroke="${OUTLINE}" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>
  `;
}

function drawItem(item, color) {
  const p = PALETTES[color];
  switch (item) {
    case 'bunny':
      return drawBunny(p);
    case 'mushroom':
      return drawMushroom(p);
    case 'tent':
      return drawTent(p);
    case 'canoe':
      return drawCanoe(p);
    case 'ring':
      return drawRing(p);
    case 'cactus':
      return drawCactus(p);
    default:
      throw new Error(`Unknown item: ${item}`);
  }
}

// 5 layout variants designed to fill 75-85% of 360x480 cleanly without overlap
const LAYOUTS = [
  // 0: diagonal hero pair
  [
    { x: 118, y: 158, scale: 1.12, rot: -6 },
    { x: 242, y: 328, scale: 1.12, rot: 7 },
  ],
  // 1: reverse diagonal
  [
    { x: 240, y: 152, scale: 1.10, rot: 6 },
    { x: 120, y: 332, scale: 1.14, rot: -6 },
  ],
  // 2: stacked vertical slight offset
  [
    { x: 170, y: 138, scale: 1.12, rot: -4 },
    { x: 194, y: 344, scale: 1.16, rot: 5 },
  ],
  // 3: foreground / background dynamic
  [
    { x: 126, y: 170, scale: 1.04, rot: -8 },
    { x: 224, y: 322, scale: 1.24, rot: 4 },
  ],
  // 4: centered tight balance
  [
    { x: 228, y: 162, scale: 1.16, rot: 8 },
    { x: 130, y: 334, scale: 1.08, rot: -7 },
  ],
];

function clampX(item, x, scale) {
  if (item === 'canoe') {
    const minX = 128 + (scale - 1) * 18;
    const maxX = 232 - (scale - 1) * 18;
    return Math.max(minX, Math.min(maxX, x));
  }
  return Math.max(106, Math.min(254, x));
}

// 5 layout variants for Level 2 (3 objects per card, 80-85% fill, zero key-feature occlusion)
const LAYOUTS_LV2 = [
  // 0: Tam giác xuôi (1 top center + 2 bottom left/right)
  [
    { x: 180, y: 112, scale: 0.96, rot: -3 },
    { x: 96, y: 352, scale: 0.92, rot: -5 },
    { x: 264, y: 352, scale: 0.92, rot: 5 },
  ],
  // 1: Tam giác ngược (2 top left/right + 1 bottom center hero)
  [
    { x: 96, y: 126, scale: 0.9, rot: -6 },
    { x: 264, y: 126, scale: 0.9, rot: 6 },
    { x: 180, y: 352, scale: 1.02, rot: 3 },
  ],
  // 2: Bậc thang chéo (Top-Left -> Mid-Right -> Bottom-Left)
  [
    { x: 110, y: 104, scale: 0.92, rot: -7 },
    { x: 252, y: 242, scale: 0.95, rot: 6 },
    { x: 110, y: 376, scale: 0.95, rot: -5 },
  ],
  // 3: Bậc thang chéo ngược (Top-Right -> Mid-Left -> Bottom-Right)
  [
    { x: 250, y: 104, scale: 0.92, rot: 7 },
    { x: 108, y: 242, scale: 0.95, rot: -6 },
    { x: 250, y: 376, scale: 0.95, rot: 5 },
  ],
  // 4: Vòng cung cận cảnh (1 center back + 2 foreground sides ±8 deg)
  [
    { x: 180, y: 158, scale: 0.88, rot: 0 },
    { x: 92, y: 334, scale: 0.98, rot: -8 },
    { x: 268, y: 334, scale: 0.98, rot: 8 },
  ],
];

function scaleForItemLv2(item, baseScale) {
  return item === 'canoe' ? baseScale * 0.86 : baseScale;
}

function clampXLv2(item, x, effScale) {
  const halfSpan = item === 'canoe' ? 86 * effScale : item === 'tent' ? 72 * effScale : 68 * effScale;
  const minX = 14 + halfSpan;
  const maxX = 346 - halfSpan;
  return Math.max(minX, Math.min(maxX, x));
}

function buildCardSvg(card) {
  const layout = LAYOUTS[card.layoutVariant];
  const pA = layout[0];
  const pB = layout[1];
  const ax = clampX(card.a.item, pA.x, pA.scale);
  const bx = clampX(card.b.item, pB.x, pB.scale);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" width="360" height="480" shape-rendering="geometricPrecision">
  ${renderBackdrop(card.backdropVariant, card.id)}
  <g transform="translate(${ax.toFixed(1)} ${pA.y}) rotate(${pA.rot}) scale(${pA.scale})">
    ${drawItem(card.a.item, card.a.color)}
  </g>
  <g transform="translate(${bx.toFixed(1)} ${pB.y}) rotate(${pB.rot}) scale(${pB.scale})">
    ${drawItem(card.b.item, card.b.color)}
  </g>
</svg>
`;
}

function buildCardSvgLv2(card) {
  const layout = LAYOUTS_LV2[card.layoutVariant];
  const entries = [
    { data: card.a, pos: layout[0] },
    { data: card.b, pos: layout[1] },
    { data: card.c, pos: layout[2] },
  ];

  const groups = entries
    .map(({ data, pos }) => {
      const effScale = scaleForItemLv2(data.item, pos.scale);
      const cx = clampXLv2(data.item, pos.x, effScale);
      return `  <g transform="translate(${cx.toFixed(1)} ${pos.y}) rotate(${pos.rot}) scale(${effScale.toFixed(3)})">
    ${drawItem(data.item, data.color)}
  </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" width="360" height="480" shape-rendering="geometricPrecision">
  ${renderBackdrop(card.backdropVariant, `lv2_${card.id}`)}
${groups}
</svg>
`;
}

function main() {
  const statsLv1 = assertCardPoolLv1_50(CARD_POOL_LV1_50);
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let lv1Bytes = 0;
  for (const card of CARD_POOL_LV1_50) {
    const fileName = `card_${String(card.id).padStart(2, '0')}.svg`;
    const filePath = path.join(OUT_DIR, fileName);
    const svg = buildCardSvg(card);
    fs.writeFileSync(filePath, svg, 'utf8');
    lv1Bytes += Buffer.byteLength(svg, 'utf8');
  }

  const statsLv2 = assertCardPoolLv2_60(CARD_POOL_LV2_60);
  fs.mkdirSync(OUT_DIR_LV2, { recursive: true });

  let lv2Bytes = 0;
  for (const card of CARD_POOL_LV2_60) {
    const fileName = `card_${String(card.id).padStart(2, '0')}.svg`;
    const filePath = path.join(OUT_DIR_LV2, fileName);
    const svg = buildCardSvgLv2(card);
    fs.writeFileSync(filePath, svg, 'utf8');
    lv2Bytes += Buffer.byteLength(svg, 'utf8');
  }

  console.log(
    `Level 1: Generated ${statsLv1.total} static SVG cards (${statsLv1.matchCount} match, ${statsLv1.excludeCount} exclude) -> ${(lv1Bytes / 1024).toFixed(1)} KB total`,
  );
  console.log(
    `Level 2: Generated ${statsLv2.total} static SVG cards (${statsLv2.matchCount} match, ${statsLv2.excludeCount} exclude) -> ${(lv2Bytes / 1024).toFixed(1)} KB total`,
  );
}

main();
