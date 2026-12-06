#!/usr/bin/env node
/**
 * Draws the bride & groom caricatures as SVG, one per slot in config/assets.ts:
 *   node scripts/draw-caricatures.mjs            → src/assets/images/caricatures/<slot>.svg
 *   node scripts/draw-caricatures.mjs <outDir>   → somewhere else (e.g. to preview)
 *
 * Drawn from the couple's photographs: Monil's thick swept-up wavy hair,
 * stubble and wide grin; Steffi's long, straight, side-parted dark hair and
 * bright smile. Heads, outfits and backgrounds are small functions below, so
 * a colour or outfit change is a one-line edit; then run the script again.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'images', 'caricatures');
fs.mkdirSync(outDir, { recursive: true });

/* ─── Palette ─────────────────────────────────────────────────────────── */
const P = {
  mSkin: '#C68C63', mShade: '#A9714C', mDeep: '#7E4E33',
  sSkin: '#F1CBAA', sShade: '#DCA886', sDeep: '#B9805F',
  mHair: '#1A1311', mHairHi: '#3B2D28',
  sHair: '#2A1913', sHairHi: '#55372B',
  line: '#2E1A14', mouth: '#6A2026', tongue: '#C9585E', teeth: '#FFFDF6',
  lips: '#C2505D', blush: '#EE8C86',
  gold: '#C9A56C', goldDeep: '#A77B42', goldLite: '#EAD5A3',
  maroon: '#6B1F34', maroonDeep: '#4A1424', red: '#A51F2E', redDeep: '#7E1322',
  navy: '#1E2741', navyDeep: '#151B2F',
  ivory: '#FBF4E6', cream: '#F2E7D5', creamDeep: '#E3D1B4',
  blushPink: '#EDBFB3', blushDeep: '#D9A090',
  forest: '#263A32', emerald: '#1F6B55', emeraldDeep: '#164C3D',
  saffron: '#E58F2C', marigold: '#F2A93B', marigoldDeep: '#D9822B',
  pink: '#E0457B', teal: '#2C8C8C', mustard: '#E2B33B',
  white: '#FFFFFF',
};

const g = (t, body) => `<g transform="${t}">${body}</g>`;
const mirror = (body) => `<g transform="scale(-1 1)">${body}</g>`;

/* ─── Monil ───────────────────────────────────────────────────────────── */
// Local coordinates: face centre ≈ (0,0); chin ≈ y 70; hair top ≈ y -120.

const M_FACE = 'M-50,-30 C-52,20 -43,50 -21,66 Q0,77 21,66 C43,50 52,20 50,-30 C48,-68 -48,-68 -50,-30 Z';

function monilHair() {
  // Thick, wavy, voluminous on top, short at the sides.
  const shape =
    'M-52,-6 C-57,-24 -60,-46 -56,-62 C-59,-82 -48,-98 -30,-106 C-16,-118 4,-126 22,-120 ' +
    'C40,-116 56,-104 57,-88 C62,-74 60,-60 56,-50 C58,-34 56,-20 53,-6 ' +
    'C50,-20 47,-32 41,-42 C34,-38 26,-43 20,-52 C13,-42 1,-41 -6,-50 C-11,-39 -21,-36 -28,-44 ' +
    'C-35,-37 -42,-38 -45,-44 C-48,-32 -49,-20 -52,-6 Z';
  // Swept-up waves rather than tight curls.
  const waves = [
    'M-48,-50 C-47,-68 -40,-82 -28,-92', 'M-38,-54 C-34,-76 -20,-92 -2,-100', 'M-18,-54 C-12,-76 2,-92 22,-102',
    'M2,-56 C8,-74 22,-88 42,-94', 'M22,-56 C28,-70 40,-80 52,-82', 'M-28,-104 C-14,-112 2,-114 14,-110',
  ].map((d) => `<path d="${d}" fill="none" stroke="${P.mHairHi}" stroke-width="2.8" stroke-linecap="round"/>`).join('');
  // Loose wavy strands dropping onto the forehead (as in the photographs).
  const fringe = `<path d="M-8,-50 C-15,-42 -12,-33 -3,-33 C-9,-37 -9,-43 -3,-48 Z" fill="${P.mHair}"/>
    <path d="M19,-52 C14,-45 16,-39 22,-38 C19,-42 19,-46 23,-50 Z" fill="${P.mHair}"/>`;
  return `<path d="${shape}" fill="${P.mHair}"/>${waves}${fringe}`;
}

