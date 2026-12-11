import { useSvgId } from '../../hooks/useSvgId';
import { dotRing, petalRing } from './geometry';

interface GaneshaProps {
  className?: string;
  /** Lotus-petal halo (prabhavali) behind the deity. */
  halo?: boolean;
  /**
   * Foil-pressed look: ivory face and ears, gold leaf crown, blush cheeks and a
   * ruby on the crown, with a ring of large lotus petals as the halo.
   */
  embossed?: boolean;
  /** Line colour. */
  color?: string;
  /** Soft fill for the ears. */
  wash?: string;
  /** Colour of the tilak bindu. */
  bindu?: string;
  label?: string;
  /** Position/size when nested inside another SVG. */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

const HALO_PETALS = petalRing(36, 88, 97, 4.6);
const LOTUS_HALO = {
  outer: petalRing(24, 89.6, 109, 6.6, 100, 100, 7.5),
  inner: petalRing(24, 92, 103, 3, 100, 100, 7.5),
  dots: dotRing(48, 82.5, 0.9),
};

/**
 * The head and trunk as one closed shape (the face sides, the trunk's left
 * edge and curl, then its right edge), filled behind the line work.
 */
const HEAD =
  'M71 66C68.5 75 68.5 85 72.5 94.5 75 100 79 104.5 83 108.5 86 111.5 87.6 114 88.6 117L92.4 119C92.2 125 92.4 130 93 136 94 150 98 162 106 168 114 174 126 172 128 162 130 152 120 148 116 154L113 151C108 148 106 140 106 128V119L111.4 117C112.4 114 114 111.5 117 108.5 121 104.5 125 100 127.5 94.5 131.5 85 131.5 75 129 66Z';
const EARS = [
  'M72 66C62 58 46 56 34 62 24 67 20 80 22 94 24 108 30 120 40 128 48 134 58 134 66 128 70 124 74 118 77 112Z',
  'M128 66C138 58 154 56 166 62 176 67 180 80 178 94 176 108 170 120 160 128 152 134 142 134 134 128 130 124 126 118 123 112Z',
];
const CROWN = 'M74 58C72 47 77 39 84 33 88 29 92 26 95 21 97 17 98.5 13 100 9 101.5 13 103 17 105 21 108 26 112 29 116 33 123 39 128 47 126 58Z';

/**
 * Lord Ganesha — a refined gold line-art emblem (crowned head, fan ears,
 * curled trunk, ekadanta tusk and tilak), drawn in the manner of foil-pressed
 * invitation artwork rather than a cartoon.
 */
export function Ganesha({
  className,
  halo = false,
  embossed = false,
  color = '#A77B42',
  wash = '#D8BD91',
  bindu = '#641F32',
  label = 'Lord Ganesha',
  x,
  y,
  width,
  height,
}: GaneshaProps) {
  const id = useSvgId('ganesha');
  const line = embossed ? `url(#${id}-line)` : color;

  return (
    <svg
      viewBox={embossed && halo ? '-14 -14 228 228' : '0 0 200 200'}
      className={className}
      role="img"
      aria-label={label}
      x={x}
      y={y}
      width={width}
      height={height}
    >
      {embossed && (
        <defs>
          <linearGradient id={`${id}-line`} gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="180" y2="180">
            <stop offset="0" stopColor="#C89B52" />
            <stop offset=".5" stopColor="#9C7136" />
            <stop offset="1" stopColor="#B88A45" />
          </linearGradient>
          <radialGradient id={`${id}-ivory`} gradientUnits="userSpaceOnUse" cx="96" cy="84" r="78">
            <stop offset="0" stopColor="#FFFCF4" />
            <stop offset=".6" stopColor="#F6EBD3" />
            <stop offset="1" stopColor="#E6D0A4" />
          </radialGradient>
          <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F3DFAE" />
            <stop offset=".55" stopColor="#DDB872" />
            <stop offset="1" stopColor="#C49A55" />
          </linearGradient>
          <radialGradient id={`${id}-blush`}>
            <stop offset="0" stopColor="#E58C9C" stopOpacity=".55" />
            <stop offset="1" stopColor="#E58C9C" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}

      {halo && embossed && (
        <g stroke={line} strokeLinecap="round" strokeLinejoin="round">
          <path d={LOTUS_HALO.outer} fill="#FBF3E2" fillOpacity={0.7} strokeWidth={0.8} />
          <path d={LOTUS_HALO.inner} fill="none" strokeWidth={0.5} opacity={0.6} />
          <circle cx="100" cy="100" r="88" fill="none" strokeWidth={1.4} />
          <circle cx="100" cy="100" r="85.5" fill="none" strokeWidth={0.5} opacity={0.7} />
          <path d={LOTUS_HALO.dots} fill="#B88A45" stroke="none" />
        </g>
      )}
      {halo && !embossed && (
        <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
          <path d={HALO_PETALS} strokeWidth={0.7} opacity={0.7} />
          <circle cx="100" cy="100" r="86" strokeWidth={0.8} opacity={0.8} />
          <circle cx="100" cy="100" r="82" strokeWidth={1.3} strokeDasharray="0 4" opacity={0.7} />
        </g>
      )}

      {embossed ? (
        <g>
          {EARS.map((d) => (
            <path key={d} d={d} fill={`url(#${id}-ivory)`} />
          ))}
          <path d={HEAD} fill={`url(#${id}-ivory)`} />
          <path d={CROWN} fill={`url(#${id}-leaf)`} />
          <path d="M72 58Q100 51 128 58L129 66Q100 59 71 66Z" fill={`url(#${id}-leaf)`} />
          <ellipse cx="80" cy="101" rx="7" ry="4.5" fill={`url(#${id}-blush)`} />
          <ellipse cx="120" cy="101" rx="7" ry="4.5" fill={`url(#${id}-blush)`} />
          {/* ivory tusks */}
          <path d="M112.5 117.5C117.5 121.5 120.5 127.5 121.2 135.5 117 131 113.5 125.5 110 122Z" fill="#FFFBF0" />
          <path d="M87.5 117.5C84 120 82.2 122.4 81.4 126.2L85.5 124.6C87 122.2 88.6 121.2 90.4 120.8Z" fill="#FFFBF0" />
        </g>
      ) : (
        /* ears — soft wash */
        <g fill={wash} fillOpacity={0.24}>
          {EARS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}

      <g fill="none" stroke={line} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {/* ears */}
        <path d="M72 66C62 58 46 56 34 62 24 67 20 80 22 94 24 108 30 120 40 128 48 134 58 134 66 128 70 124 74 118 77 112" />
        <path d="M128 66C138 58 154 56 166 62 176 67 180 80 178 94 176 108 170 120 160 128 152 134 142 134 134 128 130 124 126 118 123 112" />
        <g strokeWidth={0.9}>
          <path d="M70 73C62 66 50 65 41 69 33 73 30 84 31 95 32 106 37 115 44 121 50 125 57 125 62 121" />
          <path d="M130 73C138 66 150 65 159 69 167 73 170 84 169 95 168 106 163 115 156 121 150 125 143 125 138 121" />
        </g>
        <g strokeWidth={1.5} strokeDasharray="0 3.6">
          <path d="M68 69.5C59 62 48 61 38 65.5 29 70 25.5 82 26.5 94.5 28 107 33.5 117.5 42 124.5 49 129.5 57 129.5 63.5 125" />
          <path d="M132 69.5C141 62 152 61 162 65.5 171 70 174.5 82 173.5 94.5 172 107 166.5 117.5 158 124.5 151 129.5 143 129.5 136.5 125" />
        </g>

        {/* mukut (crown) */}
        <path d="M74 58C72 47 77 39 84 33 88 29 92 26 95 21 97 17 98.5 13 100 9 101.5 13 103 17 105 21 108 26 112 29 116 33 123 39 128 47 126 58" />
        <path d="M78 49Q83.5 45 89 48.5 94.5 43.5 100 46.5 105.5 43.5 111 48.5 116.5 45 122 49" strokeWidth={1.1} />
        <path d="M85 37.5Q92.5 34.5 100 36 107.5 34.5 115 37.5" strokeWidth={1.1} />
        <path d="M72 58Q100 51 128 58L129 66Q100 59 71 66Z" />
        <path d="M100 9C101 3.5 105.5.8 110 2.2 106.5 3.2 103.6 5.4 102.2 9" strokeWidth={1.1} />
        <path d="M72 58.5C67.5 55 63 55.6 60.5 58.8 64.6 58.6 68 60.4 71 63" />
        <path d="M128 58.5C132.5 55 137 55.6 139.5 58.8 135.4 58.6 132 60.4 129 63" />

        {/* face */}
        <path d="M71 66C68.5 75 68.5 85 72.5 94.5 75 100 79 104.5 83 108.5 86 111.5 87.6 114 88.6 117" />
        <path d="M129 66C131.5 75 131.5 85 127.5 94.5 125 100 121 104.5 117 108.5 114 111.5 112.4 114 111.4 117" />

        {/* brows & serene eyes */}
        <path d="M78 84Q86.5 78.8 95.2 82.6" strokeWidth={1.2} />
        <path d="M122 84Q113.5 78.8 104.8 82.6" strokeWidth={1.2} />
        <path d="M79.5 90.5Q87 85.6 94.4 90.2 87 93.2 79.5 90.5Z" strokeWidth={1.2} />
        <path d="M120.5 90.5Q113 85.6 105.6 90.2 113 93.2 120.5 90.5Z" strokeWidth={1.2} />

        {/* tilak */}
        <path d="M96 69.5L97.6 79Q100 82 102.4 79L104 69.5" strokeWidth={1.2} />

        {/* trunk, curling to the left of the deity */}
        <path d="M95 94C93 108 92 122 93 136 94 150 98 162 106 168 114 174 126 172 128 162 130 152 120 148 116 154 113 158 117 163 121 160" />
        <path d="M105 94C106 106 106 118 106 128 106 140 108 148 113 151" />
        <g strokeWidth={0.85}>
          <path d="M95.2 104Q100 106 104.9 104" />
          <path d="M94.3 114Q100 116 105.8 114" />
          <path d="M93.6 124Q100 126 106 124" />
          <path d="M93.3 134Q100 136 106 134" />
          <path d="M93.8 144Q100 146.5 107 143" />
        </g>

        {/* tusks — whole on the left of the deity, broken (Ekadanta) on the right */}
        <path d="M112.5 117.5C117.5 121.5 120.5 127.5 121.2 135.5 117 131 113.5 125.5 110 122" strokeWidth={1.3} />
        <path d="M87.5 117.5C84 120 82.2 122.4 81.4 126.2L85.5 124.6C87 122.2 88.6 121.2 90.4 120.8" strokeWidth={1.3} />
      </g>

      <g fill={embossed ? '#8C6532' : color}>
        <circle cx="87.8" cy="89.9" r="1.45" />
        <circle cx="112.2" cy="89.9" r="1.45" />
        <circle cx="80" cy="61.8" r="1" />
        <circle cx="87" cy="60.2" r="1" />
        <circle cx="93.5" cy="59.4" r="1" />
        <circle cx="106.5" cy="59.4" r="1" />
        <circle cx="113" cy="60.2" r="1" />
        <circle cx="120" cy="61.8" r="1" />
        <path d="M100 56.6 102.6 59.4 100 62.6 97.4 59.4Z" />
        <path d="M100 37.8 102.6 41.6 100 45.4 97.4 41.6Z" fill={embossed ? '#9E1C46' : undefined} />
        <circle cx="100" cy="27.5" r="1.4" />
      </g>
      <path d="M100 72.5C102 75.3 102 77.2 100 78.8 98 77.2 98 75.3 100 72.5Z" fill={bindu} />
    </svg>
  );
}
