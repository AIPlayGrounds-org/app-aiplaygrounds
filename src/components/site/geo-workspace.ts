import { circle, geoFill, line, path, rect } from './geo-editorial-landscapes';

const workspace = (tone: 'workspace-software' | 'workspace-engineering') => [
  path(
    'M0 225L70 174L122 181L201 95L254 141L318 76L420 115V450H0Z',
    `${tone}-1`,
  ),
  path('M201 95L174 209L254 141L318 76L291 196L420 115V450H122Z', `${tone}-2`),
  path(
    'M201 95L185 120L199 116L213 128L229 124Z M318 76L290 105L311 100L321 114L335 101L348 105Z',
    'workspace-snow',
  ),
  path(
    'M0 268L72 220L132 231L207 184L274 210L345 153L420 181V450H0Z',
    `${tone}-3`,
  ),
  path(
    'M0 315L95 278L156 293L232 247L312 265L420 217V450H0Z',
    `${tone}-4`,
    0.65,
  ),
];

// A narrow frame places the panorama outside the room, behind the desk.
const desk = [
  path('M0 0H8V300L412 273V0H420V285L0 313Z', 'workspace-desk-front', 0.75),
  path('M0 313L420 285V582H0Z', 'workspace-desk'),
  path('M0 313L420 285V349L0 382Z', 'workspace-desk-top'),
];

const foreground = [
  path('M0 382L420 349V582H0Z', 'workspace-desk-front', 0.35),
];

// Lower the equipment without hiding its controls behind the information panel.
const deskTransform = 'translate(0 -32) scale(1 .83)';
const deviceTransform = 'translate(60.9 20) scale(.71)';

function editor(x: number, y: number, w: number, h: number) {
  const assistantX = x + w * 0.65;
  const assistantWidth = w * 0.35;
  return [
    rect(x, y, w, h, 'editor-frame', 7),
    rect(x + 7, y + 7, w - 14, h - 14, 'editor-screen', 3),
    rect(x + 7, y + 7, w - 14, 19, 'editor-toolbar', 3),
    ...[
      'editor-window-close',
      'editor-window-minimize',
      'editor-window-expand',
    ].map((tone, index) => circle(x + 17 + index * 10, y + 16, 2.5, tone)),
    rect(x + 7, y + 26, 20, h - 33, 'editor-gutter'),
    rect(assistantX, y + 26, assistantWidth - 7, h - 33, 'editor-toolbar'),
    ...Array.from({ length: 6 }, (_, index) => {
      const rowY = y + 38 + index * 12;
      const codeX = x + 35 + (index % 3) * 8;
      const extraWidth = (index % 2) * 10;
      const syntax = [
        'editor-syntax-lilac',
        'editor-syntax-sand',
        'editor-syntax-green',
      ];
      return [
        rect(x + 13, rowY, 7, 4, 'editor-line-number', 1),
        rect(codeX, rowY, 19 + extraWidth, 4, syntax[index % 3], 1.5),
        rect(
          codeX + 26 + extraWidth,
          rowY,
          Math.max(12, assistantX - codeX - 42 - extraWidth),
          4,
          'editor-code',
          1.5,
        ),
      ];
    }).flat(),
    rect(assistantX + 9, y + 35, 21, 21, 'editor-assistant', 4),
    path(
      `M${assistantX + 19.5} ${y + 39}l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z`,
      'editor-assistant-mark',
    ),
    ...Array.from({ length: 4 }, (_, index) =>
      rect(
        assistantX + 9,
        y + 65 + index * 15,
        assistantWidth - 26,
        6,
        index % 2 ? 'editor-assistant-muted' : 'editor-assistant-copy',
        2,
      ),
    ),
  ];
}

const keys = Array.from({ length: 4 }, (_, row) =>
  Array.from(
    { length: 12 },
    (_, column) =>
      `M${81 + column * 22 - row * 2} ${280 + row * 6}h17l3 4h-18Z`,
  ).join(' '),
).join(' ');

const diagramInk = 'workspace-engineering-5';
const text = (
  x: number,
  y: number,
  content: string,
  tone: string,
  size: number,
) => ({
  tag: 'text' as const,
  x,
  y,
  content,
  fill: geoFill(tone),
  'font-size': size,
  'text-anchor': 'middle' as const,
});

