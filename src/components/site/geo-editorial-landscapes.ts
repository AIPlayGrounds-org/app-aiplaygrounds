export const geoFill = (tone: string) => `var(--geo-${tone})`;

export const path = (
  d: string,
  tone: string,
  opacity?: number,
  fillRule?: 'evenodd',
) => ({
  tag: 'path' as const,
  d,
  fill: geoFill(tone),
  opacity,
  'fill-rule': fillRule,
});

export const rect = (
  x: number,
  y: number,
  width: number,
  height: number,
  tone: string,
  rx?: number,
) => ({ tag: 'rect' as const, x, y, width, height, fill: geoFill(tone), rx });

export const circle = (cx: number, cy: number, r: number, tone: string) => ({
  tag: 'circle' as const,
  cx,
  cy,
  r,
  fill: geoFill(tone),
});

export const line = (
  d: string,
  tone: string,
  width = 1.4,
  opacity?: number,
) => ({
  tag: 'path' as const,
  d,
  fill: 'none',
  stroke: geoFill(tone),
  'stroke-width': width,
  'stroke-linecap': 'round' as const,
  'stroke-linejoin': 'round' as const,
  opacity,
});

const canal = 'M0 145L62 117L139 106L156 78L232 68L249 40L320 33';
const buildings = [
  { x: 20, y: 80, w: 55, h: 42 },
  { x: 88, y: 68, w: 49, h: 46 },
  { x: 150, y: 80, w: 64, h: 47 },
  { x: 232, y: 59, w: 48, h: 45 },
];

export const verticalArt = {
  foundations: {
    viewBox: '0 0 320 145',
    shapes: [
      path(
        'M0 48L45 31L80 39L128 15L184 29L235 9L280 24L320 13V145H0Z',
        'strata-1',
      ),
      path('M0 65L70 45L129 57L200 33L260 48L320 31V145H0Z', 'strata-2'),
      path('M0 75L95 61L174 73L244 53L320 62V145H0Z', 'strata-3'),
      path(
        'M0 75L95 61L174 73L244 53L320 62V86L245 81L174 99L96 89L0 101Z',
        'strata-4',
      ),
      path(
        'M0 101L96 89L174 99L245 81L320 86V113L236 103L174 120L95 113L0 125Z',
        'strata-5',
      ),
      path('M0 125L95 113L174 120L236 103L320 113V145H0Z', 'strata-6'),
      path(
        'M95 61L96 89L95 113L62 145H105L174 120V73Z',
        'strata-highlight',
        0.12,
      ),
    ],
  },
  terraces: {
    viewBox: '0 0 320 145',
    shapes: [
      path(
        'M0 72L65 33L113 40L173 13L226 31L274 8L320 30V145H0Z',
        'terraces-ridge',
      ),
      ...Array.from({ length: 4 }, (_, index) => {
        const left = 120 - index * 36;
        const middle = 181 - index * 30;
        const y = index * 28;
        return [
          path(
            `M${left} ${25 + y}L${middle} ${15 + y}L320 ${27 + y}V${43 + y}L${middle} ${34 + y}L${left} ${40 + y}Z`,
            index % 2 ? 'terraces-shade' : 'terraces-light',
          ),
          path(
            `M${left} ${40 + y}L${middle} ${34 + y}L320 ${43 + y}V${55 + y}L${middle} ${46 + y}L${left} ${52 + y}Z`,
            'terraces-edge',
          ),
        ];
      }).flat(),
      line(canal, 'terraces-bank', 9),
      line(canal, 'terraces-water', 4),
    ],
  },
  observatory: {
    viewBox: '0 0 320 160',
    shapes: [
      circle(245, 31, 19, 'observatory-moon'),
      ...[
        [52, 22],
        [98, 35],
        [150, 17],
        [192, 38],
        [286, 17],
        [27, 48],
      ].map(([x, y]) => circle(x, y, 1.5, 'observatory-stars')),
      path(
        'M0 101L61 72L117 88L173 48L242 76L285 51L320 69V160H0Z',
        'observatory-ridge',
      ),
      path('M0 130L81 102L132 119L216 90L320 116V160H0Z', 'observatory-slope'),
      path('M0 160L70 128L158 137L231 115L320 129V160Z', 'observatory-ground'),
      path('M156 112V93A32 32 0 0 1 220 93V112Z', 'observatory-dome'),
      path('M190 61A32 32 0 0 1 220 93V112H190Z', 'observatory-dome-shade'),
      path('M183 66L202 90L212 79L194 62Z', 'observatory-aperture'),
      path('M173 112H203V136H173Z', 'observatory-base'),
      path('M186 120H195V136H186Z', 'observatory-door'),
    ],
  },
  commerce: {
    viewBox: '0 0 320 145',
    shapes: [
      path(
        'M0 55L62 32L111 45L173 12L237 32L282 20L320 42V145H0Z',
        'commerce-ridge',
      ),
      path('M0 80L54 62L117 75L189 47L248 65L320 49V145H0Z', 'commerce-slope'),
      path('M0 100L320 74V145H0Z', 'commerce-ground'),
      ...buildings.flatMap(({ x, y, w, h }) => {
        const front = w * 0.48;
        const side = w * 0.52;
        return [
          path(
            `M${x} ${y}l${front} -17 ${side} 17 -${side} 10Z`,
            'commerce-roof',
          ),
          path(`M${x} ${y}l${front} 10v${h}l-${front} -10Z`, 'commerce-front'),
          path(
            `M${x + front} ${y + 10}l${side} -10v${h}l-${side} 10Z`,
            'commerce-side',
          ),
          rect(x + 8, y + 17, 9, 15, 'commerce-window'),
        ];
      }),
      path(
        'M61 145L139 114L221 109L320 91V105L234 124L190 145Z',
        'commerce-road',
      ),
    ],
  },
};