function monilFace({ eyes = 'smile', mouth = 'grin' } = {}) {
  const ears = [1, -1].map((s) => `<g transform="scale(${s} 1)">
      <ellipse cx="49" cy="4" rx="9.5" ry="15" fill="${P.mSkin}"/>
      <path d="M50,-5 Q56,4 50,13" fill="none" stroke="${P.mShade}" stroke-width="2.6" stroke-linecap="round"/>
    </g>`).join('');
  const neck = `<path d="M-21,40 L-23,104 L23,104 L21,40 Z" fill="${P.mShade}"/>
    <path d="M-21,60 Q0,82 21,60 L21,52 Q0,74 -21,52 Z" fill="${P.mDeep}" opacity=".35"/>`;
  const face = `<path d="${M_FACE}" fill="${P.mSkin}"/>`;
  // Short stubble beard along the jaw, and a light moustache.
  const beard = `<path d="M-50,-2 C-48,38 -36,58 -18,68 Q0,77 18,68 C36,58 48,38 50,-2 C47,14 41,24 31,27 C24,24 14,22 0,23 C-14,22 -24,24 -31,27 C-41,24 -47,14 -50,-2 Z" fill="#4A2C1E" opacity=".42"/>
    <path d="M-24,28 C-14,22 14,22 24,28 C14,26 -14,26 -24,28 Z" fill="#3A2218" opacity=".5"/>`;
  const nose = `<path d="M3,-10 C5,2 10,10 11,17" fill="none" stroke="${P.mShade}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-9,18 Q-5,24 0,22 Q5,24 11,18" fill="none" stroke="${P.mDeep}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-4,8 Q0,22 6,14" fill="${P.mShade}" opacity=".35"/>`;
  const brows = [1, -1].map((s) => `<path transform="scale(${s} 1)" d="M10,-24 Q24,-32 39,-21 L38,-16 Q24,-25 11,-18 Z" fill="${P.mHair}"/>`).join('');
  const eyeShape =
    eyes === 'closed'
      ? (s) => `<path transform="scale(${s} 1)" d="M13,-6 Q23,-15 33,-6" fill="none" stroke="${P.line}" stroke-width="3.6" stroke-linecap="round"/>`
      : (s) => `<g transform="scale(${s} 1)"><path d="M12,-5 Q23,-17 34,-5 Q23,-9 12,-5 Z" fill="${P.line}"/><circle cx="${s > 0 ? 25 : 21}" cy="-9.5" r="1.4" fill="#fff" transform="scale(1 1)"/></g>`;
  const eyesSvg = eyeShape(1) + eyeShape(-1);
  const creases = [1, -1].map((s) => `<path transform="scale(${s} 1)" d="M30,24 Q36,32 31,41" fill="none" stroke="${P.mShade}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
  const mouthSvg =
    mouth === 'grin'
      ? `<path d="M-27,32 Q0,39 27,32 Q23,58 0,60 Q-23,58 -27,32 Z" fill="${P.mouth}"/>
         <path d="M-24,34 Q0,40 24,34 L22,42 Q0,47 -22,42 Z" fill="${P.teeth}"/>
         <path d="M-13,54 Q0,46 13,54 Q0,60 -13,54 Z" fill="${P.tongue}"/>`
      : `<path d="M-20,36 Q0,50 20,36" fill="none" stroke="${P.line}" stroke-width="3" stroke-linecap="round"/>`;
  return neck + ears + face + beard + nose + brows + eyesSvg + creases + mouthSvg;
}

/** Safa (turban). `fill` may be a pattern url. */
let safaCount = 0;
function safa({ fill, fold = '#000', kalgi = false, tail = null }) {
  const id = `safa-clip-${++safaCount}`;
  const sideburns = [1, -1].map((s) => `<path transform="scale(${s} 1)" d="M44,-34 L53,-30 L52,-4 Q48,-14 46,-20 Z" fill="${P.mHair}"/>`).join('');
  const tailSvg = tail
    ? `<path d="M52,-52 C74,-42 80,-10 76,34 L62,34 C64,2 60,-24 48,-38 Z" fill="${tail}"/>
       <path d="M52,-52 C74,-42 80,-10 76,34 L62,34 C64,2 60,-24 48,-38 Z" fill="${fold}" opacity=".15"/>`
    : '';
  // A full Rajasthani safa: wider than the head, slightly peaked, wrapped in diagonal layers.
  const domeD = 'M-62,-28 C-74,-58 -70,-98 -34,-114 C-4,-128 40,-126 60,-104 C74,-88 72,-52 62,-28 C36,-48 -36,-48 -62,-28 Z';
  const dome = `<clipPath id="${id}"><path d="${domeD}"/></clipPath><path d="${domeD}" fill="${fill}"/>`;
  const wraps = [
    'M-70,-34 C-30,-58 24,-70 76,-52',
    'M-70,-58 C-30,-84 24,-94 76,-80',
    'M-60,-86 C-24,-110 20,-118 70,-106',
  ];
  const folds = `<g clip-path="url(#${id})">` + wraps.map((d) =>
    `<path d="${d}" fill="none" stroke="${fold}" stroke-width="7" opacity=".22"/>` +
    `<path d="${d}" transform="translate(0 6)" fill="none" stroke="#fff" stroke-width="2.5" opacity=".22"/>`).join('') +
    `<path d="M-74,-40 C-60,-70 -50,-96 -30,-116" fill="none" stroke="${fold}" stroke-width="8" opacity=".14"/></g>`;
  const band = `<path d="M-62,-28 C-36,-48 36,-48 62,-28 L60,-38 C36,-58 -36,-58 -60,-38 Z" fill="${fold}" opacity=".2"/>`;
  const kalgiSvg = kalgi
    ? `<path d="M20,-86 C24,-110 34,-128 50,-138 C44,-122 40,-104 28,-84 Z" fill="${P.ivory}" stroke="${P.goldDeep}" stroke-width="1.5"/>
       <path d="M22,-88 C30,-108 38,-122 48,-134" fill="none" stroke="${P.goldDeep}" stroke-width="1.2"/>
       <circle cx="18" cy="-80" r="9" fill="${P.gold}" stroke="${P.goldDeep}" stroke-width="1.5"/>
       <circle cx="18" cy="-80" r="4" fill="${P.red}"/>
       ${[-8, 0, 8].map((dx) => `<circle cx="${18 + dx}" cy="${-66 + Math.abs(dx) * -0.4}" r="2.4" fill="${P.ivory}" stroke="${P.goldDeep}" stroke-width=".8"/>`).join('')}`
    : '';
  return sideburns + tailSvg + dome + band + folds + kalgiSvg;
}

function monilHead(opts = {}) {
  const { headwear = null } = opts;
  return monilFace(opts) + (headwear ? safa(headwear) : monilHair());
}

/* ─── Steffi ──────────────────────────────────────────────────────────── */

const S_FACE = 'M-42,-25 C-44,22 -31,53 0,62 C31,53 44,22 42,-25 C40,-62 -40,-62 -42,-25 Z';

/** Long straight hair behind the shoulders. Draw before the body. */
function steffiBackHair(length = 170) {
  return `<path d="M-50,-36 C-64,-6 -66,60 -70,${length} L70,${length} C66,60 64,-6 50,-36 C42,-80 -42,-80 -50,-36 Z" fill="${P.sHair}"/>`;
}

function steffiFace({ bindi = false, tikka = false, earrings = 'drop' } = {}) {
  const neck = `<path d="M-15,40 L-17,104 L17,104 L15,40 Z" fill="${P.sShade}"/>
    <path d="M-15,56 Q0,74 15,56 L15,50 Q0,68 -15,50 Z" fill="${P.sDeep}" opacity=".3"/>`;
  const face = `<path d="${S_FACE}" fill="${P.sSkin}"/>`;
  const blush = [1, -1].map((s) => `<ellipse cx="${26 * s}" cy="17" rx="9" ry="5.5" fill="${P.blush}" opacity=".35"/>`).join('');
  const brows = [1, -1].map((s) => `<path transform="scale(${s} 1)" d="M9,-24 Q20,-31 32,-23" fill="none" stroke="${P.sHair}" stroke-width="3.4" stroke-linecap="round"/>`).join('');
  const eyes = [1, -1].map((s) => `<g transform="scale(${s} 1)">
      <path d="M10,-6 Q20,-17 30,-6 Q20,-10 10,-6 Z" fill="${P.line}"/>
      <path d="M29,-8 L35,-12" stroke="${P.line}" stroke-width="2" stroke-linecap="round"/>
      <path d="M27,-11 L32,-16" stroke="${P.line}" stroke-width="1.8" stroke-linecap="round"/>
    </g>`).join('') + `<circle cx="22" cy="-10" r="1.3" fill="#fff"/><circle cx="-18" cy="-10" r="1.3" fill="#fff"/>`;
  const nose = `<path d="M2,4 Q6,13 1,16" fill="none" stroke="${P.sDeep}" stroke-width="2.2" stroke-linecap="round"/>`;
  const mouth = `<path d="M-20,27 Q0,32 20,27 Q16,47 0,48 Q-16,47 -20,27 Z" fill="${P.mouth}" stroke="${P.lips}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M-17,29 Q0,34 17,29 L15,35 Q0,39 -15,35 Z" fill="${P.teeth}"/>
    <path d="M-9,43 Q0,38 9,43 Q0,47 -9,43 Z" fill="${P.tongue}"/>`;
  const earringSvg =
    earrings === 'jhumka'
      ? [1, -1].map((s) => `<g transform="scale(${s} 1)"><circle cx="41" cy="16" r="2.5" fill="${P.gold}"/><path d="M36,26 Q41,16 46,26 Z" fill="${P.gold}" stroke="${P.goldDeep}" stroke-width=".8"/>${[37, 41, 45].map((x) => `<circle cx="${x}" cy="28" r="1.3" fill="${P.ivory}"/>`).join('')}</g>`).join('')
      : [1, -1].map((s) => `<g transform="scale(${s} 1)"><circle cx="41" cy="15" r="2.4" fill="${P.gold}"/><path d="M41,17 L41,22" stroke="${P.gold}" stroke-width="1.4"/><circle cx="41" cy="24" r="2.6" fill="${P.gold}"/></g>`).join('');
  const bindiSvg = bindi ? `<circle cx="0" cy="-31" r="2.8" fill="${P.red}"/>` : '';
  const tikkaSvg = tikka
    ? `<path d="M-8,-58 Q-6,-48 -3,-42" fill="none" stroke="${P.gold}" stroke-width="1.6"/>
       <path d="M-3,-43 l5,6 l-5,6 l-5,-6 Z" fill="${P.gold}" stroke="${P.goldDeep}" stroke-width=".8"/>
       <circle cx="-3" cy="-37" r="2" fill="${P.red}"/>
       <circle cx="-3" cy="-29" r="1.6" fill="${P.ivory}"/>`
    : '';
  return neck + face + blush + brows + eyes + nose + mouth + bindiSvg + earringSvg + tikkaSvg;
}

/** Side-parted front hair, falling straight past the shoulders. */
function steffiFrontHair(length = 124) {
  const d =
    'M-46,-30 C-50,-80 50,-82 48,-30 ' +
    `C50,0 52,60 56,${length} L42,${length + 2} C38,70 40,20 40,-14 ` +
    'C30,-32 6,-38 -10,-55 C-22,-42 -36,-34 -40,-14 ' +
    `C-40,20 -38,70 -42,${length + 2} L-56,${length} C-52,60 -50,0 -46,-30 Z`;
  const shine = `<path d="M-26,-62 Q6,-74 32,-58" fill="none" stroke="${P.sHairHi}" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <path d="M46,0 C47,40 49,80 50,110" fill="none" stroke="${P.sHairHi}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
    <path d="M-46,0 C-47,40 -49,80 -50,110" fill="none" stroke="${P.sHairHi}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
  return `<path d="${d}" fill="${P.sHair}"/>${shine}`;
}

/** A dupatta drawn over the head (bride / Mayra odhni). `fill` may be a pattern. */
function headDupatta({ fill, border = P.gold, length = 170 }) {
  const outer = `M-70,${length} C-74,60 -70,-40 -40,-78 C-18,-100 18,-100 40,-78 C70,-40 74,60 70,${length} Z`;
  const inner = `M-50,${length} C-52,60 -54,-20 -38,-56 C-24,-80 24,-80 38,-56 C54,-20 52,60 50,${length} Z`;
  return `<path d="${outer} ${inner}" fill="${fill}" fill-rule="evenodd"/>
    <path d="${inner}" fill="none" stroke="${border}" stroke-width="4"/>
    <path d="${inner}" fill="none" stroke="${P.ivory}" stroke-width="1.2" stroke-dasharray="1 5" stroke-linecap="round"/>`;
}

/* ─── Bodies (local coords match the heads; neck base ≈ y 96) ─────────── */

function hand(x, y, skin, r = 9, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${r}" ry="${r * 1.08}" fill="${skin}"/><ellipse cx="${-r * 0.8}" cy="${-r * 0.2}" rx="${r * 0.38}" ry="${r * 0.6}" fill="${skin}" transform="rotate(-25 ${-r * 0.8} ${-r * 0.2})"/></g>`;
}

/** Mandarin-collar kurta / sherwani torso. */
function maleTorso({ fill, trim = P.gold, buttons = P.gold, motifs = null, width = 84, collar = null, sash = null, deep }) {
  const w = width;
  const body = `<path d="M${-w},240 C${-w - 2},150 ${-w + 12},112 -24,98 L24,98 C${w - 12},112 ${w + 2},150 ${w},240 Z" fill="${fill}"/>`;
  const shade = `<path d="M${-w},240 C${-w - 2},160 ${-w + 8},126 ${-w + 30},110 C${-w + 22},140 ${-w + 18},190 ${-w + 22},240 Z" fill="${deep ?? '#000'}" opacity=".18"/>`;
  const collarSvg = `<path d="M-23,90 L-25,104 Q0,113 25,104 L23,90 Q0,99 -23,90 Z" fill="${collar ?? fill}" stroke="${trim}" stroke-width="2"/>`;
  const placket = `<path d="M0,110 L0,240" stroke="${trim}" stroke-width="2.2" opacity=".9"/>` +
    [124, 144, 164, 184].map((y) => `<circle cx="0" cy="${y}" r="3.4" fill="${buttons}" stroke="${P.goldDeep}" stroke-width=".8"/>`).join('');
  let motifSvg = '';
  if (motifs) {
    const pts = [[-58, 130], [-34, 120], [34, 120], [58, 130], [-62, 162], [-38, 150], [38, 150], [62, 162], [-50, 190], [-24, 178], [24, 178], [50, 190], [-30, 210], [30, 210]];
    motifSvg = pts.map(([x, y]) => `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" transform="rotate(45 ${x} ${y})" fill="${motifs}" opacity=".9"/>`).join('');
  }
  const sashSvg = sash ? sash : '';
  return body + shade + motifSvg + placket + collarSvg + sashSvg;
}

/** Female torso: fitted blouse / kurta with a V neckline. */
function femaleTorso({ fill, trim = P.gold, deep, neckline = P.sSkin, width = 66 }) {
  const w = width;
  const body = `<path d="M${-w},240 C${-w - 2},150 ${-w + 10},114 -20,100 L20,100 C${w - 10},114 ${w + 2},150 ${w},240 Z" fill="${fill}"/>`;
  const shade = `<path d="M${w},240 C${w + 2},160 ${w - 8},128 ${w - 26},112 C${w - 18},142 ${w - 16},190 ${w - 18},240 Z" fill="${deep ?? '#000'}" opacity=".16"/>`;
  const v = `<path d="M-21,98 L0,132 L21,98 Z" fill="${neckline}"/><path d="M-22,99 L0,134 L22,99" fill="none" stroke="${trim}" stroke-width="3" stroke-linejoin="round"/>`;
  return body + shade + v;
}

function necklace(y = 104, big = false) {
  if (!big) return `<path d="M-14,${y} Q0,${y + 14} 14,${y}" fill="none" stroke="${P.gold}" stroke-width="2.2"/><circle cx="0" cy="${y + 9}" r="2.6" fill="${P.gold}"/>`;
  return `<path d="M-16,${y - 2} Q0,${y + 22} 16,${y - 2}" fill="none" stroke="${P.gold}" stroke-width="5"/>
    <path d="M-16,${y - 2} Q0,${y + 22} 16,${y - 2}" fill="none" stroke="${P.goldDeep}" stroke-width="1" stroke-dasharray="2 3"/>
    <path d="M-6,${y + 13} L0,${y + 24} L6,${y + 13} Z" fill="${P.gold}" stroke="${P.goldDeep}" stroke-width=".8"/>
    <circle cx="0" cy="${y + 16}" r="2.4" fill="${P.red}"/>`;
}

/** Garland of flowers around the neck (varmala). */
function garland({ y = 100, depth = 80, width = 30, colors = [P.red, P.marigold] }) {
  const n = 15;
  let beads = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = -width + 2 * width * t;
    const yy = y + depth * (1 - Math.pow(2 * t - 1, 2)) - 8 * Math.abs(2 * t - 1);
    const c = colors[i % colors.length];
    beads += `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="6.2" fill="${c}"/><circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="2.2" fill="${P.goldLite}" opacity=".85"/>`;
  }
  return beads;
}

