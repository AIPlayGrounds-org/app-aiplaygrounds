import * as CookieConsent from 'vanilla-cookieconsent';
import { openingSelector, openingSettledEvent } from '../motion/opening';
import { allowMotion, motionQuery } from '../motion/preferences';

export function scheduleConsentBanner(
  deadline: number,
  preferencesOpen: () => boolean,
) {
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const hero = document.querySelector<HTMLElement>(openingSelector);
  let ready = false;
  let presented = false;
  let timer: number | undefined;

  const stopWaiting = () => {
    window.clearTimeout(timer);
    lifetime.abort();
  };
  const refresh = () => {
    if (CookieConsent.validConsent()) {
      stopWaiting();
    } else if (ready && !presented && !preferencesOpen()) {
      presented = true;
      CookieConsent.show();
    }
  };
  const settle = () => {
    ready = true;
    stopWaiting();
    refresh();
  };

  if (hero && allowMotion() && !hero.hasAttribute('data-opening-settled')) {
    const rect = hero.getBoundingClientRect();
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    if (
      rect.top < innerHeight &&
      rect.bottom > 0 &&
      navigation?.type !== 'back_forward'
    ) {
      hero.addEventListener(openingSettledEvent, settle, {
        once: true,
        signal,
      });
      matchMedia(motionQuery).addEventListener('change', settle, {
        once: true,
        signal,
      });
      window.addEventListener(
        'pageshow',
        ({ persisted }) => {
          if (persisted) settle();
        },
        { signal },
      );
      window.addEventListener(
        'pagehide',
        ({ persisted }) => {
          if (!persisted) stopWaiting();
        },
        { signal },
      );
      const limit = deadline + 7000;
      const fallback = () => {
        const playing = hero
          .getAnimations({ subtree: true })
          .some(
            (animation) =>
              animation.playState === 'running' || animation.pending,
          );
        if (playing && performance.now() < limit) {
          timer = window.setTimeout(fallback, 100);
        } else {
          settle();
        }
      };
      timer = window.setTimeout(
        fallback,
        Math.max(0, deadline - performance.now()),
      );
      return refresh;
    }
  }

  settle();
  return refresh;
}
