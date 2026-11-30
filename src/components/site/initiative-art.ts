type Geometry =
  | { d: string }
  | { cx: number; cy: number; r: number }
  | {
      x: number;
      y: number;
      width: number;
      height: number;
      rx: number;
    };
interface Stroke {
  dash?: string;
  opacity?: number;
  strokeWidth?: number;
}
interface Piece extends Stroke {
  tag: 'path' | 'circle' | 'rect';
  geometry: Geometry;
  start: number;
  duration?: number;
  fill?: 'ink' | 'surface';
}

const path = (
  d: string,
  start: number,
  duration: number,
  stroke: Stroke = {},
): Piece => ({ tag: 'path', geometry: { d }, start, duration, ...stroke });
const circle = (
  cx: number,
  cy: number,
  r: number,
  start: number,
  duration: number,
  stroke: Stroke = {},
): Piece => ({
  tag: 'circle',
  geometry: { cx, cy, r },
  start,
  duration,
  ...stroke,
});
const rect = (
  x: number,
  y: number,
  width: number,
  height: number,
  start: number,
  duration: number,
): Piece => ({
  tag: 'rect',
  geometry: { x, y, width, height, rx: 2 },
  start,
  duration,
});
const fill = (
  d: string,
  start: number,
  opacity: number,
  paint: Piece['fill'] = 'ink',
): Piece => ({ tag: 'path', geometry: { d }, start, opacity, fill: paint });
const node = (cx: number, cy: number, start: number, r: number): Piece => ({
  tag: 'circle',
  geometry: { cx, cy, r },
  start,
  fill: 'ink',
});

const bookBase =
  'M29 110Q91 88 150 119Q210 88 311 110V135Q210 113 150 144Q91 113 29 135Z';
const bookMiddle =
  'M35 98Q92 74 150 107Q208 74 305 98V125Q208 101 150 132Q92 101 35 125Z';
const bookTop =
  'M40 82Q93 58 150 91Q207 58 300 82V114Q207 90 150 121Q93 90 40 114Z';
const left = 'M25 146V83L74 52L122 83V146Z';
const right = 'M218 146V83L267 52L315 83V146Z';
const bridge = 'M97 146V85H243V146H213V122Q170 70 127 122V146Z';
const heights = [24, 44, 35, 57, 50, 72, 65];
const trend = 'M64 110L97 90L130 99L163 77L196 84L229 62L262 69';