/* ─── Background helpers ──────────────────────────────────────────────── */

const frame = (id, inner, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<defs><clipPath id="${id}-c"><circle cx="200" cy="200" r="200"/></clipPath>${defs}</defs>
<g clip-path="url(#${id}-c)">${inner}</g>
</svg>
`;

function radial(id, a, b) {
  return `<radialGradient id="${id}" cx="50%" cy="42%" r="65%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
}

function arch(color, opacity = 1) {
  // A scalloped Mughal arch behind the couple, like the palace in the photographs.
  return `<path d="M60,420 L60,170 C60,120 100,92 130,80 C150,72 170,56 200,30 C230,56 250,72 270,80 C300,92 340,120 340,170 L340,420 Z" fill="${color}" opacity="${opacity}"/>`;
}

function bunting(y, colors, sag = 26, count = 9) {
  let s = `<path d="M-10,${y} Q200,${y + sag * 2} 410,${y}" fill="none" stroke="${P.goldDeep}" stroke-width="1.6"/>`;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = -10 + 420 * t;
    const yy = y + sag * 2 * 2 * t * (1 - t);
    s += `<path d="M${x - 11},${yy} L${x + 11},${yy} L${x},${yy + 22} Z" fill="${colors[i % colors.length]}"/>`;
  }
  return s;
}

