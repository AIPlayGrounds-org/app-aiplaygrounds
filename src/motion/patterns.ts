import type { SequenceName, SequenceOptions, SequencePlayback } from './scene';

export type Pattern = (
  root: HTMLElement,
  options?: SequenceOptions,
) => SequencePlayback;

export const patterns: Record<SequenceName, () => Promise<Pattern>> = {
  kinetic: () =>
    import('./kinetic').then(({ immersiveEntrance }) => immersiveEntrance),
  lift: () => import('./assembly').then(({ staggeredLift }) => staggeredLift),
  catalog: () => import('./assembly').then(({ catalogLift }) => catalogLift),
  icon: () => import('./assembly').then(({ iconAssembly }) => iconAssembly),
  'icon-hover': () => import('./assembly').then(({ iconHover }) => iconHover),
  cinematic: () =>
    import('./editorial').then(({ cinematicReveal }) => cinematicReveal),
  sweep: () =>
    import('./editorial').then(({ horizontalSweep }) => horizontalSweep),
  editorial: () =>
    import('./editorial').then(({ editorialStagger }) => editorialStagger),
  portrait: () =>
    import('./editorial').then(({ portraitReveal }) => portraitReveal),
  horizon: () =>
    import('./editorial').then(({ risingHorizon }) => risingHorizon),
  geo: () =>
    import('./hero').then(({ landscapeAssembly }) => landscapeAssembly),
  metrics: () => import('./metrics').then(({ rollingDigits }) => rollingDigits),
  narrative: () =>
    import('./narrative').then(({ narrativeFlow }) => narrativeFlow),
  organic: () =>
    import('./organic-reveal').then(({ organicReveal }) => organicReveal),
  convergence: () =>
    import('./convergence').then(
      ({ compositionalConvergence }) => compositionalConvergence,
    ),
  signal: () =>
    import('./signal').then(({ initiativeSignal }) => initiativeSignal),
  trace: () =>
    import('./signal').then(
      ({ initiativeSignal }) =>
        (root, options) =>
          initiativeSignal(root, options, 'trace'),
    ),
};
