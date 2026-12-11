/**
 * Decoration for the opening page: the gold page border, sprays of pink
 * blossom with gold leaves, gold leaf sprigs, a hanging lantern and a faint
 * palace on the horizon.
 */
import { useSvgId } from '../../hooks/useSvgId';
import { scallopCircle } from './geometry';

const GOLD = '#B8955A';
const STEM = '#9A7A48';

/** Leaf colours: gold (the opening page and blessing) or natural green. */
type Foliage = 'gold' | 'green';
const FOLIAGE_TONES: Record<Foliage, { from: string; to: string; stem: string }> = {
  gold: { from: '#A8864D', to: '#DFCA98', stem: STEM },
  green: { from: '#3F6B3A', to: '#8DAE62', stem: '#6B7444' },
};

/* ─── Blossoms, buds & leaves ────────────────────────────────────────────── */

/** One notched petal, base at the origin, tip pointing up (radius 14). */
const PETAL = 'M0 0C-4.6-3.2-7-9.2-4.7-12.7-3.3-14.6-1.2-14.3 0-12.8 1.2-14.3 3.3-14.6 4.7-12.7 7-9.2 4.6-3.2 0 0Z';
/** A pointed lotus-like petal, base at the origin, tip pointing up (radius 20.5). */
const POINTED_PETAL = 'M0 0C-5.5-4-7.5-11-4.5-16-3-18.5-1.2-19.6 0-20.5 1.2-19.6 3-18.5 4.5-16 7.5-11 5.5-4 0 0Z';
/** An almond leaf, base at the origin, pointing along +x (length 22). */
const LEAF = 'M0 0C5-4.6 13-5.6 22 0 13 5.6 5 4.6 0 0Z';
/** A closed bud, base at the origin, pointing up. */
const BUD = 'M0 0C-2.8-2.6-3.4-7.4 0-10.6 3.4-7.4 2.8-2.6 0 0Z';
const STAMENS = [0, 1, 2, 3, 4].map((i) => {
  const a = ((i * 72 + 36) * Math.PI) / 180;
  return [+(3.7 * Math.sin(a)).toFixed(2), +(-3.7 * Math.cos(a)).toFixed(2)] as const;
});

/** x, y, scale, rotation (degrees). */
type Place = readonly [number, number, number, number];

const place = ([x, y, s, a]: Place) => `translate(${x} ${y}) rotate(${a}) scale(${s})`;

/** Gradients shared by the blossoms, buds and leaves of one SVG. */
function FloralDefs({ id, foliage = 'gold' }: { id: string; foliage?: Foliage }) {
  const leaf = FOLIAGE_TONES[foliage];
  return (
    <defs>
      {/* userSpaceOnUse: centred on each blossom, whatever its petal's rotation. */}
      <radialGradient id={`${id}-petal`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="14">
        <stop offset="0" stopColor="#6E0B2E" />
        <stop offset=".3" stopColor="#A3194A" />
        <stop offset=".72" stopColor="#D0406E" />
        <stop offset="1" stopColor="#EE98B1" />
      </radialGradient>
      <radialGradient id={`${id}-bloom`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="20.5">
        <stop offset="0" stopColor="#760C33" />
        <stop offset=".35" stopColor="#B0245A" />
        <stop offset=".75" stopColor="#DC6E94" />
        <stop offset="1" stopColor="#F7C6D4" />
      </radialGradient>
      <radialGradient id={`${id}-bloom-in`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="13">
        <stop offset="0" stopColor="#640A2A" />
        <stop offset=".6" stopColor="#A81F51" />
        <stop offset="1" stopColor="#E384A3" />
      </radialGradient>
      <linearGradient id={`${id}-bud`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#8A1240" />
        <stop offset="1" stopColor="#E06A90" />
      </linearGradient>
      <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={leaf.from} />
        <stop offset="1" stopColor={leaf.to} />
      </linearGradient>
    </defs>
  );
}

function Blossom({ at, id }: { at: Place; id: string }) {
  return (
    <g transform={place(at)}>
      {[0, 72, 144, 216, 288].map((r) => (
        <path
          key={r}
          d={PETAL}
          transform={`rotate(${r})`}
          fill={`url(#${id}-petal)`}
          stroke="#7A0D33"
          strokeOpacity={0.25}
          strokeWidth={0.45}
        />
      ))}
      <circle r={2.4} fill="#640A2A" />
      <g fill="#F2D27C">
        {STAMENS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.95} />
        ))}
      </g>
    </g>
  );
}

/** A larger, open bloom: six pointed petals with five smaller ones inside. */
function Bloom({ at: [x, y, s, a], id }: { at: Place; id: string }) {
  return (
    <g transform={place([x, y, s * 0.82, a])}>
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <path key={r} d={POINTED_PETAL} transform={`rotate(${r})`} fill={`url(#${id}-bloom)`} stroke="#7A0D33" strokeOpacity={0.22} strokeWidth={0.45} />
      ))}
      {[36, 108, 180, 252, 324].map((r) => (
        <path key={r} d={POINTED_PETAL} transform={`rotate(${r}) scale(.62)`} fill={`url(#${id}-bloom-in)`} stroke="#640A2A" strokeOpacity={0.25} strokeWidth={0.6} />
      ))}
      <circle r={2.8} fill="#5A0826" />
      <g fill="#F2D27C">
        {STAMENS.map(([sx, sy], i) => (
          <circle key={i} cx={sx * 1.1} cy={sy * 1.1} r={1} />
        ))}
      </g>
    </g>
  );
}