export const initiativeArt = {
  labs: {
    route: 'M49 86H141H212L262 84V19',
    pieces: [
      circle(49, 86, 29, 100, 340, { dash: '3 3' }),
      path('M49 64v44M27 86h44', 230, 230, { opacity: 0.55 }),
      path('M49 76L59 86L49 96L39 86Z', 260, 220),
      fill('M49 76L59 86L49 96L39 86Z', 480, 0.22),
      path('M78 86H103M91 81l5 5-5 5', 420, 180),
      path('M103 62L141 44L179 62L141 81Z', 550, 330),
      fill('M103 62L141 44L179 62L141 81Z', 920, 0.12),
      path('M103 62v44L141 125L179 106V62M141 81v44', 660, 330),
      path('M103 62l76 44M179 62l-76 44', 850, 250, {
        dash: '3 3',
        opacity: 0.5,
      }),
      node(141, 84, 1040, 4),
      path('M179 86h33M196 81l5 5-5 5', 900, 180),
      path('M212 59L262 34L312 59L262 84Z', 1030, 300),
      fill('M212 59L262 34L312 59L262 84Z', 1400, 0.24),
      path('M212 59V108L262 133L312 108V59M262 84V133', 1130, 300),
      path('M230 59l32-16 32 16-32 16Z', 1200, 260),
      path('M224 77l25 13v19l-25-13Z M273 86l25-13v19l-25 13Z', 1290, 270),
      path('M262 34V22', 1370, 170),
      fill('M212 59L262 84V133L212 108Z', 1420, 0.09),
      fill('M262 84L312 59V108L262 133Z', 1460, 0.23),
      fill('M273 86l25-13v19l-25 13Z', 1510, 0.34),
      node(262, 19, 1500, 3),
      path('M20 144H312M49 137v14M141 137v14M262 137v14', 1150, 430, {
        strokeWidth: 0.7,
      }),
    ],
  },
  academy: {
    route: 'M150 144V91V32V24H108V48V24H232V43',
    pieces: [
      path(bookBase, 100, 470),
      fill(bookBase, 570, 0.13),
      path(bookMiddle, 340, 460),
      fill(bookMiddle, 800, 0.07),
      fill(bookTop, 1000, 1, 'surface'),
      path(bookTop, 580, 420),
      path('M150 91V121', 750, 240),
      ...Array.from({ length: 4 }, (_, i) =>
        path(
          `M55 ${83 + i * 6}Q99 ${70 + i * 6} 139 ${92 + i * 6}M161 ${92 + i * 6}Q220 ${70 + i * 6} 285 ${83 + i * 6}`,
          800 + i * 75,
          250,
        ),
      ),
      path('M150 77V32m-8 8 8-8 8 8', 1050, 300, { strokeWidth: 1.8 }),
      path('M108 38V24H232V28', 1170, 280, { dash: '3 3' }),
      path('M91 58V38H125V58Z', 1220, 300),
      fill('M91 58V38H125V58Z', 1520, 0.14),
      path('M215 58V28H249V58Z', 1330, 300),
      fill('M215 58V28H249V58Z', 1600, 0.18),
    ],
  },
  organizations: {
    route: 'M74 136V28H170V85H243V94H97V85H170V28H267V136',
    pieces: [
      path('M16 146H324', 80, 340),
      path(left, 190, 450),
      fill(left, 680, 0.08),
      path('M25 83H122M74 52v94', 410, 300),
      path('M45 106h15v40H45ZM88 106h15v40H88Z', 550, 320),
      path('M74 52V28H267', 570, 350, { dash: '3 4' }),
      node(74, 28, 770, 3),
      node(170, 28, 880, 5),
      path('M170 34V85', 820, 250, { dash: '3 3' }),
      path(bridge, 720, 510),
      fill(bridge, 1220, 0.15),
      path('M97 85H243M97 94H243', 990, 250),
      path('M267 28V52', 950, 180),
      node(267, 28, 1080, 3),
      path(right, 1100, 450),
      fill(right, 1560, 0.08),
      path('M218 83H315M267 52v94', 1300, 250),
      path('M237 106h15v40H237ZM280 106h15v40H280Z', 1360, 290),
    ],
  },
  research: {
    route: trend,
    pieces: [
      rect(28, 22, 284, 126, 80, 430),
      path('M43 134H298M43 37V134', 220, 380),
      ...Array.from({ length: 3 }, (_, i) =>
        path(`M43 ${55 + i * 25}H298`, 380 + i * 55, 210, {
          opacity: 0.3,
          dash: '3 3',
        }),
      ),
      ...heights.flatMap((h, i) => {
        const x = 55 + i * 33;
        const y = 134 - h;
        return [
          rect(x, y, 19, h, 480 + i * 75, 260),
          fill(`M${x} ${y}H${x + 19}V134H${x}Z`, 750 + i * 75, 0.16),
        ];
      }),
      path(trend, 750, 580, { strokeWidth: 1.8 }),
      ...heights.map((h, i) => node(64 + i * 33, 134 - h, 960 + i * 70, 2.8)),
      circle(229, 62, 29, 1230, 310, { strokeWidth: 1.8 }),
      path('M250 83L281 114', 1440, 250, { strokeWidth: 5.5 }),
      fill('M229 33A29 29 0 1 1 228.99 33Z', 1570, 0.08),
    ],
  },
} satisfies Record<string, { route: string; pieces: Piece[] }>;

export type InitiativeVariant = keyof typeof initiativeArt;
