import { nativeSequence } from './native-sequence';
import type { SequenceOptions } from './scene';

export function landscapeAssembly(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  return nativeSequence(root, 'geo', options, (run) => {
    // Scene coordinates and phase markers are calibrated against the approved 1520 ms sequence.
    const phase = (ms: number) => ms / 1520;
    const stagger =
      options.stagger ?? run.tokens.ms('--motion-stagger-geo-layer');
    const ease = options.ease || run.tokens.value('--motion-ease-geo');
    const travel = (
      target: SVGGElement,
      x: number,
      y: number,
      delay: number,
    ) => {
      run.keyframes(
        [target],
        [
          { transform: `translate(${x}px, ${y}px)`, easing: ease },
          { transform: 'translate(0px, 0px)' },
        ],
        phase(delay),
        phase(900),
      );
    };
    const fade = (target: SVGGElement, delay: number) =>
      run.keyframes(
        [target],
        [{ opacity: 0 }, { opacity: 1 }],
        phase(delay),
        phase(225),
      );
    run.all<SVGGElement>('[data-geo-layer]').forEach((layer) => {
      const index = Number(layer.dataset.geoLayer);
      const x = (index % 2 === 0 ? 54 : -36) * run.intensity;
      const y = (34 + index * 7) * run.intensity;
      const delay = index * stagger;
      // CSS transforms of an SVG group use the group's local user coordinates.
      // The Bézier's linear x axis makes its y exactly 1 - (1 - t)^3.
      travel(layer, x, y, delay);
      fade(
        layer.querySelector<SVGGElement>('[data-geo-terrain]') ?? layer,
        delay,
      );
      const counter = layer.querySelector<SVGGElement>(
        '[data-geo-snow-counter]',
      );
      const snow = counter?.querySelector<SVGGElement>('[data-geo-snow]');
      if (counter && snow) {
        // The clip rides with its mountain. Undo that travel inside the clip
        // so both caps still follow the original, independent snow track.
        travel(counter, -x, -y, delay);
        travel(snow, 54 * run.intensity, (34 + 2 * 7) * run.intensity, 160);
        fade(snow, 160);
      }
    });
  });
}