type Flower = 'blossom' | 'bloom';

function Bud({ at, id }: { at: Place; id: string }) {
  return (
    <g transform={place(at)}>
      <path d="M0 4V0" stroke={STEM} strokeWidth={0.8} />
      <path d={BUD} fill={`url(#${id}-bud)`} />
      <path d="M0 0C-1.7-1-2.7-2.7-2.4-4.6M0 0C1.7-1 2.7-2.7 2.4-4.6" stroke="#A08455" strokeWidth={0.75} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Leaf({ at, id }: { at: Place; id: string }) {
  return (
    <g transform={place(at)}>
      <path d={LEAF} fill={`url(#${id}-leaf)`} stroke="#9A7A48" strokeOpacity={0.35} strokeWidth={0.4} />
      <path d="M1.5 0C8-.6 14-.4 20 0" stroke="#8C6A3E" strokeWidth={0.5} fill="none" opacity={0.55} />
    </g>
  );
}

/* ─── Blossom spray (corner) ─────────────────────────────────────────────── */

/** One arm of the spray, running right along the top edge from the corner. */
const ARM = {
  stem: 'M0 9C28 15 52 6 84 15S134 25 170 17',
  twig: 'M84 15C90 25 96 33 103 43',
  leaves: [
    [30, 12, 0.85, -28],
    [40, 13, 0.8, 32],
    [62, 10, 0.85, -18],
    [74, 13, 0.72, 30],
    [97, 19, 0.8, -24],
    [109, 21, 0.75, 24],
    [126, 22, 0.7, -20],
    [138, 22, 0.62, 18],
    [152, 20, 0.55, -14],
    [164, 18, 0.48, 10],
    [91, 27, 0.55, 75],
    [98, 36, 0.5, 30],
  ],
  blossoms: [
    [80, 29, 0.72, 10],
    [122, 31, 0.5, -20],
    [103, 47, 0.48, 30],
  ],
  buds: [
    [145, 27, 0.62, 160],
    [172, 16, 0.55, 80],
    [116, 41, 0.6, 170],
  ],
} satisfies Record<string, string | Place[]>;

const CLUSTER = {
  leaves: [
    [22, 22, 1.1, 40],
    [8, 38, 0.9, 95],
    [38, 8, 0.9, -5],
    [44, 30, 0.95, 22],
    [30, 44, 0.95, 68],
    [52, 52, 0.75, 45],
  ],
  blossoms: [
    [24, 22, 1.25, 8],
    [53, 18, 1, -12],
    [18, 51, 1, 32],
    [46, 45, 0.85, 40],
    [68, 33, 0.6, 0],
    [33, 68, 0.6, 20],
  ],
  buds: [[63, 60, 0.72, 135]],
} satisfies Record<string, Place[]>;

function SprayArm({ id, flower, stem }: { id: string; flower: Flower; stem: string }) {
  const Flower = flower === 'bloom' ? Bloom : Blossom;
  return (
    <>
      <path d={`${ARM.stem}${ARM.twig}`} fill="none" stroke={stem} strokeWidth={1.1} strokeLinecap="round" />
      {ARM.leaves.map((at, i) => (
        <Leaf key={i} at={at} id={id} />
      ))}
      {ARM.buds.map((at, i) => (
        <Bud key={i} at={at} id={id} />
      ))}
      {ARM.blossoms.map((at, i) => (
        <Flower key={i} at={at} id={id} />
      ))}
    </>
  );
}

/**
 * Pink flowers with gold leaves for the top-left corner, one arm along the
 * top edge and one down the side; mirror it (`-scale-y-100`, `-scale-100`)
 * for the other corners. `blossom`: small five-petal blossom; `bloom`: larger
 * open blooms with pointed petals. `foliage`: gold (default) or green leaves.
 * `arms={false}`: only the cluster in the corner, without the trailing arms.
 */
export function BlossomSpray({
  className,
  flower = 'blossom',
  foliage = 'gold',
  arms = true,
}: {
  className?: string;
  flower?: Flower;
  foliage?: Foliage;
  arms?: boolean;
}) {
  const id = useSvgId('spray');
  const Flower = flower === 'bloom' ? Bloom : Blossom;
  const { stem } = FOLIAGE_TONES[foliage];
  return (
    <svg viewBox={arms ? '0 0 180 180' : '0 0 88 88'} className={className} aria-hidden="true">
      <FloralDefs id={id} foliage={foliage} />
      {arms && (
        <>
          <SprayArm id={id} flower={flower} stem={stem} />
          {/* the second arm: the first, reflected across the diagonal and a little shorter */}
          <g transform="matrix(0 .92 .92 0 0 0)">
            <SprayArm id={id} flower={flower} stem={stem} />
          </g>
        </>
      )}
      {CLUSTER.leaves.map((at, i) => (
        <Leaf key={i} at={at} id={id} />
      ))}
      {CLUSTER.buds.map((at, i) => (
        <Bud key={i} at={at} id={id} />
      ))}
      {CLUSTER.blossoms.map((at, i) => (
        <Flower key={i} at={at} id={id} />
      ))}
    </svg>
  );
}

/* ─── Gold leaf sprig ────────────────────────────────────────────────────── */

/** A point on the sprig's stem (a quadratic curve), with the stem's heading in degrees. */
function onStem(t: number) {
  const [ax, ay, cx, cy, bx, by] = [4, 20, 46, 4, 96, 13];
  const u = 1 - t;
  return {
    x: u * u * ax + 2 * u * t * cx + t * t * bx,
    y: u * u * ay + 2 * u * t * cy + t * t * by,
    heading: (Math.atan2(2 * u * (cy - ay) + 2 * t * (by - cy), 2 * u * (cx - ax) + 2 * t * (bx - cx)) * 180) / Math.PI,
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

const SPRIG = (() => {
  const leaves: Place[] = [];
  const count = 9;
  for (let i = 0; i < count; i++) {
    const t = 0.08 + (i * 0.84) / (count - 1);
    const { x, y, heading } = onStem(t);
    leaves.push([r1(x), r1(y), r1(0.8 - 0.36 * t), r1(heading + (i % 2 ? 42 : -42))]);
  }
  const tip = onStem(1);
  leaves.push([r1(tip.x), r1(tip.y), 0.44, r1(tip.heading)]);
  const buds: Place[] = [0.42, 0.78].map((t, i) => {
    const { x, y, heading } = onStem(t);
    return [r1(x), r1(y), i ? 0.62 : 0.72, r1(heading + (i ? 150 : 30))];
  });
  return { leaves, buds };
})();

/**
 * A gold leaf sprig with two pink buds, growing to the right from its left
 * end; mirror it with `-scale-x-100` to grow to the left.
 */
export function GoldSprig({ className }: { className?: string }) {
  const id = useSvgId('sprig');
  return (
    <svg viewBox="0 -6 104 40" className={className} aria-hidden="true">
      <FloralDefs id={id} />
      <path d="M4 20Q46 4 96 13" fill="none" stroke={STEM} strokeWidth={0.9} strokeLinecap="round" />
      {SPRIG.leaves.map((at, i) => (
        <Leaf key={i} at={at} id={id} />
      ))}
      {SPRIG.buds.map((at, i) => (
        <Bud key={i} at={at} id={id} />
      ))}
    </svg>
  );
}

/* ─── Page border ────────────────────────────────────────────────────────── */

function BorderCorner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`absolute w-9 ${className}`} aria-hidden="true">
      <g fill="none" stroke={GOLD} strokeLinecap="round">
        <path d="M.5 8.5H8.5V.5" strokeWidth={0.9} />
        <path d="M8.5 8.5C14 8.5 19 10.5 21 14.5 22.6 17.8 20.6 20.6 17.8 19.6 15.6 18.8 15.8 16 17.8 16" strokeWidth={0.8} />
        <path d="M8.5 8.5C8.5 14 10.5 19 14.5 21 17.8 22.6 20.6 20.6 19.6 17.8 18.8 15.6 16 15.8 16 17.8" strokeWidth={0.8} />
        <path d="M12.5 4.5H35M4.5 12.5V35" strokeWidth={0.6} opacity={0.7} />
      </g>
      <g fill={GOLD}>
        <path d="M4.5 2.2 6.8 4.5 4.5 6.8 2.2 4.5Z" />
        <circle cx="37" cy="4.5" r="1" />
        <circle cx="4.5" cy="37" r="1" />
        <circle cx="11.6" cy="11.6" r="1.1" />
      </g>
    </svg>
  );
}

/** A thin gold rule around the page, with a filigree in each corner. */
export function PageBorder() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-[10px]">
      <div className="absolute inset-0 border border-[#C4A36A]/70" />
      <BorderCorner className="left-0 top-0" />
      <BorderCorner className="right-0 top-0 -scale-x-100" />
      <BorderCorner className="bottom-0 left-0 -scale-y-100" />
      <BorderCorner className="bottom-0 right-0 -scale-100" />
    </div>
  );
}