function marigoldString(y, sag = 30, count = 13) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = 0 + 400 * t;
    const yy = y + sag * 4 * t * (1 - t);
    s += `<circle cx="${x}" cy="${yy}" r="9" fill="${i % 2 ? P.marigold : P.saffron}"/><circle cx="${x}" cy="${yy}" r="3" fill="${P.marigoldDeep}"/>`;
  }
  for (const x of [40, 120, 200, 280, 360]) {
    const t = x / 400;
    const yy = y + sag * 4 * t * (1 - t);
    for (let k = 1; k <= 3; k++) s += `<circle cx="${x}" cy="${yy + k * 15}" r="${7 - k}" fill="${k % 2 ? P.saffron : P.marigold}"/>`;
    s += `<path d="M${x - 5},${yy + 56} Q${x},${yy + 66} ${x + 5},${yy + 56}" fill="${P.emerald}"/>`;
  }
  return s;
}

function sparkle(x, y, r, color) {
  return `<path d="M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z" fill="${color}"/>`;
}

function heart(x, y, s, color) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M0,6 C-2,2 -10,0 -10,-5 C-10,-10 -3,-12 0,-6 C3,-12 10,-10 10,-5 C10,0 2,2 0,6 Z" fill="${color}"/>`;
}

/* ─── Scenes ──────────────────────────────────────────────────────────── */

