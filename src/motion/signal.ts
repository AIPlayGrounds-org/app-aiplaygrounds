import { sequence } from './sequence';
import type { SequenceOptions } from './scene';

const lengths = new WeakMap<SVGGeometryElement, number>();
const hoverTraces = new WeakMap<SVGGElement, object>();
const routes = new WeakMap<SVGPathElement, ReturnType<typeof measureRoute>>();

function lengthOf(path: SVGGeometryElement) {
  let length = lengths.get(path);
  if (length === undefined) {
    length = path.getTotalLength();
    lengths.set(path, length);
  }
  return length;
}

type SignalRun = Parameters<Parameters<typeof sequence>[3]>[0];

function measureRoute(path: SVGPathElement) {
  let x = 0;
  let y = 0;
  let length = 0;
  // Editorial routes use only absolute straight segments. Cache the segment
  // lengths so rendering the traveler never asks SVG to resolve live style.
  const segments = [
    ...(path.getAttribute('d') ?? '').matchAll(
      /([MHLV])(-?[\d.]+)(?:\s+(-?[\d.]+))?/g,
    ),
  ].flatMap(([, command, first, second]) => {
    const fromX = x;
    const fromY = y;
    if (command !== 'V') x = Number(first);
    if (command !== 'H') y = Number(command === 'V' ? first : second);
    const start = length;
    if (command === 'M') return [];
    const size = Math.hypot(x - fromX, y - fromY);
    length += size;
    return [
      { fromX, fromY, dx: x - fromX, dy: y - fromY, start, end: length, size },
    ];
  });
  const pointAt = (distance: number) => {
    const segment = segments.find(({ end }) => distance <= end);
    if (!segment) return { x, y };
    const progress = (distance - segment.start) / segment.size;
    return {
      x: segment.fromX + segment.dx * progress,
      y: segment.fromY + segment.dy * progress,
    };
  };
  return { length, pointAt };
}

function addTrace(
  run: SignalRun,
  start: number,
  duration: number,
  hover = false,
) {
  const [route] = run.all<SVGPathElement>('[data-signal-path]');
  const [signal] = run.all<SVGGElement>('[data-signal]');
  const [traveler] = run.all<SVGGElement>('[data-signal-traveler]');
  const [tail] = run.all<SVGPathElement>('[data-signal-trace]');
  if (!route || !signal || !traveler || !tail) return;

  const measured = routes.get(route) ?? measureRoute(route);
  routes.set(route, measured);
  const { length, pointAt } = measured;
  const state = { progress: 0 };
  let lastTrail = 0;
  if (hover) hoverTraces.set(signal, state);
  const ownsSignal = () => {
    const activeHover = hoverTraces.get(signal);
    return hover ? activeHover === state : activeHover === undefined;
  };
  const render = () => {
    if (!ownsSignal()) return;
    const progress = Math.max(0, Math.min(1, state.progress));
    const distance = length * progress;
    const opacity = Math.min(0.9, progress * 12, (1 - progress) * 12);
    signal.setAttribute('opacity', String(opacity * run.intensity));
    if (opacity === 0) return;
    const point = pointAt(distance);
    const trail = Math.min(40, distance);
    traveler.setAttribute('transform', `translate(${point.x} ${point.y})`);
    if (trail !== lastTrail || !tail.hasAttribute('stroke-dasharray')) {
      tail.setAttribute('stroke-dasharray', `${trail} ${length + 1}`);
      lastTrail = trail;
    }
    tail.setAttribute('stroke-dashoffset', String(trail - distance));
  };
  run.disposal.push(() => {
    if (!ownsSignal()) return;
    if (hover) hoverTraces.delete(signal);
    signal.setAttribute('opacity', '0');
    traveler.removeAttribute('transform');
    tail.removeAttribute('stroke-dasharray');
    tail.removeAttribute('stroke-dashoffset');
  });
  run.seekRender.push(render);
  run.timeline.add(
    state,
    {
      progress: [0, 1],
      duration,
      ease: run.tokens.value('--motion-ease-draw'),
      // The value is also painted when the catalog seeks a paused scene.
      onRender: render,
    },
    start,
  );
}

export function initiativeSignal(
  root: HTMLElement,
  options: SequenceOptions = {},
  variant: 'signal' | 'trace' = 'signal',
) {
  return sequence(
    root,
    variant,
    options,
    (run) => {
      if (variant === 'trace') {
        addTrace(run, 0, run.at(1), true);
        return;
      }
      const { all, at, reveal, prepare, timeline, tokens, disposal } = run;
      // Art cues are authored in milliseconds on a 1780 ms reference timeline.
      const phase = (ms: number) => ms / 1780;
      const time = (ms: number) => at(phase(ms));
      const linear = tokens.value('--motion-ease-draw');
      const fillEase = run.ease('--motion-ease-construct-fill');
      const translate = (
        targets: (HTMLElement | SVGElement)[],
        from: number,
        start: number,
        length: number,
      ) => {
        if (!targets.length) return;
        prepare(targets, 'transform', `translateY(${from}px)`);
        prepare(targets, 'opacity', '0');
        timeline.add(
          targets,
          {
            y: [`${from}px`, '0px'],
            opacity: [0, 1],
            duration: time(length),
          },
          time(start),
        );
      };

      translate([root], 12, 0, 350);
      const grid = all<SVGPathElement>('[data-construct-grid]');
      prepare(grid, 'opacity', '0');
      timeline.add(grid, { opacity: [0, 0.18], duration: time(240) }, 0);
      reveal(all('[data-scene-title]'), 'bottom', phase(200), phase(520));
      reveal(all('[data-scene-copy]'), 'left', phase(450), phase(600));
      translate(
        all<HTMLElement | SVGElement>(
          '[data-scene-actions] > :is([data-scene-link-text], [data-card-arrow])',
        ),
        5,
        850,
        350,
      );

      const strokes = all<SVGGeometryElement>('[data-construct-stroke]');
      const dashed = new Map(
        all<SVGElement>('[data-dashed-piece]').map((piece) => [
          piece.dataset.dashedPiece,
          piece,
        ]),
      );
      const strokeLengths = strokes.map(lengthOf);
      for (const [index, stroke] of strokes.entries()) {
        const length = strokeLengths[index];
        const piece = dashed.get(stroke.dataset.dashMask);
        if (piece) {
          // Reveal through a second stroke without changing the real dash rhythm.
          piece.setAttribute('mask', `url(#${stroke.dataset.dashMask})`);
          disposal.push(() => piece.removeAttribute('mask'));
        }
        prepare([stroke], 'stroke-dasharray', `${length} ${length + 1}`);
        prepare([stroke], 'stroke-dashoffset', String(length));
        timeline.add(
          stroke,
          {
            strokeDashoffset: [length, 0],
            duration: time(Number(stroke.dataset.constructStroke)),
            ease: linear,
            ...(!options.manual &&
              piece && {
                onComplete: () => piece.removeAttribute('mask'),
              }),
          },
          time(Number(stroke.dataset.constructStart)),
        );
      }
      for (const fill of all<SVGElement>('[data-construct-fill]')) {
        prepare([fill], 'fill-opacity', '0');
        timeline.add(
          fill,
          {
            fillOpacity: [0, Number(fill.dataset.constructFill)],
            duration: time(180),
            ease: fillEase,
          },
          time(Number(fill.dataset.constructStart)),
        );
      }
      addTrace(run, time(180), time(1450));
    },
    '--editorial-ease-out',
  );
}
