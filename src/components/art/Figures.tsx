/**
 * Paper-cut style silhouettes. Every figure shares the same proportions
 * (head radius ≈ 5.5 in a 100 × 120 box) so scenes stay visually consistent.
 * Each renders as an SVG <g>; position it with x / y / s (scale) / flip.
 */
export interface FigureProps {
  x?: number;
  y?: number;
  s?: number;
  flip?: boolean;
  fill?: string;
  accent?: string;
  /** Width of the figure's own coordinate box (for flipping). */
}

const place = (x = 0, y = 0, s = 1, flip = false, width = 100) =>
  flip ? `translate(${x + width * s} ${y}) scale(${-s} ${s})` : `translate(${x} ${y}) scale(${s})`;

/** Woman in a saree carrying a kalash on her head. */
export function WomanWithKalash({ x, y, s, flip, fill = '#641F32', accent = '#A77B42', pot = '#A77B42' }: FigureProps & { pot?: string }) {
  return (
    <g transform={place(x, y, s, flip)}>
      <g fill={pot}>
        <path d="M43 9h14v3H43z" />
        <path d="M45 12h10l1 3c8 2 10 9 3 13H41c-7-4-5-11 3-13z" />
      </g>
      <path d="M50 1c3 2 4 5 2 8h-4c-2-3-1-6 2-8z" fill="#4E7A55" />
      <g fill={fill}>
        <circle cx="50" cy="34.5" r="5.8" />
        <path d="M48 39h4v4h-4z" />
        <path d="M42 44q8-3.5 16 0l1.5 5q-3.5 3-4 11h-11q-.5-8-4-11z" />
        <path d="M57.5 44q7-7 3-17.5l-2.5.7q2.6 8.8-2.4 14.4z" />
        <path d="M42.5 45q-5.5 10-1.5 21l2.6-1q-2.6-9.4 1.4-17.5z" />
        <path d="M45 59h10q7 23 13 53-18 5-36 0 6-30 13-53z" />
      </g>
      <path d="M42.6 44.4q9.4 9.6 18.9 18.1l-1.9 2.9q-9.6-7.8-18-17z" fill={accent} />
      <g stroke="#F8F1E5" strokeWidth={0.6} fill="none" opacity={0.45}>
        <path d="M50 62q-1 26-2 51" />
        <path d="M47 62q-5 26-8 50" />
        <path d="M53 62q4 26 7 51" />
      </g>
      <path d="M32 108q18 5 36 0" stroke={accent} strokeWidth={1.6} fill="none" />
    </g>
  );
}

/** Dancer with a flared lehenga, arms raised. */
export function DancingWoman({ x, y, s, flip, fill = '#D8BD91', accent = '#A77B42' }: FigureProps) {
  return (
    <g transform={place(x, y, s, flip)}>
      <g fill={fill}>
        <circle cx="50" cy="26" r="5.6" />
        <path d="M48 30.5h4v4h-4z" />
        <path d="M43 36q7-3 14 0l.5 5q-2.5 5-3 13h-9q-.5-8-3-13z" />
        <path d="M56 36.5q7-6.5 10-15.5.5-5-2-8l-2 1.4q1.6 4.6-1 9.6-3 6-6.5 10z" />
        <path d="M44 36.5q-6-4.5-9-12.5-1-5 2-9l1.8 1.4q-2 3.6-.6 7.6 2.8 6 7.4 10z" />
        <path d="M45 53h10q15 17 29 39-14 7-32 7-20 1-34-4 12-23 27-42z" />
      </g>
      <path d="M44 37q-12 9-27 9.5-6 .2-9-2.5 10 0 19-4 9-4 15-7.5z" fill={accent} opacity={0.85} />
      <g stroke={accent} strokeWidth={0.8} fill="none" opacity={0.6}>
        <path d="M50 56q0 24 1 43" />
        <path d="M47 56q-9 22-17 42" />
        <path d="M53 56q11 20 19 41" />
      </g>
      <path d="M18 95q34 9 66-3" stroke={accent} strokeWidth={1.6} fill="none" />
    </g>
  );
}