export const collaborationArt = {
  bridge: {
    viewBox: '0 0 400 240',
    shapes: [
      path(
        'M0 240L65 189L131 151L190 124L239 139L289 88L335 107L373 59L400 68V240Z',
        'bridge-ridge',
      ),
      path(
        'M190 124L173 178L239 139L289 88L272 177L335 107L373 59L357 147L400 68V240H131Z',
        'bridge-ridge-shade',
      ),
      path(
        'M0 240L74 210L143 185L200 194L255 160L304 174L351 128L400 135V240Z',
        'bridge-slope',
      ),
      path(
        'M0 240L79 213L143 202L192 190L239 201L280 184L342 174L400 160V240Z',
        'bridge-ground',
      ),
      path(
        'M128 240L179 217L212 197L255 189L285 177L331 169L400 156V178L351 190L304 192L274 207L231 221L211 240Z',
        'bridge-river',
      ),
      path(
        'M145 240L191 221L227 205L276 195L304 186L351 178L400 168L363 184L312 197L282 209L241 222L225 240Z',
        'bridge-water-shade',
      ),
      path(
        'M175 232L211 216L245 217L216 224Z M272 198L300 187L328 187L303 194Z',
        'bridge-water-light',
      ),
      path(
        'M105 166Q182 107 249 104Q313 98 378 124L378 175L315 178L299 167C285 128 242 126 221 151Q210 165 203 194L105 211Z',
        'bridge-back',
        undefined,
        'evenodd',
      ),
      path(
        'M87 180Q167 120 234 117Q301 110 363 139L378 124Q310 94 249 104Q182 107 105 166Z',
        'bridge-deck',
      ),
      path(
        'M87 180Q167 120 234 117Q301 110 363 139L363 188L300 194L283 182C278 157 257 143 238 146C217 148 199 166 192 207L87 226Z',
        'bridge-front',
      ),
      path(
        'M192 207C199 166 217 148 238 146C257 143 278 157 283 182L299 167C285 128 242 126 221 151Q210 165 203 194Z',
        'bridge-vault',
      ),
      path(
        'M180 209C184 171 209 139 237 136C265 132 289 152 296 180L283 182C278 157 257 143 238 146C217 148 199 166 192 207Z',
        'bridge-arch',
      ),
      path(
        'M87 180Q167 120 234 117Q301 110 363 139V147Q301 119 234 125Q167 129 87 189Z',
        'bridge-parapet',
      ),
      path(
        'M122 167L143 157L143 181L121 193Z M145 183L172 170L171 192L145 205Z M100 199L120 189L120 211L100 218Z M308 148L334 152L333 170L311 166Z M323 177L350 184V190L323 192Z M197 137L221 129L216 142L197 150Z',
        'bridge-block-shade',
        0.72,
      ),
      path(
        'M171 143L195 132L195 145L171 157Z M290 130L313 132L313 143L295 139Z',
        'bridge-block-light',
      ),
      path(
        'M0 240L67 220L108 228L132 213L164 224L182 240Z',
        'bridge-left-bank',
      ),
      path('M400 179L369 191L351 214L312 240H400Z', 'bridge-right-bank'),
      path('M400 204L377 208L360 240H400Z', 'bridge-bank-shade'),
      path('M103 231L119 213L141 216L150 231L129 240Z', 'bridge-left-rock'),
      path('M119 213L141 216L150 231L129 229Z', 'bridge-left-rock-light'),
      path('M310 224L330 206L353 214L359 231L336 240Z', 'bridge-right-rock'),
      path('M330 206L353 214L359 231L338 225Z', 'bridge-right-rock-light'),
      path('M218 235L248 225L275 228L254 233Z', 'bridge-water-reflection'),
    ],
  },
  development: {
    viewBox: '0 0 400 240',
    shapes: [
      path(
        'M0 240L56 178L119 149L181 101L237 126L294 71L351 89L400 48V240Z',
        'center-ridge',
      ),
      path(
        'M181 101L165 184L237 126L294 71L279 166L351 89L400 48V240H119Z',
        'center-ridge-shade',
      ),
      path(
        'M0 240L89 211L146 181L219 199L296 151L351 170L400 129V240Z',
        'center-slope',
      ),
      path('M0 240L114 231L184 204L277 214L400 184V240Z', 'center-ground'),
      path(
        'M121 199L236 139L400 169V220L300 240L121 214Z',
        'center-platform-back',
      ),
      path('M121 199L236 139L400 169L300 224Z', 'center-platform-top'),
      path('M121 199L300 224V240L121 214Z', 'center-platform-front'),
      path('M56 240L121 210L300 236L341 240Z', 'center-road'),
      // Taller posterior.
      path('M261 106L306 83L400 105L354 131Z', 'center-workshop-roof'),
      path('M261 106L354 131V174L261 149Z', 'center-workshop-front'),
      path('M354 131L400 105V149L354 174Z', 'center-workshop-side'),
      path(
        'M255 106L306 80L400 102V109L354 136L255 111Z',
        'center-workshop-eave',
      ),
      path(
        'M270 122L286 126V140L270 136Z M293 128L309 132V146L293 142Z M316 134L332 138V152L316 148Z',
        'center-workshop-windows',
      ),
      path('M368 134L384 125V141L368 150Z', 'center-workshop-side-window'),
      // Edificio principal.
      path('M174 135L229 105L296 125L240 157Z', 'center-main-roof'),
      path('M174 135L240 157V206L174 184Z', 'center-main-front'),
      path('M240 157L296 125V175L240 206Z', 'center-main-side'),
      path('M168 135L229 101L302 123V132L240 167L168 143Z', 'center-main-eave'),
      path(
        'M182 151L201 157V172L182 166Z M208 159L227 165V180L208 174Z',
        'center-main-windows',
      ),
      path(
        'M251 169L267 160V182L251 191Z M275 156L287 149V171L275 178Z',
        'center-main-side-windows',
      ),
      path('M208 179L221 183V200L208 196Z', 'center-door'),
      // Edificio auxiliar y patio.
      path('M300 173L329 155L373 168L343 188Z', 'center-annex-roof'),
      path('M300 173L343 188V219L300 204Z', 'center-annex-front'),
      path('M343 188L373 168V199L343 219Z', 'center-annex-side'),
      path(
        'M294 172L329 151L378 166V172L343 193L294 178Z',
        'center-annex-eave',
      ),
      path('M310 187L325 192V204L310 199Z', 'center-annex-window'),
      path('M221 215L249 201L285 212L258 227Z', 'center-court-top'),
      path('M221 215L258 227V233L221 221Z', 'center-court-front'),
      path('M258 227L285 212V218L258 233Z', 'center-court-side'),
      path('M400 213L379 215L351 240H400Z', 'center-field'),
      path('M400 228L382 232L378 240H400Z', 'center-field-shade'),
      path('M0 240L51 222L79 230L100 240Z', 'center-verge'),
    ],
  },
};
