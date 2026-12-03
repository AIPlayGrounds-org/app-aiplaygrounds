// Original SVG paths in paint order: far water, near water and reflections,
// cliff silhouettes and upper shelves, lower shelves, foreground rocks and foam.
export const privacyTerrain = [
  [
    { d: 'M0 218 H600 V315 H0Z', fill: 'var(--geo-privacy-1)' },
    { d: 'M0 237 H600 V315 H0Z', fill: 'var(--geo-privacy-2)' },
    {
      d: 'M0 265 Q143 248 286 259 Q426 269 600 249 V315 H0Z',
      fill: 'var(--geo-privacy-3)',
    },
  ],
  [
    {
      d: 'M0 293 Q150 273 283 286 Q425 295 600 269 V315 H0Z',
      fill: 'var(--geo-privacy-4)',
    },
    {
      d: 'M198 249 L315 244 L362 249 L267 252Z M249 274 L407 269 L444 274 L331 279Z M160 305 L312 295 L382 302 L274 309Z',
      fill: 'var(--geo-privacy-5)',
    },
  ],
  [
    {
      d: 'M0 173 L61 165 L128 172 L177 166 L231 186 L252 205 L213 224 L181 267 L149 290 L0 315Z',
      fill: 'var(--geo-privacy-6)',
    },
    {
      d: 'M0 173 L61 165 L128 172 L177 166 L231 186 L252 205 L198 212 L145 197 L80 203 L0 194Z',
      fill: 'var(--geo-privacy-7)',
    },
    {
      d: 'M0 194 L80 203 L145 197 L198 212 L252 205 L213 224 L180 229 L135 218 L69 230 L0 218Z',
      fill: 'var(--geo-privacy-8)',
    },
    {
      d: 'M0 218 L69 230 L135 218 L180 229 L213 224 L195 249 L167 249 L119 239 L58 249 L0 239Z',
      fill: 'var(--geo-privacy-9)',
    },
    {
      d: 'M0 239 L58 249 L119 239 L167 249 L195 249 L181 267 L149 279 L112 270 L55 283 L0 272Z',
      fill: 'var(--geo-privacy-10)',
    },
    {
      d: 'M0 272 L55 283 L112 270 L149 279 L181 267 L149 290 L89 303 L0 315Z',
      fill: 'var(--geo-privacy-11)',
    },
    {
      d: 'M80 203 L69 230 L58 249 L55 283 L42 305 L0 315 V194Z',
      fill: 'var(--geo-privacy-12)',
      opacity: 0.45,
    },
    {
      d: 'M145 197 L135 218 L119 239 L112 270 L89 303 L149 290 L181 267 L213 224 L252 205 L198 212Z',
      fill: 'var(--geo-privacy-13)',
      opacity: 0.23,
    },
    {
      d: 'M600 189 L555 181 L509 191 L465 188 L417 213 L393 228 L425 252 L462 280 L600 302Z',
      fill: 'var(--geo-privacy-14)',
    },
    {
      d: 'M600 189 L555 181 L509 191 L465 188 L417 213 L393 228 L454 229 L513 214 L558 219 L600 212Z',
      fill: 'var(--geo-privacy-15)',
    },
    {
      d: 'M600 212 L558 219 L513 214 L454 229 L393 228 L425 252 L474 247 L520 238 L566 243 L600 233Z',
      fill: 'var(--geo-privacy-16)',
    },
  ],
  [
    {
      d: 'M600 233 L566 243 L520 238 L474 247 L425 252 L443 266 L482 261 L527 256 L573 268 L600 258Z',
      fill: 'var(--geo-privacy-17)',
    },
    {
      d: 'M600 258 L573 268 L527 256 L482 261 L443 266 L462 280 L523 290 L600 302Z',
      fill: 'var(--geo-privacy-18)',
    },
    {
      d: 'M558 219 L566 243 L573 268 L600 284 V212Z',
      fill: 'var(--geo-privacy-19)',
      opacity: 0.45,
    },
  ],
  [
    {
      d: 'M0 315 L95 298 L149 290 L179 304 L206 315Z M600 302 L523 290 L490 303 L470 315 H600Z',
      fill: 'var(--geo-privacy-20)',
    },
    {
      d: 'M174 289 L199 270 L221 272 L237 289 L216 300Z',
      fill: 'var(--geo-privacy-21)',
    },
    {
      d: 'M199 270 L221 272 L237 289 L209 283Z',
      fill: 'var(--geo-privacy-22)',
    },
    {
      d: 'M402 297 L425 281 L450 288 L461 305 L424 310Z',
      fill: 'var(--geo-privacy-23)',
    },
    {
      d: 'M425 281 L450 288 L461 305 L435 296Z',
      fill: 'var(--geo-privacy-22)',
    },
    {
      d: 'M188 258 Q211 249 235 257 M373 289 Q395 284 417 288 M229 311 Q271 306 309 310',
      fill: 'none',
      stroke: 'var(--geo-privacy-24)',
      'stroke-width': 2.5,
      'stroke-linecap': 'round' as const,
    },
  ],
];