/* ─── Hanging lantern ────────────────────────────────────────────────────── */

const drop = (x: number, y: number, r: number) => `M${x} ${y - r * 1.5}L${x + r} ${y}L${x} ${y + r * 1.5}L${x - r} ${y}Z`;

/**
 * A brass lantern on a chain between two strands of gold drops, hanging from
 * the top edge. The lantern sways and its glow breathes (both off for
 * reduced motion).
 */
export function HangingLantern({ className }: { className?: string }) {
  const id = useSvgId('lantern');
  return (
    <svg viewBox="0 0 64 172" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor="#FFE2A0" stopOpacity=".8" />
          <stop offset="1" stopColor="#FFE2A0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-brass`} x1="0" x2="1">
          <stop offset="0" stopColor="#97703E" />
          <stop offset=".45" stopColor="#E4CA8E" />
          <stop offset="1" stopColor="#97703E" />
        </linearGradient>
        <radialGradient id={`${id}-glass`} cx=".5" cy=".6" r=".7">
          <stop offset="0" stopColor="#FFFCEC" />
          <stop offset=".55" stopColor="#FBE6B2" />
          <stop offset="1" stopColor="#E8BF74" />
        </radialGradient>
      </defs>

      {/* strands of drops either side */}
      <g stroke={GOLD} strokeWidth={0.6} fill="none">
        <path d="M9 0V60" />
        <path d="M57 0V146" />
      </g>
      <g fill={GOLD}>
        <path d={drop(9, 36, 1.8)} />
        <path d={drop(9, 50, 2)} />
        <path d={drop(9, 63, 2.4)} />
        <path d={drop(57, 92, 2)} />
        <path d={drop(57, 118, 2.2)} />
        <path d={drop(57, 149, 2.8)} />
        <circle cx="9" cy="43" r=".9" />
        <circle cx="57" cy="105" r=".9" />
        <circle cx="57" cy="132" r=".9" />
      </g>

      <g className="lantern-sway">
        <circle cx="32" cy="96" r="28" fill={`url(#${id}-halo)`} className="lantern-glow" />
        {/* chain and hook */}
        <path d="M32 0V58" stroke={GOLD} strokeWidth={1.3} strokeDasharray="2.6 1.3" />
        <circle cx="32" cy="60.4" r="2.2" fill="none" stroke={GOLD} strokeWidth={1} />
        {/* finial and cap */}
        <path d="M32 62.6V68" stroke={GOLD} strokeWidth={1} />
        <circle cx="32" cy="66.6" r="1.5" fill={`url(#${id}-brass)`} />
        <path d="M21 79C21 72.5 26.5 69.5 32 68 37.5 69.5 43 72.5 43 79Z" fill={`url(#${id}-brass)`} />
        <path d="M24 75.5Q32 72 40 75.5" fill="none" stroke="#7E5C30" strokeWidth={0.5} opacity={0.6} />
        <rect x="18.5" y="78.6" width="27" height="3.2" rx="1.3" fill={`url(#${id}-brass)`} />
        {/* glass body with jharokha panes */}
        <path d="M21 81.8 22.6 107H41.4L43 81.8Z" fill={`url(#${id}-glass)`} />
        <path d="M32 92.5C34.6 95.6 35 99 32 102.4 29 99 29.4 95.6 32 92.5Z" fill="#F4B24A" opacity={0.85} />
        <path d="M32 95.4C33.2 97 33.3 98.8 32 100.6 30.7 98.8 30.8 97 32 95.4Z" fill="#FFF4CC" />
        <g fill="none" stroke={`url(#${id}-brass)`} strokeWidth={1}>
          <path d="M21 81.8 22.6 107H41.4L43 81.8" />
          <path d="M27.3 82V107M32 82V91M36.7 82V107" />
          <path d="M21.6 87.5Q24.4 83.4 27.3 87.5 29.6 83.4 32 87.5 34.4 83.4 36.7 87.5 39.6 83.4 42.4 87.5" strokeWidth={0.7} />
        </g>
        {/* base, bowl and drop */}
        <rect x="20.5" y="106.4" width="23" height="2.8" rx="1.1" fill={`url(#${id}-brass)`} />
        <path d="M22.4 109.2C23.4 114.6 27.2 117.6 32 118 36.8 117.6 40.6 114.6 41.6 109.2Z" fill={`url(#${id}-brass)`} />
        <path d="M32 118V122.6" stroke={GOLD} strokeWidth={0.9} />
        <path d={drop(32, 126.4, 2.5)} fill={GOLD} />
        <circle cx="32" cy="131.8" r="1" fill={GOLD} />
      </g>
    </svg>
  );
}