const scenes = {};

/** Couple section: as in the photo under the marble arches. */
scenes.couple = () => {
  const defs = radial('cpl-bg', '#FFF8EC', '#EFDDBF');
  const bg = `<rect width="400" height="400" fill="url(#cpl-bg)"/>${arch('#E6D2AE', 0.55)}${arch('#FFF8EC', 0.0)}`;
  const monil = g('translate(150 178) rotate(-5)',
    maleTorso({ fill: P.navy, deep: P.navyDeep, motifs: P.goldLite, trim: P.navyDeep, buttons: P.ivory }) + monilHead());
  const steffi = g('translate(262 204) rotate(6) scale(.9)',
    steffiBackHair(250) + femaleTorso({ fill: P.blushPink, deep: P.blushDeep, trim: P.gold }) +
    `<path d="M-66,150 C-30,128 20,150 66,118 L66,160 C24,190 -30,170 -66,192 Z" fill="${P.blushDeep}" opacity=".55"/>` +
    necklace(102) + steffiFace() + steffiFrontHair(150));
  return frame('cpl', bg + monil + steffi + heart(206, 70, 1.3, P.red) + sparkle(250, 92, 7, P.gold) + sparkle(160, 52, 5, P.gold), defs);
};

/** Carnival: cotton candy, balloons and bunting. */
scenes.carnival = () => {
  const defs = radial('car-bg', '#FFF4E3', '#F8D9B6');
  const bg = `<rect width="400" height="400" fill="url(#car-bg)"/>` +
    [[60, 260, P.pink], [340, 250, P.teal], [96, 330, P.mustard], [318, 330, P.pink], [44, 190, P.mustard], [356, 180, P.teal], [200, 360, P.teal]]
      .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" opacity=".7"/>`).join('') +
    bunting(18, [P.pink, P.mustard, P.teal, P.marigold], 22, 9);
  // Balloons behind Steffi.
  const balloons = [[322, 96, P.pink], [352, 132, P.teal], [300, 140, P.mustard]].map(([x, y, c]) =>
    `<path d="M${x},${y + 30} C${x - 6},${y + 80} ${x + 10},${y + 120} 290,250" fill="none" stroke="${P.goldDeep}" stroke-width="1.3"/>
     <ellipse cx="${x}" cy="${y}" rx="22" ry="27" fill="${c}"/><path d="M${x - 4},${y + 27} L${x + 4},${y + 27} L${x},${y + 33} Z" fill="${c}"/>
     <ellipse cx="${x - 8}" cy="${y - 10}" rx="5" ry="8" fill="#fff" opacity=".35"/>`).join('');
  // Cotton candy held up by Monil.
  const candy = `<path d="M62,220 L82,140" stroke="${P.ivory}" stroke-width="4" stroke-linecap="round"/>
    <g fill="${'#F7A8C4'}">${[[84, 118, 22], [66, 128, 17], [100, 130, 17], [78, 102, 16], [96, 108, 14], [70, 112, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <g fill="#FBD0E0">${[[78, 110, 8], [92, 122, 6], [68, 122, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const monil = g('translate(158 186) rotate(-4)',
    maleTorso({ fill: P.teal, deep: '#1C5E5E', motifs: P.goldLite, trim: P.mustard, buttons: P.mustard }) +
    // Arm raised to hold the cotton candy.
    `<path d="M-70,140 C-96,120 -104,80 -96,40" fill="none" stroke="${P.teal}" stroke-width="26" stroke-linecap="round"/>` +
    monilHead());
  const monilHand = hand(62, 222, P.mSkin, 10, -20);
  const steffi = g('translate(262 206) rotate(5) scale(.9)',
    steffiBackHair(250) + femaleTorso({ fill: P.mustard, deep: '#B98A22', trim: P.pink }) +
    `<path d="M-66,140 C-20,170 30,120 66,150 L66,175 C30,150 -20,195 -66,168 Z" fill="${P.pink}" opacity=".85"/>` +
    necklace(102) + steffiFace() + steffiFrontHair(150));
  return frame('car', bg + balloons + candy + monil + monilHand + steffi + sparkle(206, 76, 7, P.pink), defs);
};

/** Mayra: Rajasthani leheriya safa and bandhani odhni, marigold toran. */
scenes.mayra = () => {
  const defs = radial('may-bg', '#FFF3DA', '#F6CF8E') +
    `<pattern id="lehariya" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
       <rect width="16" height="16" fill="${P.pink}"/><rect width="16" height="5" fill="${P.marigold}"/><rect y="8" width="16" height="2.5" fill="#F6E0A0"/>
     </pattern>
     <pattern id="bandhani" width="14" height="14" patternUnits="userSpaceOnUse">
       <rect width="14" height="14" fill="${P.red}"/><circle cx="3.5" cy="3.5" r="1.6" fill="#FCE9B8"/><circle cx="10.5" cy="10.5" r="1.6" fill="#FCE9B8"/>
     </pattern>`;
  const bg = `<rect width="400" height="400" fill="url(#may-bg)"/>` + marigoldString(10, 26, 13);
  const monil = g('translate(150 196) rotate(-4)',
    maleTorso({ fill: P.ivory, deep: P.creamDeep, motifs: P.gold, trim: P.gold }) +
    monilHead({ headwear: { fill: 'url(#lehariya)', fold: '#7A1E3A', tail: 'url(#lehariya)' } }));
  const steffi = g('translate(264 212) rotate(5) scale(.9)',
    steffiBackHair(250) + femaleTorso({ fill: P.marigold, deep: P.marigoldDeep, trim: P.red }) +
    necklace(104, true) + steffiFace({ bindi: true, earrings: 'jhumka' }) + steffiFrontHair(130) +
    headDupatta({ fill: 'url(#bandhani)', border: P.gold, length: 250 }));
  return frame('may', bg + monil + steffi, defs);
};

/** Sangeet: dancing under string lights. */
scenes.sangeet = () => {
  const defs = radial('san-bg', '#4A2338', '#22101B');
  let lights = `<path d="M-10,40 Q200,110 410,40" fill="none" stroke="${P.goldDeep}" stroke-width="1.5"/>`;
  for (let i = 1; i < 12; i++) {
    const t = i / 12, x = -10 + 420 * t, y = 40 + 70 * 2 * t * (1 - t) * 2 / 2 * 2;
    lights += `<circle cx="${x}" cy="${y + 6}" r="9" fill="#FFE3A0" opacity=".25"/><circle cx="${x}" cy="${y + 6}" r="4.5" fill="#FFE3A0"/>`;
  }
  const bg = `<rect width="400" height="400" fill="url(#san-bg)"/>` + lights +
    sparkle(52, 170, 9, P.goldLite) + sparkle(352, 190, 8, P.goldLite) + sparkle(200, 150, 6, P.goldLite) + sparkle(84, 300, 5, P.goldLite) + sparkle(330, 300, 6, P.goldLite);
  const monil = g('translate(146 206) rotate(-8) scale(.92)',
    `<path d="M-64,132 C-96,96 -110,40 -100,-10" fill="none" stroke="${P.navy}" stroke-width="26" stroke-linecap="round"/>` +
    hand(-100, -22, P.mSkin, 11, -10) +
    maleTorso({ fill: P.navy, deep: P.navyDeep, trim: P.gold, buttons: P.gold, collar: P.navy }) +
    `<path d="M-60,104 L-30,240 L-14,240 L-44,100 Z" fill="${P.gold}" opacity=".9"/>` +
    monilHead({ eyes: 'closed' }));
  const steffi = g('translate(268 212) rotate(8) scale(.86)',
    steffiBackHair(250) +
    `<path d="M56,128 C92,90 104,40 92,-6" fill="none" stroke="${P.emerald}" stroke-width="20" stroke-linecap="round"/>` +
    hand(92, -18, P.sSkin, 10, 10) +
    femaleTorso({ fill: P.emerald, deep: P.emeraldDeep, trim: P.gold }) +
    `<path d="M-66,150 C-20,130 30,170 66,140 L66,160 C30,190 -20,152 -66,172 Z" fill="${P.gold}" opacity=".8"/>` +
    necklace(104, true) + steffiFace({ bindi: true, earrings: 'jhumka' }) + steffiFrontHair(150));
  const notes = `<g fill="${P.goldLite}"><path d="M196,250 l0,-34 l20,-6 l0,30" stroke="${P.goldLite}" stroke-width="3" fill="none"/><ellipse cx="191" cy="251" rx="6" ry="4.5"/><ellipse cx="211" cy="241" rx="6" ry="4.5"/></g>`;
  return frame('san', bg + notes + monil + steffi, defs);
};

/** Barat: the groom in sherwani and safa with kalgi, on a decorated ghodi. */
scenes.barat = () => {
  const defs = radial('bar-bg', '#FFF1D6', '#F2B865') +
    `<pattern id="safa-bar" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
       <rect width="12" height="12" fill="${P.saffron}"/><rect width="12" height="4" fill="${P.red}"/><circle cx="6" cy="8" r="1.2" fill="${P.goldLite}"/>
     </pattern>`;
  let rays = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    rays += `<path d="M200,190 L${200 + 320 * Math.cos(a - 0.06)},${190 + 320 * Math.sin(a - 0.06)} L${200 + 320 * Math.cos(a + 0.06)},${190 + 320 * Math.sin(a + 0.06)} Z" fill="#FFF6E2" opacity=".35"/>`;
  }
  const bg = `<rect width="400" height="400" fill="url(#bar-bg)"/>` + rays + marigoldString(6, 22, 13);
  // Decorated white horse: neck and head coming in from the lower left.
  // A long horse head in profile, facing left, its neck rising from the lower left.
  const horseD =
    'M118,212 C100,226 66,262 44,294 C36,306 42,320 56,318 C68,316 78,310 88,304 ' +
    'C104,298 124,292 130,274 C142,302 152,344 160,420 L262,420 C232,330 182,248 136,214 C130,208 122,208 118,212 Z';
  const horse = `<g>
    <path d="M136,214 C176,236 220,300 262,420 L280,420 C246,300 200,226 150,204 C144,204 138,208 136,214 Z" fill="#6E4129"/>
    <path d="M144,206 C150,224 166,232 176,250 M160,214 C170,234 186,244 196,268" fill="none" stroke="#4E2C1B" stroke-width="3" stroke-linecap="round"/>
    <path d="M112,216 L112,180 L128,210 Z M124,210 L132,182 L138,214 Z" fill="${P.ivory}" stroke="${P.creamDeep}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M${horseD.slice(1)}" fill="${P.ivory}" stroke="${P.creamDeep}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M128,272 C120,284 104,292 88,296" fill="none" stroke="${P.creamDeep}" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="96" cy="242" rx="5" ry="6" fill="${P.line}"/><circle cx="94.5" cy="240" r="1.6" fill="#fff"/>
    <path d="M88,234 Q96,230 104,236" fill="none" stroke="${P.line}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="48" cy="300" rx="4" ry="3" fill="${P.creamDeep}" transform="rotate(-30 48 300)"/>
    <path d="M50,312 Q60,314 66,308" fill="none" stroke="${P.creamDeep}" stroke-width="2" stroke-linecap="round"/>
    <path d="M58,280 C66,292 76,302 88,304" fill="none" stroke="${P.red}" stroke-width="6" stroke-linecap="round"/>
    <path d="M104,222 C112,240 122,258 130,274" fill="none" stroke="${P.red}" stroke-width="6" stroke-linecap="round"/>
    <path d="M60,280 C80,268 98,252 110,226" fill="none" stroke="${P.gold}" stroke-width="3.2" stroke-linecap="round"/>
    ${[[66, 285], [80, 296], [110, 236], [118, 252], [124, 266]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${P.gold}" stroke="${P.goldDeep}" stroke-width=".7"/>`).join('')}
    <path d="M120,212 C112,186 118,166 132,150 C134,170 132,190 128,212 Z" fill="${P.red}"/>
    <path d="M124,210 C122,188 126,172 132,158" fill="none" stroke="${P.gold}" stroke-width="1.6"/>
    <circle cx="124" cy="212" r="5" fill="${P.gold}" stroke="${P.goldDeep}" stroke-width="1"/>
    <path d="M128,300 C150,316 190,330 236,334 L262,420 L150,420 Z" fill="${P.red}"/>
    <path d="M128,300 C150,316 190,330 236,334" fill="none" stroke="${P.gold}" stroke-width="5"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${138 + k * 15},${312 + k * 3.4} l4,10 l-8,0 Z" fill="${P.gold}"/>`).join('')}
  </g>`;
  const monil = g('translate(232 182) rotate(3)',
    maleTorso({ fill: P.ivory, deep: P.creamDeep, trim: P.gold, buttons: P.gold, collar: P.goldLite, width: 88 }) +
    `<path d="M-70,108 C-40,150 0,170 40,240 L62,240 C24,160 -20,130 -54,100 Z" fill="${P.maroon}"/>` +
    garland({ y: 98, depth: 92, width: 32, colors: [P.red, P.ivory, P.red, P.marigold] }) +
    monilHead({ headwear: { fill: 'url(#safa-bar)', fold: P.redDeep, kalgi: true, tail: 'url(#safa-bar)' } }));
  return frame('bar', bg + monil + horse, defs);
};

/** Closing: bride and groom with varmalas. */
scenes.closing = () => {
  const defs = radial('clo-bg', '#FFF6E6', '#EBCF9F') +
    `<pattern id="safa-clo" width="10" height="10" patternUnits="userSpaceOnUse">
       <rect width="10" height="10" fill="${P.maroon}"/><circle cx="5" cy="5" r="1.1" fill="${P.goldLite}"/>
     </pattern>
     <pattern id="chunri" width="12" height="12" patternUnits="userSpaceOnUse">
       <rect width="12" height="12" fill="${P.red}"/><circle cx="6" cy="6" r="1.2" fill="${P.goldLite}"/>
     </pattern>`;
  const bg = `<rect width="400" height="400" fill="url(#clo-bg)"/>${arch('#E9C98F', 0.45)}` +
    [[70, 120], [330, 110], [52, 220], [350, 230]].map(([x, y]) => sparkle(x, y, 7, P.goldDeep)).join('');
  const monil = g('translate(148 190) rotate(-5)',
    maleTorso({ fill: P.ivory, deep: P.creamDeep, trim: P.gold, buttons: P.gold, collar: P.goldLite }) +
    garland({ y: 98, depth: 96, width: 32, colors: [P.red, P.ivory] }) +
    monilHead({ headwear: { fill: 'url(#safa-clo)', fold: P.maroonDeep, kalgi: true } }));
  const steffi = g('translate(262 210) rotate(6) scale(.9)',
    steffiBackHair(250) + femaleTorso({ fill: P.red, deep: P.redDeep, trim: P.gold, width: 70 }) +
    `<path d="M-70,170 L70,170" stroke="${P.gold}" stroke-width="5"/>` +
    necklace(104, true) + garland({ y: 104, depth: 90, width: 30, colors: [P.red, P.ivory] }) +
    steffiFace({ bindi: true, tikka: true, earrings: 'jhumka' }) + steffiFrontHair(120) +
    headDupatta({ fill: 'url(#chunri)', border: P.gold, length: 250 }));
  return frame('clo', bg + monil + steffi + heart(206, 64, 1.5, P.red) + heart(226, 40, 0.9, P.red), defs);
};

for (const [slot, draw] of Object.entries(scenes)) {
  fs.writeFileSync(path.join(outDir, `${slot}.svg`), draw());
}
console.log('wrote', Object.keys(scenes).join(', '));
