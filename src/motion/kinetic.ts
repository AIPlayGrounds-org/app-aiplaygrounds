import { nativeSequence } from './native-sequence';
import type { SequenceOptions } from './scene';
import { splitHeading } from './typography';

export function immersiveEntrance(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  return nativeSequence(root, 'kinetic', options, (run) => {
    const { all, keyframes, scale, distance, reveal, tokens } = run;
    const ease = options.ease || tokens.value('--motion-ease-kinetic-entry');
    const settle = tokens.value('--motion-ease-kinetic-settle');
    // Convert the authored track timings into fractions of the reference hero.
    const phase = (token: `--motion-${string}`) => tokens.ms(token) / 1250;
    const [heading] = all('h1');
    if (heading) {
      const words = splitHeading(run, heading, 'words');
      const interval =
        options.stagger ?? tokens.ms('--motion-stagger-kinetic-word');
      keyframes(
        words,
        [
          {
            transform: `translateY(${distance('--motion-distance-kinetic-word')}) scaleY(${scale('--motion-scale-kinetic-word')})`,
            opacity: tokens.number('--motion-opacity-kinetic-word'),
            offset: 0,
            easing: ease,
          },
          {
            transform: `translateY(${distance('--motion-distance-kinetic-overshoot')}) scaleY(${scale('--motion-scale-kinetic-settle')})`,
            opacity: 1,
            offset: 0.72,
            easing: settle,
          },
          { transform: 'translateY(0) scaleY(1)', opacity: 1, offset: 1 },
        ],
        0,
        phase('--motion-duration-kinetic-word'),
        (index) => index * interval,
      );
    }
    reveal(
      all('[data-scene-copy]'),
      'left',
      phase('--motion-delay-kinetic-copy'),
      phase('--motion-duration-kinetic-copy'),
      undefined,
      ease,
    );
    keyframes(
      all('[data-scene-actions] > *'),
      [
        {
          scale: String(scale('--motion-scale-kinetic-action')),
          opacity: tokens.number('--motion-opacity-kinetic-action'),
          offset: 0,
          easing: ease,
        },
        {
          scale: String(scale('--motion-scale-kinetic-action-settle')),
          opacity: 1,
          offset: 0.72,
          easing: settle,
        },
        { scale: '1', opacity: 1, offset: 1 },
      ],
      phase('--motion-delay-kinetic-action'),
      phase('--motion-duration-kinetic-action'),
      (index) =>
        index *
        (options.stagger ?? tokens.ms('--motion-stagger-kinetic-action')),
    );
  });
}