/** Male dancer in kurta and safa, bhangra pose. */
export function DancingMan({ x, y, s, flip, fill = '#D8BD91', accent = '#A77B42' }: FigureProps) {
  return (
    <g transform={place(x, y, s, flip)}>
      <g fill={fill}>
        <circle cx="50" cy="28" r="5.2" />
        <path d="M48 32h4v4h-4z" />
        <path d="M42 37q8-3 16 0l2 15q1 12 2 22H38q1-10 2-22z" />
        <path d="M57 37.5q7-5.5 9-15.5l2.6.6q-1.6 11.4-9.1 19.4z" />
        <path d="M43 37.5q-7-5.5-9-15.5l-2.6.6q1.6 11.4 9.1 19.4z" />
        <path d="M42 73h7l-2 19q-1 8-3 16h-4.5q1.5-9 1.5-16z" />
        <path d="M51 73h7q4 11 10 17 2 4-2 9l-2.6-2q1.6-3-.8-5-6.6-6-10.6-12z" />
        <path d="M38.5 106h7v3.4h-9z" />
      </g>
      <path d="M43.5 21q6.5-8 13 0 .5 3-.5 4.5H44q-1-1.5-.5-4.5z" fill={accent} />
      <path d="M55.5 19q4.5-7 2.5-11 3 5 .5 13z" fill={accent} />
      <path d="M44 25.5q-6 4-8 11" stroke={accent} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Groom standing — safa with kalgi, sherwani and stole. */
export function Groom({ x, y, s, flip, fill = '#263A32', accent = '#C9A56C' }: FigureProps) {
  return (
    <g transform={place(x, y, s, flip)}>
      <g fill={fill}>
        <circle cx="50" cy="25" r="5.6" />
        <path d="M48 29.5h4v5h-4z" />
        <path d="M41.5 36q8.5-3.6 17 0l2.6 20 1.6 27h-25l1.6-27z" />
        <path d="M42 37q-5.5 13-3.6 28l2.8.2q-.8-12 3.2-24z" />
        <path d="M58 37q6 10 9.6 21.5l-2.6 1q-4-10-9.4-17.5z" />
        <path d="M43 82.5h6l-.8 25.5h-4.6z" />
        <path d="M51 82.5h6l-.6 25.5h-4.6z" />
        <path d="M42 107.5h7v3h-8.5z" />
        <path d="M51.5 107.5h7l1.5 3h-8.5z" />
      </g>
      {/* safa + kalgi */}
      <path d="M43.4 22q6.6-10 13.2 0 .7 3-.4 4.4H43.8q-1.1-1.4-.4-4.4z" fill={accent} />
      <path d="M55 17.5q5-6.5 3-12 5 6.5.2 14z" fill={accent} />
      <path d="M43.8 25q-4 6-4.6 16" stroke={accent} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {/* stole & buttons */}
      <path d="M43 37.5q8 13 16.5 22l-1.2 2.4Q50 53 41.8 41z" fill={accent} opacity={0.9} />
      <g fill={accent}>
        <circle cx="50" cy="46" r=".9" />
        <circle cx="50" cy="52" r=".9" />
        <circle cx="50" cy="58" r=".9" />
        <circle cx="50" cy="64" r=".9" />
      </g>
      <path d="M37.6 82.6h25" stroke={accent} strokeWidth={1.2} />
    </g>
  );
}

/** Bride standing — lehenga and a veil that flows down her back. */
export function Bride({ x, y, s, flip, fill = '#641F32', accent = '#C9A56C' }: FigureProps) {
  return (
    <g transform={place(x, y, s, flip)}>
      <path d="M43.4 25q6.6-12.4 13.2 0l7 34q8 22 9.4 51h-6q-2.6-26-9.6-49z" fill={fill} opacity={0.55} />
      <g fill={fill}>
        <circle cx="50" cy="27" r="5.4" />
        <path d="M48 31h4v4.4h-4z" />
        <path d="M43.6 36.4q6.4-3 12.8 0l.8 5.6q-2 4-2.6 10h-9.2q-.6-6-2.6-10z" />
        <path d="M44 37.4q-6.4 9.6-9 20.6l2.6 1q3.4-10 8.4-16.6z" />
        <path d="M56 37.4q4.4 10 3.4 22.6l-2.8-.2q.4-11-2.6-18.2z" />
        <path d="M45.4 51h9.2q11.4 27 17.4 59-22 6.6-44 0 6-32 17.4-59z" />
      </g>
      {/* veil edge, jewellery and lehenga border */}
      <path d="M43.4 25q6.6-12.4 13.2 0" stroke={accent} strokeWidth={1.4} fill="none" />
      <circle cx="50" cy="21.6" r="1.2" fill={accent} />
      <path d="M45 41.4q5 3 10 0" stroke={accent} strokeWidth={1} fill="none" />
      <path d="M29.2 104.6q20.8 6 41.6 0" stroke={accent} strokeWidth={2.2} fill="none" />
      <path d="M33 92q17 4.4 34 0" stroke={accent} strokeWidth={0.8} fill="none" opacity={0.8} />
      <g fill={accent} opacity={0.75}>
        <circle cx="42" cy="78" r=".9" />
        <circle cx="50" cy="80" r=".9" />
        <circle cx="58" cy="78" r=".9" />
        <circle cx="38" cy="96" r=".9" />
        <circle cx="62" cy="96" r=".9" />
      </g>
    </g>
  );
}

/** Groom and bride hand in hand (140 × 120 box). */
export function CoupleStanding({ x = 0, y = 0, s = 1, groomFill, brideFill, accent }: { x?: number; y?: number; s?: number; groomFill?: string; brideFill?: string; accent?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Bride x={38} fill={brideFill} accent={accent} />
      <Groom x={6} fill={groomFill} accent={accent} />
    </g>
  );
}

/** Groom on a decorated horse (200 × 150 box). */
export function GroomOnHorse({ x, y, s, flip, horse = '#A77B42', cloth = '#641F32', groom = '#263A32', accent = '#E2C894' }: Omit<FigureProps, 'fill'> & { horse?: string; cloth?: string; groom?: string }) {
  return (
    <g transform={place(x, y, s, flip, 200)}>
      {/* far legs (front leg raised in a prance) */}
      <path d="M140 106C146 114 154 120 157 128L153 131C148 124 142 118 136 112ZM60 104C60 116 58 128 55 142H49C52 128 53 116 54 104Z" fill={horse} opacity={0.55} />
      {/* tail */}
      <path d="M52 72C40 78 33 96 36 122 40 108 43 96 51 86Z" fill={horse} />
      <path d="M52 72C40 78 33 96 36 122 40 108 43 96 51 86Z" fill="#3D2B1F" opacity={0.2} />
      {/* horse */}
      <path
        d="M118 62C126 50 140 34 154 26L156 15 161 24C168 30 178 42 185 53 188 58 185 63 179 63 172 63 166 59 163 54 161 64 158 74 156 84 154 90 153 96 150 102 147 108 146 112 146 118L145 128 146 143 139 144 137 129C136 122 133 114 130 108 112 110 90 110 74 106 70 114 66 120 67 128L68 143 61 144 58 130C56 122 54 114 50 106 46 98 46 86 50 76 54 70 58 68 64 66 80 62 100 64 118 62Z"
        fill={horse}
      />
      {/* plume, eye, bridle, reins */}
      <path d="M155 26C153 18 156 12 160 9 159 15 159 20 158 25Z" fill={cloth} />
      <circle cx="171" cy="39" r="1.6" fill="#F8F1E5" />
      <path d="M160 31Q168 44 172 58M156 40 178 52" stroke={accent} strokeWidth={1} fill="none" />
      <path d="M179 62Q150 66 128 50" stroke={cloth} strokeWidth={1.2} fill="none" />
      {/* jhool — saddle cloth with scalloped hem */}
      <path d="M84 64C98 61 112 61 126 63L128 94Q123 99 118 94 113 99 108 94 103 99 98 94 93 99 88 94 83 99 80 94Z" fill={cloth} />
      <path d="M82 88Q105 84 128 88" stroke={accent} strokeWidth={1.2} fill="none" />
      <g fill={accent}>
        <circle cx="92" cy="76" r="1.3" />
        <circle cx="104" cy="74" r="1.3" />
        <circle cx="116" cy="76" r="1.3" />
      </g>
      {/* groom — sherwani, safa with kalgi, sehra */}
      <g fill={groom}>
        <path d="M100 63L103 37Q110 33 117 37L120 63Z" />
        <path d="M106 59H114L113 89 107 91Z" />
        <path d="M104 90H113V93.4H102Z" />
        <path d="M115 40Q122 45 128 50L125.8 52Q120 47 113 44Z" />
        <circle cx="110" cy="29" r="5.6" />
      </g>
      <path d="M102.6 25Q110 14 117.4 25 118.2 28 117 29.2H103Q101.8 28 102.6 25Z" fill={accent} />
      <path d="M115 20.5Q120 14.5 118 9 122.6 16 118.4 23Z" fill={accent} />
      <path d="M105 29.2v5.6M107 29.2v6.4M109 29.2v6.6M111 29.2v6.6M113 29.2v6.4M115 29.2v5.6" stroke={accent} strokeWidth={0.55} />
      <path d="M102.6 39Q110 49 118 59" stroke={accent} strokeWidth={1.6} fill="none" />
    </g>
  );
}

/** Dhol drum (60 × 40 box). */
export function Dhol({ x = 0, y = 0, s = 1, body = '#A3402E', accent = '#E2C894' }: { x?: number; y?: number; s?: number; body?: string; accent?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M8 6h44c5 4 5 24 0 28H8c-5-4-5-24 0-28z" fill={body} />
      <path d="M12 6l8 28 8-28 8 28 8-28 8 28" stroke={accent} strokeWidth={1.2} fill="none" />
      <ellipse cx="8" cy="20" rx="4" ry="14" fill="#F2E7D5" stroke={accent} strokeWidth={1.2} />
      <ellipse cx="52" cy="20" rx="4" ry="14" fill="#F2E7D5" stroke={accent} strokeWidth={1.2} />
    </g>
  );
}
