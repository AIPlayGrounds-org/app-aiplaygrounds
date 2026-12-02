import { allowMotion, motionLifetime, motionQuery } from './preferences';
import { bindSceneInterruption, bindTraceTriggers } from './interactions';
import { openingSelector, openingSettledEvent } from './opening';
import { patterns, type Pattern } from './patterns';
import { groupDelay, motionTokens } from './tokens';
import type { SequenceName, SequencePlayback } from './scene';

const roots = [
  ...document.querySelectorAll<HTMLElement>('[data-scene]'),
].filter((root) => !root.closest('[data-motion-manual]'));
const pending = new Set(roots);
const loading = new Set<HTMLElement>();
const active = new Map<HTMLElement, SequencePlayback>();
const traces = new Map<HTMLElement, SequencePlayback>();
const requests = new Map<HTMLElement, symbol>();
const modules = new Map<SequenceName, Promise<Pattern>>();
const ready = new Map<SequenceName, Pattern>();
let observer: IntersectionObserver | undefined;
let beforeFirstPlay = true;
const entryRatio = 0.2;
const load = (name: SequenceName) => {
  let job = modules.get(name);
  if (!job) {
    job = patterns[name]()
      .then((pattern) => {
        ready.set(name, pattern);
        return pattern;
      })
      .catch((error: unknown) => {
        modules.delete(name);
        throw error;
      });
    modules.set(name, job);
  }
  return job;
};
const historyTraversal = performance
  .getEntriesByType('navigation')
  .some((entry) => 'type' in entry && entry.type === 'back_forward');
const opening = (root: HTMLElement) => root.matches(openingSelector);
const legacy = (name?: string) =>
  name === 'metrics' ||
  name === 'narrative' ||
  name === 'organic' ||
  name === 'convergence';

const finish = (root: HTMLElement) => {
  root.removeAttribute('data-opening-pending');
  root.removeAttribute('data-scene-waiting');
  pending.delete(root);
  loading.delete(root);
  active.get(root)?.revert();
  active.delete(root);
  if (!traces.has(root)) observer?.unobserve(root);
  if (opening(root) && !root.hasAttribute('data-opening-settled')) {
    root.setAttribute('data-opening-settled', '');
    root.dispatchEvent(new Event(openingSettledEvent));
  }
};
const stopTrace = (root: HTMLElement) => {
  traces.get(root)?.revert();
  traces.delete(root);
  if (!pending.has(root) && !active.has(root)) observer?.unobserve(root);
};
const clear = () => {
  for (const root of [...active.keys(), ...loading]) finish(root);
  for (const root of pending) root.removeAttribute('data-scene-waiting');
  for (const root of traces.keys()) stopTrace(root);
  requests.clear();
};
const { signal } = motionLifetime(() => {
  observer?.disconnect();
  clear();
});
const visible = (root: HTMLElement) => {
  const rect = root.getBoundingClientRect();
  return rect.top <= innerHeight && rect.bottom >= 0 && rect.height > 0;
};
const play = async (
  root: HTMLElement,
  position: number,
  entered = performance.now(),
) => {
  if (!allowMotion() || !pending.delete(root)) return;
  if (root.matches(':focus-within') || !visible(root)) {
    finish(root);
    return;
  }
  loading.add(root);
  let deadline: number | undefined;
  try {
    const name = root.dataset.scene as SequenceName;
    if (
      opening(root) &&
      !root.hasAttribute('data-opening-pending') &&
      (name === 'kinetic' || root.hasAttribute('data-opening-expired'))
    ) {
      finish(root);
      return;
    }
    const delay = position ? groupDelay(root, position) : 0;
    const budget = motionTokens(root).ms(
      opening(root)
        ? '--motion-delay-opening-max'
        : '--motion-delay-entry-load-max',
    );
    let pattern = ready.get(name);
    if (!pattern) {
      deadline = window.setTimeout(
        () => finish(root),
        Math.max(0, budget - (performance.now() - entered)),
      );
      pattern = await load(name);
    }
    if (!loading.has(root) || !allowMotion() || !visible(root)) {
      finish(root);
      return;
    }
    if (
      performance.now() - entered > budget ||
      root.hasAttribute('data-opening-expired')
    ) {
      finish(root);
      return;
    }
    active.set(
      root,
      pattern(root, {
        delay,
        onComplete: () => finish(root),
      }),
    );
    root.removeAttribute('data-opening-pending');
    root.removeAttribute('data-scene-waiting');
  } catch {
    finish(root);
  } finally {
    window.clearTimeout(deadline);
    loading.delete(root);
  }
};
const trace = async (root: HTMLElement, name: 'trace' | 'icon-hover') => {
  if (!allowMotion() || !visible(root) || loading.has(root)) return;
  if (pending.has(root)) return;
  stopTrace(root);
  const request = Symbol();
  requests.set(root, request);
  try {
    const tracePattern = ready.get(name) ?? (await load(name));
    if (requests.get(root) !== request || !allowMotion() || !visible(root))
      return;
    traces.set(root, tracePattern(root, { onComplete: () => stopTrace(root) }));
    observer?.observe(root);
  } finally {
    if (requests.get(root) === request) requests.delete(root);
  }
};

