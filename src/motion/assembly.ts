import { nativeSequence } from './native-sequence';
import type { SequenceOptions } from './scene';

const liftVariants = {
  lift: { distance: 140, scale: 0.965, peak: -4, offset: 0.8 },
  catalog: { distance: 60, scale: 0.98, peak: -2, offset: 0.82 },
} as const;

export function staggeredLift(
  root: HTMLElement,
  options: SequenceOptions = {},
  variant: keyof typeof liftVariants = 'lift',
) {
  const { distance, scale, peak, offset } = liftVariants[variant];
  return nativeSequence(root, variant, options, (run) => {
    const [card] = run.all('[data-scene-card]');
    const intensity = run.intensity;
    run.keyframes(
      [card ?? root],
      [
        {
          offset: 0,
          transform: `translateY(${distance * intensity}px) scale(${1 + (scale - 1) * intensity})`,
          opacity: 0,
          easing: options.ease || run.tokens.value('--editorial-ease-out'),
        },
        {
          offset,
          transform: `translateY(${peak * intensity}px) scale(1)`,
          opacity: 1,
          easing: run.tokens.value('--motion-ease-standard'),
        },
        { offset: 1, transform: 'translateY(0) scale(1)', opacity: 1 },
      ],
      0,
      1,
    );
  });
}

export function catalogLift(root: HTMLElement, options?: SequenceOptions) {
  return staggeredLift(root, options, 'catalog');
}

export function iconAssembly(root: HTMLElement, options: SequenceOptions = {}) {
  return nativeSequence(root, 'icon', options, (run) => {
    const phase = (ms: number) => ms / 830;
    const stagger =
      options.stagger ?? run.tokens.ms('--motion-stagger-icon-part');
    const ease = options.ease || run.tokens.value('--editorial-ease-out');
    run.add(
      [root],
      { opacity: [0, 1], transform: ['translateY(20px)', 'translateY(0)'] },
      0,
      phase(520),
      undefined,
      ease,
    );
    run.add(
      run.all('[data-scene-copy]'),
      { opacity: [0, 1], transform: ['translateX(9px)', 'translateX(0)'] },
      phase(330),
      phase(500),
      undefined,
      ease,
    );
    run.all<SVGElement>('[data-icon-part]').forEach((part, index) => {
      const x = index % 2 === 0 ? -5 : 5;
      const y = index % 3 === 0 ? 7 : -5;
      run.keyframes(
        [part],
        [
          {
            offset: 0,
            transform: `translate(${x}px, ${y}px) scale(.65)`,
            opacity: 0,
            easing: ease,
          },
          {
            offset: 0.76,
            transform: 'translate(0,0) scale(1.08)',
            opacity: 1,
            easing: ease,
          },
          { offset: 1, transform: 'translate(0,0) scale(1)', opacity: 1 },
        ],
        phase(120 + index * stagger),
        phase(410),
      );
    });
  });
}

export function iconHover(root: HTMLElement, options: SequenceOptions = {}) {
  return nativeSequence(root, 'icon-hover', options, (run) => {
    const stagger =
      options.stagger ?? run.tokens.ms('--motion-stagger-icon-hover-part');
    const ease = options.ease || run.tokens.value('--editorial-ease-out');
    run.all<SVGElement>('[data-icon-part]').forEach((part, index) => {
      const x = index % 2 === 0 ? -1.5 : 1.5;
      const y = index % 3 === 0 ? 2 : -1.5;
      run.keyframes(
        [part],
        [
          { offset: 0, translate: '0 0', easing: ease },
          { offset: 0.4, translate: `${x}px ${y}px`, easing: ease },
          { offset: 1, translate: '0 0' },
        ],
        0,
        1,
        () => index * stagger,
      );
    });
  });
}
