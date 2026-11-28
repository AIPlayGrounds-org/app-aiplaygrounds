import { waapi } from 'animejs/waapi';
import { cssBezier } from './easing';
import { nativeSequence } from './native-sequence';
import type { SequenceOptions } from './scene';

const translationCurves = new Map<string, string>();

function travelEase(ease: string) {
  const cached = translationCurves.get(ease);
  if (cached) return cached;
  const curve = cssBezier(ease);
  if (!curve) return ease;
  // The original JS tracks interpolated both factors of calc(distance * intensity).
  const result = waapi.convertEase((time) => 1 - (1 - curve(time)) ** 2);
  translationCurves.set(ease, result);
  return result;
}

export function compositionalConvergence(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  return nativeSequence(
    root,
    'convergence',
    options,
    ({ all, reveal, add, distance, spread, tokens, ease }) => {
      const columns = tokens.optional('--motion-convergence-axis') === 'inline';
      const reversed = root.dataset.artSide === 'end';
      const introEdge = columns ? (reversed ? 'right' : 'left') : 'top';
      reveal(all('[data-scene-surface]'), 'center', 0, 0.59);
      reveal(
        all('[data-scene-title], [data-scene-copy]'),
        introEdge,
        0.12,
        0.48,
        spread('--motion-stagger-line', 0.08),
      );
      reveal(
        all('[data-scene-art]'),
        columns ? introEdge : 'bottom',
        0.23,
        0.65,
      );
      const axis = columns ? 'X' : 'Y';
      const formOffset = distance(
        '--motion-distance-card',
        columns && reversed ? -1 : 1,
      );
      // Controls keep their hit areas and focus decoration.
      const forms = all('[data-scene-form]');
      const rows = all('[data-scene-row]');
      const rowInterval =
        options.stagger ?? tokens.ms('--motion-stagger-convergence-row');
      const rowDuration =
        tokens.ms('--motion-duration-convergence-row') /
        tokens.ms('--duration-convergence');
      add(
        forms,
        {
          transform: [
            `translate${axis}(${formOffset})`,
            `translate${axis}(0px)`,
          ],
        },
        0.23,
        0.62,
        undefined,
        travelEase(ease),
      );
      add(
        rows,
        {
          transform: [
            `translateX(${distance('--motion-distance-convergence-row')})`,
            'translateX(0px)',
          ],
          opacity: [0, 1],
        },
        0.36,
        rowDuration,
        (index) => index * rowInterval,
        options.ease || tokens.value('--editorial-ease-out'),
      );
    },
  );
}
