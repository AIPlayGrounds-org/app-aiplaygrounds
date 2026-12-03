import { privacyTerrain } from '../../assets/privacy-terrain';
import { geoFill } from './geo-editorial-landscapes';

interface GeoSurface {
  d: string;
  fill: string;
  opacity?: number;
  stroke?: string;
  'stroke-width'?: number;
  'stroke-linecap'?: 'round';
}

const surface = (d: string, tone: string, opacity = 1): GeoSurface => ({
  d,
  fill: geoFill(tone),
  opacity,
});

// Keep this rear crest behind the front slope once the two layers settle.
const rearCrest = '389 62';
const rearPeak = `M0 327L91 255L164 237L240 128L306 180L${rearCrest}L437 122L532 16L640 115V340H0Z`;
const mainPeak = 'M90 340L202 245L281 207L392 39L482 168L549 116L640 201V340Z';
// Intersections on (281,207)→(392,39) at y=104 and (392,39)→(482,168) at y=107.
const snowLeft = 392 - (65 * 111) / 168;
const snowRight = 392 + (68 * 90) / 129;
export const researchSnow = [
  {
    silhouette: rearPeak,
    // Overdraw the upper contour; the moving silhouette clips the snow to both slopes.
    shapes: [surface('M532 8L484 69L515 59L530 83L549 55L591 70Z', 'snow')],
  },
  {
    silhouette: mainPeak,
    shapes: [
      // The lighter base continues underneath the folded face to avoid a seam.
      surface(
        `M392 39L${snowLeft} 104L376 97L389 123L408 89L428 103L${snowRight} 107Z`,
        'snow',
      ),
      surface(`M392 39L408 89L428 103L${snowRight} 107Z`, 'research-2'),
    ],
  },
] as const;

export const compactHeroArt = {
  privacy: privacyTerrain,
  construction: [
    [
      surface(
        'M0 340L55 283L146 212L229 169L296 185L385 107L463 72L535 95L640 36V340Z',
        'labs-1',
      ),
      surface(
        'M0 340L146 212L229 169L203 253L296 185L385 107L357 227L463 72L535 95L503 191L640 36V340Z',
        'labs-2',
      ),
    ],
    [
      surface(
        'M0 340L95 303L190 264L287 191L366 150L431 158L501 229L640 145V340Z',
        'labs-3',
      ),
      surface(
        'M287 191L366 150L431 158L501 229L409 214L344 249L252 280Z',
        'labs-4',
      ),
    ],
    [
      surface(
        'M0 340L113 309L207 321L298 278L371 232L457 244L535 206L640 228V340Z',
        'labs-4',
      ),
      surface(
        'M371 232L457 244L535 206L640 228V340L496 321L401 295Z',
        'labs-5',
        0.77,
      ),
    ],
    [surface('M0 340L171 330L284 308L380 321L496 302L640 315V340Z', 'labs-3')],
  ],
  exploration: [
    [
      surface(rearPeak, 'research-1'),
      surface(
        `M${rearCrest}L345 220L437 122L532 16L495 230L640 115V340H240Z`,
        'research-2',
      ),
    ],
    [
      surface(mainPeak, 'research-3'),
      surface(
        'M392 39L365 180L281 207L202 245L90 340H366L441 235L482 168Z',
        'research-4',
      ),
      surface('M392 39L482 168L441 235L365 180Z', 'research-5'),
    ],
    [
      surface(
        'M0 340L150 307L252 273L316 297L398 254L480 290L567 233L640 262V340Z',
        'research-4',
      ),
      surface('M398 254L480 290L436 340H316Z', 'research-5'),
      surface('M567 233L640 262V340H436L480 290Z', 'research-5', 0.65),
    ],
  ],
  convergence: [
    [
      surface(
        'M0 267L88 198L167 142L223 159L294 93L353 130L415 65L490 116L561 37L640 93V340H0Z',
        'team-1',
      ),
      surface(
        'M294 93L267 201L353 130L415 65L389 214L490 116L561 37L544 198L640 93V340H0Z',
        'team-2',
      ),
    ],
    [
      surface(
        'M0 340L77 253L180 208L241 226L304 187L380 221L465 177L542 199L640 143V340Z',
        'team-3',
      ),
      surface(
        'M0 340L77 253L180 208L156 290L241 226L304 187L280 264L380 221L465 177L435 255L542 199L640 143V340Z',
        'team-4',
        0.53,
      ),
    ],
    [
      surface(
        'M0 340L107 297L183 285L250 258L342 247L418 254L490 242L555 257L640 247V340Z',
        'lagoon',
      ),
      surface(
        'M152 306L236 276L342 256L418 266L490 252L568 267L640 258V340H47Z',
        'lagoon-depth',
        0.73,
      ),
    ],
    [
      surface('M0 340L78 306L161 319L218 340Z', 'team-4'),
      surface('M640 237L587 266L548 305L469 340H640Z', 'team-4'),
      surface('M640 266L598 287L572 320L535 340H640Z', 'team-5'),
    ],
    [
      surface(
        'M253 301L367 287L479 290L446 296L334 298Z',
        'lagoon-reflection',
        0.65,
      ),
      surface(
        'M197 321L294 313L406 318L379 324L276 325Z',
        'lagoon-reflection',
        0.55,
      ),
    ],
  ],
  connection: [
    [
      surface(
        'M0 177L117 155L231 163L343 123L484 145L640 91V340H0Z',
        'coastal-air',
      ),
      surface(
        'M0 210L123 198L242 216L391 177L518 186L640 151V340H0Z',
        'coastal-water',
      ),
      surface(
        'M0 274L155 250L284 275L420 237L546 258L640 216V340H0Z',
        'coastal-depth',
      ),
    ],
    [
      surface(
        'M78 272L139 209L202 187L257 216L294 268L204 286L139 284Z',
        'community-2',
      ),
      surface('M139 209L202 187L257 216L223 250L179 257Z', 'community-3'),
      surface('M223 250L257 216L294 268L204 286Z', 'community-4'),
    ],
    [
      surface(
        'M345 197L393 145L446 153L488 195L435 211L377 215Z',
        'community-2',
      ),
      surface('M393 145L446 153L488 195L435 211L420 176Z', 'community-4', 0.75),
    ],
    [
      surface(
        'M287 340L365 287L438 274L488 230L552 202L590 144L640 124V340Z',
        'community-3',
      ),
      surface(
        'M365 287L438 274L488 230L552 202L590 144L640 124V184L568 239L501 264L451 305L398 320Z',
        'community-4',
      ),
      surface('M398 340L451 305L501 264L568 239L640 184V340Z', 'community-5'),
      surface(
        'M282 340L365 287L438 274L488 230L552 202L590 144L640 124L640 130L595 152L557 208L494 236L444 280L370 294L302 340Z',
        'coastal-shore',
      ),
    ],
    [
      surface(
        'M52 306L151 300L214 306L167 310L93 310Z',
        'community-surface',
        0.7,
      ),
      surface(
        'M311 235L365 230L422 234L389 239L334 239Z',
        'community-surface',
        0.75,
      ),
    ],
  ],
} satisfies Record<string, GeoSurface[][]>;

