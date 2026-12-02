import { nativeSequence } from './native-sequence';
import type { SequenceOptions } from './scene';

// Phase markers are authored in milliseconds against these approved reference timelines.
const referenceDuration = {
  cinematic: 1500,
  sweep: 1410,
  editorial: 560,
  portrait: 1170,
  horizon: 1450,
} as const;

function editorialSequence(
  root: HTMLElement,
  name: keyof typeof referenceDuration,
  options: SequenceOptions,
  build: (
    run: Parameters<typeof nativeSequence>[3] extends (run: infer Run) => void
      ? Run
      : never,
    phase: (ms: number) => number,
    ease: string,
  ) => void,
) {
  return nativeSequence(root, name, options, (run) => {
    build(
      run,
      (ms) => ms / referenceDuration[name],
      options.ease || run.tokens.value('--editorial-ease-out'),
    );
  });
}

const fadeTravel = (axis: 'X' | 'Y', distance: number) => ({
  opacity: [0, 1],
  transform: [`translate${axis}(${distance}px)`, `translate${axis}(0)`],
});

export function cinematicReveal(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  return editorialSequence(root, 'cinematic', options, (run, phase, ease) => {
    const radius = run.tokens.length('--motion-radius-reveal');
    run.add(
      [root],
      {
        clipPath: [
          `inset(100% 0 0 0 round ${radius})`,
          `inset(0 0 0 0 round ${radius})`,
        ],
      },
      0,
      phase(1050),
      undefined,
      ease,
    );
    run.add(
      run.all('[data-scene-art]'),
      {
        transform: ['translateY(12px) scale(1.20)', 'translateY(0) scale(1)'],
      },
      0,
      phase(1500),
      undefined,
      ease,
    );
    run.keyframes(
      run.all('[data-scene-copy]'),
      [
        { offset: 0, transform: 'translateY(115%)', easing: ease },
        { offset: 0.84, transform: 'translateY(-3px)', easing: ease },
        { offset: 1, transform: 'translateY(0)' },
      ],
      phase(430),
      phase(780),
    );
  });
}

export function horizontalSweep(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  return editorialSequence(root, 'sweep', options, (run, phase, ease) => {
    const stagger =
      options.stagger ?? run.tokens.ms('--motion-stagger-sweep-part');
    const radius = run.tokens.length('--motion-radius-reveal');
    run.add(
      [root],
      {
        clipPath: [
          `inset(0 100% 0 0 round ${radius})`,
          `inset(0 0 0 0 round ${radius})`,
        ],
      },
      0,
      phase(1150),
      undefined,
      options.ease || run.tokens.value('--motion-ease-sweep'),
    );
    run.add(
      run.all('[data-scene-art]'),
      {
        transform: ['scale(1.11) translateX(-18px)', 'scale(1) translateX(0)'],
      },
      0,
      phase(1250),
      undefined,
      ease,
    );
    run.all('[data-sweep-part]').forEach((part) => {
      run.add(
        [part],
        {
          clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'],
          transform: ['translateX(12px)', 'translateX(0)'],
        },
        phase(380 + Number(part.dataset.sweepPart) * stagger),
        phase(690),
        undefined,
        ease,
      );
    });
  });
}

export function editorialStagger(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  return editorialSequence(root, 'editorial', options, (run, phase, ease) => {
    const [row] = run.all('[data-scene-card]');
    run.add([row ?? root], fadeTravel('Y', 24), 0, 1, undefined, ease);
    run.add(
      run.all('[data-scene-divider]'),
      { transform: ['scaleX(0)', 'scaleX(1)'] },
      phase(120),
      phase(420),
      undefined,
      ease,
    );
  });
}

const portraitVariants = {
  vertical: {
    mask: 'bottom',
    maskTime: 880,
    scaleTime: 1100,
    axis: 'Y',
    copyStart: 350,
  },
  horizontal: {
    mask: 'left',
    maskTime: 650,
    scaleTime: 800,
    axis: 'X',
    copyStart: 180,
  },
} as const;

export function portraitReveal(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  const variant =
    root.dataset.portrait === 'vertical' ? 'vertical' : 'horizontal';
  const { mask, maskTime, scaleTime, axis, copyStart } =
    portraitVariants[variant];
  return editorialSequence(root, 'portrait', options, (run, phase, ease) => {
    run.add([root], fadeTravel('Y', 18), 0, phase(480), undefined, ease);
    run.reveal(
      run.all('[data-portrait-mask]'),
      mask,
      phase(70),
      phase(maskTime),
      undefined,
      ease,
    );
    run.add(
      run.all('[data-scene-art]'),
      { transform: ['scale(1.065)', 'scale(1)'] },
      phase(70),
      phase(scaleTime),
      undefined,
      ease,
    );
    run.add(
      run.all('[data-scene-copy]'),
      fadeTravel(axis, 12),
      phase(copyStart),
      phase(520),
      undefined,
      ease,
    );
  });
}

export function risingHorizon(
  root: HTMLElement,
  options: SequenceOptions = {},
) {
  return editorialSequence(root, 'horizon', options, (run, phase, ease) => {
    const identityStagger =
      options.stagger ?? run.tokens.ms('--motion-stagger-editorial');
    const navStagger =
      options.stagger ?? run.tokens.ms('--motion-stagger-horizon-nav');
    run.add(
      run.all('[data-scene-art]'),
      {
        clipPath: ['inset(100% 0 0 0)', 'inset(0 0 0 0)'],
        transform: ['translateY(45px) scale(1.035)', 'translateY(0) scale(1)'],
        opacity: [0.15, 1],
      },
      0,
      1,
      undefined,
      ease,
    );
    run.add(
      run.all('[data-footer-identity] > *'),
      fadeTravel('Y', 16),
      phase(250),
      phase(650),
      (index) => run.at(phase(index * identityStagger)),
      ease,
    );
    run.add(
      run.all('[data-footer-nav] > *'),
      fadeTravel('Y', 16),
      phase(450),
      phase(650),
      (index) => run.at(phase(index * navStagger)),
      ease,
    );
  });
}