/* ─── Palace on the horizon ──────────────────────────────────────────────── */

/** A pointed Mughal arch, `w` wide, springing at `spring`, standing on `base`. */
const arch = (cx: number, w: number, spring: number, base: number) =>
  `M${cx - w / 2} ${base}V${spring}C${cx - w / 2} ${spring - w * 0.42} ${cx - w * 0.14} ${spring - w * 0.6} ${cx} ${spring - w * 0.8}C${cx + w * 0.14} ${spring - w * 0.6} ${cx + w / 2} ${spring - w * 0.42} ${cx + w / 2} ${spring}V${base}Z`;

/** An onion dome of radius `r` sitting on `base`, with its finial. */
const dome = (cx: number, r: number, base: number) =>
  `M${cx - r} ${base}C${cx - r * 1.08} ${base - r * 0.8} ${cx - r * 0.42} ${base - r * 1.2} ${cx} ${base - r * 1.5}C${cx + r * 0.42} ${base - r * 1.2} ${cx + r * 1.08} ${base - r * 0.8} ${cx + r} ${base}Z` +
  `M${cx - 0.35} ${base - r * 1.5}V${base - r * 1.5 - r * 0.45}H${cx + 0.35}V${base - r * 1.5}Z`;

/** A chhatri: a small dome on a pavilion of three posts. */
const chhatri = (cx: number, r: number, base: number) => {
  const top = base - r * 1.2;
  const post = (x: number) => `M${x - 0.6} ${base}V${top}H${x + 0.6}V${base}Z`;
  return (
    `M${cx - r * 1.2} ${base}h${r * 2.4}v-1.4h${-r * 2.4}Z` +
    post(cx - r) +
    post(cx) +
    post(cx + r) +
    `M${cx - r * 1.3} ${top}h${r * 2.6}v-1.8h${-r * 2.6}Z` +
    dome(cx, r, top - 1.8)
  );
};