export type CompactHeroVariant = keyof typeof compactHeroArt;

// Wide, shallow frame: the contours end at the baseline instead of at the
// right edge of the SVG. Overdraw at the left and bottom keeps those anchors
// joined to the CTA while the planes travel into place.
export const subscriptionValley = [
  [
    surface(
      'M-70 83L42 69L122 28L177 14L229 47L282 63L324 93L380 91L441 44L483 61L542 106L588 115L644 137L708 146L760 156L788 160L738 178H-70Z',
      'coastal-air',
    ),
    surface(
      'M441 44L483 61L542 106L588 115L644 137L708 146L661 144L612 136L559 132L504 108Z',
      'coastal-water',
    ),
  ],
  [
    surface(
      'M-70 97L16 87L75 53L119 63L177 14L218 67L270 91L326 114L389 128L457 134L496 148L543 160L509 176H-70Z',
      'community-2',
    ),
    surface(
      'M177 14L218 67L270 91L326 114L389 128L337 130L274 114L204 91L155 82L180 50Z',
      'community-3',
    ),
  ],
  [
    surface(
      'M246 153L319 119L368 115L425 70L461 85L509 121L562 127L607 142L666 148L710 160L673 177H268Z',
      'coastal-depth',
    ),
    surface(
      'M425 70L461 85L509 121L562 127L607 142L546 143L492 134L458 115L421 102Z',
      'community-3',
    ),
  ],
  [
    surface(
      'M-70 97L25 82L83 104L139 91L191 113L238 123L282 144L341 154L363 160L332 182H-70Z',
      'community-4',
    ),
    surface(
      'M-70 134L25 82L83 104L139 91L116 121L174 138L239 146L278 160L244 180H-70Z',
      'community-5',
    ),
  ],
  [
    surface(
      'M-70 150L36 136L117 144L190 138L255 145L325 125L381 119L424 126L466 140L532 143L588 154L637 160L599 178H-70Z',
      'community-3',
    ),
    surface(
      'M88 174L163 151L233 148L299 148L355 136L342 131L381 121L356 132L372 138L300 155L234 156L181 162L150 174Z',
      'coastal-shore',
    ),
  ],
] satisfies GeoSurface[][];