if (roots.length && 'IntersectionObserver' in window) {
  document.addEventListener(
    'motion:settle',
    (event) => {
      if (!(event.target instanceof Element)) return;
      for (const root of event.target.querySelectorAll<HTMLElement>(
        '[data-scene]',
      )) {
        finish(root);
        stopTrace(root);
        requests.delete(root);
      }
    },
    { signal },
  );
  observer = new IntersectionObserver(
    (entries) => {
      const batch = new Map<Element, number>();
      for (const {
        target,
        isIntersecting,
        intersectionRatio,
        boundingClientRect,
        time,
      } of entries) {
        if (!(target instanceof HTMLElement)) continue;
        if (!isIntersecting) {
          if (loading.has(target) || active.has(target)) finish(target);
          if (traces.has(target)) stopTrace(target);
          continue;
        }
        if (!pending.has(target)) continue;
        const name = target.dataset.scene as SequenceName;
        if (intersectionRatio < entryRatio) {
          // Warm the module at the viewport edge before an entrance can start.
          void load(name).catch(() => {});
          continue;
        }
        if (
          boundingClientRect.top < 0 &&
          (legacy(name) || name === 'horizon')
        ) {
          finish(target);
          continue;
        }
        const group = target.closest('[data-scene-group]');
        const position = group ? (batch.get(group) ?? 0) : 0;
        if (group) batch.set(group, position + 1);
        void play(target, position, time);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: [0, entryRatio] },
  );
  for (const root of roots) {
    bindSceneInterruption(root, () => finish(root), signal);
    const name = root.dataset.scene;
    if (name === 'signal' || name === 'icon') {
      bindTraceTriggers(
        root,
        () =>
          void trace(root, name === 'signal' ? 'trace' : 'icon-hover').catch(
            () => {},
          ),
        signal,
      );
      root.addEventListener('pointerleave', () => requests.delete(root), {
        signal,
        passive: true,
      });
    }
  }
  const observePending = () => {
    const initial = beforeFirstPlay && !historyTraversal;
    beforeFirstPlay = false;
    if (!allowMotion()) return;
    const preflight = document.documentElement.hasAttribute(
      'data-scene-preflight',
    );
    const waiting: HTMLElement[] = [];
    // Match the observer's percentage bottom margin, which resolves against
    // the viewport width. An edge that's just peeking in has not entered yet.
    const entryBottom =
      innerHeight - document.documentElement.clientWidth * 0.08;
    for (const root of pending) {
      const name = root.dataset.scene;
      const rect = root.getBoundingClientRect();
      const inViewport =
        rect.top < innerHeight && rect.bottom > 0 && rect.height > 0;
      const entered =
        inViewport &&
        Math.min(rect.bottom, entryBottom) - Math.max(0, rect.top) >=
          rect.height * entryRatio;
      if (opening(root) && inViewport) {
        if (initial) {
          observer?.observe(root);
          void play(root, 0);
        } else finish(root);
      } else if (
        (!initial && inViewport) ||
        (initial && entered && !legacy(name) && !preflight)
      ) {
        // A visible surface that was never prepared must not flash back to its start.
        finish(root);
      } else {
        if (!legacy(name) && !opening(root)) waiting.push(root);
        observer?.observe(root);
      }
    }
    for (const root of waiting) root.setAttribute('data-scene-waiting', '');
    document.documentElement.removeAttribute('data-scene-preflight');
  };
  window.addEventListener(
    'resize',
    () => {
      clear();
      observePending();
    },
    { signal },
  );
  window.addEventListener(
    'pageshow',
    ({ persisted }) => {
      if (persisted) observePending();
    },
    { signal },
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (!document.hidden) observePending();
    },
    { signal },
  );
  matchMedia(motionQuery).addEventListener('change', observePending, {
    signal,
  });
  if (historyTraversal && document.readyState !== 'complete') {
    // Scroll restoration can follow module execution on a non-cached history traversal.
    window.addEventListener(
      'pageshow',
      () => requestAnimationFrame(observePending),
      {
        once: true,
        signal,
      },
    );
  } else observePending();
}