/** Masses of foliage, [x, y, r], for the trees left of the palace (mirrored on the right). */
const FOLIAGE = [
  [14, 126, 15],
  [22, 106, 14],
  [44, 96, 15],
  [36, 116, 16],
  [58, 112, 12],
  [50, 134, 14],
].map(([x, y, r]) => ({ x, y, r, left: scallopCircle(11, r, r * 0.07, x, y), right: scallopCircle(11, r, r * 0.07, 400 - x, y) }));
const TRUNKS = 'M22 158V118M44 158V108M58 158V120';

/** Mirror an x position about the palace's centre line. */
const mx = (x: number) => 400 - x;

/**
 * A faint sepia palace gateway with towers, chhatris and trees, for the foot
 * of the page.
 */
export function PalaceSkyline({ className }: { className?: string }) {
  const side = (flip: (x: number) => number) => (
    <>
      {/* wing */}
      <path d={`M${flip(60)} 158V111H${flip(126)}V158Z`} />
      {/* tower */}
      <path d={`M${flip(124)} 158V96H${flip(142)}V158Z`} />
      <path d={`M${flip(121.5)} 97.5V94H${flip(144.5)}V97.5Z`} />
      <path d={dome(flip(133), 9, 94)} />
      <path d={chhatri(flip(93), 6, 111)} />
    </>
  );
  const openings = (flip: (x: number) => number) => (
    <>
      {[74, 93, 112].map((x) => (
        <path key={x} d={`${arch(flip(x), 12, 140, 158)}${arch(flip(x), 7, 124, 130)}`} />
      ))}
      <path d={`${arch(flip(133), 8, 112, 120)}${arch(flip(133), 10, 144, 158)}`} />
      <path d={`${arch(flip(160), 14, 138, 158)}${arch(flip(160), 12, 102, 112)}`} />
    </>
  );

  return (
    <svg viewBox="0 20 400 140" className={className} aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      {/* trees */}
      <g fill="none" stroke="#B8996D" strokeWidth={1.2} strokeLinecap="round">
        <path d={TRUNKS} />
        <path d={TRUNKS} transform="matrix(-1 0 0 1 400 0)" />
      </g>
      <g fill="#DDCCAA" stroke="#C2A67A" strokeWidth={0.5}>
        {FOLIAGE.map((f) => (
          <g key={f.x}>
            <path d={f.left} />
            <path d={f.right} />
          </g>
        ))}
      </g>
      <g fill="#DCC6A2" stroke="#B8996D" strokeWidth={0.6} strokeLinejoin="round">
        {side((x) => x)}
        {side(mx)}
        {/* central gateway */}
        <path d="M142 158V78H258V158Z" />
        <path d="M139 79V75H261V79Z" />
        <path d="M182 75V69H218V75Z" />
        <path d={dome(200, 22, 69)} />
        <path d={chhatri(158, 7, 75)} />
        <path d={chhatri(242, 7, 75)} />
        <path d={dome(178, 5, 75)} />
        <path d={dome(222, 5, 75)} />
        {/* jharokha balconies */}
        <path d="M151 114.5V112H169V114.5ZM231 114.5V112H249V114.5Z" />
        {/* ground and steps */}
        <path d="M0 160V157H400V160Z" />
        <path d="M168 157V154H232V157Z" />
      </g>
      <g fill="#C9AC80" stroke="#B8996D" strokeWidth={0.6}>
        {openings((x) => x)}
        {openings(mx)}
        <path d={arch(200, 44, 126, 154)} />
      </g>
      <g fill="none" stroke="#B8996D" strokeWidth={0.6}>
        <path d={arch(200, 54, 126, 154)} />
        <path d="M150 86H250" strokeDasharray="1.4 2" />
      </g>
    </svg>
  );
}

/* ─── Sparkle ────────────────────────────────────────────────────────────── */

/** A four-pointed sparkle. */
export function Sparkle({ className, color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} aria-hidden="true">
      <path d="M6 0C6.6 3.6 8.4 5.4 12 6 8.4 6.6 6.6 8.4 6 12 5.4 8.4 3.6 6.6 0 6 3.6 5.4 5.4 3.6 6 0Z" fill={color} />
    </svg>
  );
}