function diagram(x: number, y: number, w: number, h: number) {
  const rowY = y + h * 0.2;
  const boxWidth = w * 0.25;
  const boxHeight = h * 0.27;
  const cards = [
    { left: x + w * 0.09, tone: 'diagram-data', label: 'Datos' },
    { left: x + w * 0.37, tone: 'diagram-model', label: 'Modelo IA' },
    { left: x + w * 0.65, tone: 'diagram-api', label: 'API' },
  ].map((card) => ({ ...card, center: card.left + boxWidth / 2 }));
  const [data, model, api] = cards;
  const icons = [
    [
      {
        tag: 'ellipse' as const,
        cx: data.center,
        cy: rowY + 9,
        rx: 10,
        ry: 3.5,
        fill: 'none',
        stroke: geoFill(diagramInk),
        'stroke-width': 1.4,
      },
      line(
        `M${data.center - 10} ${rowY + 9}v10q10 7 20 0v-10M${data.center - 10} ${rowY + 14}q10 7 20 0`,
        diagramInk,
      ),
    ],
    [
      line(
        `M${model.center - 9} ${rowY + 8}L${model.center + 9} ${rowY + 12}L${model.center - 5} ${rowY + 22}Z`,
        'workspace-software-4',
      ),
      ...[
        [-9, 8],
        [9, 12],
        [-5, 22],
      ].map(([dx, dy]) =>
        circle(model.center + dx, rowY + dy, 3, 'workspace-software-4'),
      ),
    ],
    [
      line(
        `M${api.center - 5} ${rowY + 7}l-8 8 8 8m10-16 8 8-8 8`,
        'diagram-api-ink',
        1.8,
      ),
    ],
  ];
  const bottom = rowY + boxHeight;
  const applicationY = y + h * 0.73;
  return [
    rect(x, y, w, h, 'diagram-frame', 7),
    rect(x + 7, y + 7, w - 14, h - 14, 'diagram-screen', 2),
    line(
      `M${data.center} ${bottom}V${y + h * 0.61}H${api.center}V${bottom}M${model.center} ${bottom}V${applicationY}`,
      diagramInk,
      1.7,
      0.85,
    ),
    ...cards.flatMap(({ center, left, tone, label }, index) => [
      rect(left, rowY, boxWidth, boxHeight, tone, 5),
      ...icons[index],
      text(center, bottom - 7, label, 'diagram-text', 9),
    ]),
    rect(x + w * 0.3, applicationY, w * 0.4, h * 0.17, 'diagram-data', 4),
    text(x + w * 0.5, y + h * 0.84, 'Aplicación', diagramInk, 11),
  ];
}

export const workspaceArt = {
  'software-with-ai': {
    viewBox: '0 0 420 450',
    surface: 'workspace-software-surface',
    shapes: workspace('workspace-software'),
    device: [
      ...editor(70, 92, 280, 179),
      path('M70 271H350L387 309L323 329H54L32 314Z', 'laptop-base'),
      path('M77 276H342L367 304H53Z', 'laptop-keyboard'),
      path(keys, 'laptop-keys'),
      path('M172 307H250L259 320H159Z', 'laptop-trackpad'),
      path('M32 314L54 329H323L387 309V317L325 337H54L32 322Z', 'laptop-edge'),
      path('M0 315L42 306L67 317L22 330Z', 'laptop-book'),
      path('M0 328L22 330L67 317V324L22 338H0Z', 'laptop-book-edge'),
    ],
  },
  'ai-engineering': {
    viewBox: '0 0 420 450',
    surface: 'workspace-engineering-surface',
    shapes: workspace('workspace-engineering'),
    device: [
      ...diagram(48, 85, 323, 199),
      path('M191 284H228L236 320H183Z', 'monitor-stand'),
      path('M154 322L262 316L285 330L178 340Z', 'monitor-foot'),
      path('M19 302L25 269H48L55 302Z', 'monitor-cup'),
      line('M29 269l-8-31M37 269l6-37M44 269l11-27', 'monitor-pencils', 3),
      path('M325 320L377 300L414 312L362 334Z', 'monitor-book'),
      path('M325 320L362 334V339L325 326Z', 'monitor-book-edge'),
    ],
  },
};

export function workspaceLayers({
  shapes,
  device,
}: (typeof workspaceArt)[keyof typeof workspaceArt]) {
  return [
    { shapes, transform: 'translate(0 -25)' },
    { shapes: desk, transform: deskTransform },
    { shapes: device, transform: deviceTransform },
    { shapes: foreground, transform: deskTransform },
  ];
}
