import * as CookieConsent from 'vanilla-cookieconsent';
import type { CookieConsentConfig } from 'vanilla-cookieconsent';

import {
  consentCookie,
  consentDays,
  cookieCategories,
} from '../data/cookie-inventory';

export { consentCookie };
export const consentRevision = 1;

const categorySections = Object.entries(cookieCategories).map(
  ([linkedCategory, { title, description, services }]) => ({
    title,
    description,
    linkedCategory,
    cookieTable: {
      headers: { service: 'Servicios' },
      body: services.map(({ name, provider, purpose, storage, duration }) => ({
        // CookieConsent renders this table cell as HTML. All strings come from
        // the static inventory shared with the privacy policy.
        service: `<details><summary>${name} · ${provider}</summary><p>${purpose}</p>${
          storage.length
            ? `<p>${storage.map((entry) => `<code>${entry}</code>`).join(', ')}</p>`
            : ''
        }<p>${duration}</p></details>`,
      })),
    },
  }),
);

export function consentConfig(): CookieConsentConfig {
  return {
    mode: 'opt-in',
    autoShow: false,
    revision: consentRevision,
    manageScriptTags: false,
    onConsent: updateLauncher,
    onModalReady: ({ modalName, modal }) => {
      if (modalName === 'consentModal') prepareBanner(modal);
    },
    disablePageInteraction: false,
    cookie: {
      name: consentCookie,
      domain: '',
      path: '/',
      expiresAfterDays: consentDays,
      sameSite: 'Lax',
      secure: true,
    },
    guiOptions: {
      consentModal: {
        layout: 'cloud inline',
        position: 'bottom left',
        equalWeightButtons: true,
      },
      preferencesModal: { layout: 'box', equalWeightButtons: true },
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      analytics: {},
    },
    language: {
      default: 'es',
      translations: {
        es: {
          consentModal: {
            title: 'Cookies y privacidad',
            description:
              'Utilizamos tecnologías necesarias para el funcionamiento del sitio. Con tu autorización, medimos visitas y grabamos sesiones de navegación para mejorar tu experiencia.',
            acceptAllBtn: 'Aceptar todo',
            acceptNecessaryBtn: 'Rechazar opcionales',
            showPreferencesBtn: 'Configurar preferencias',
            footer: '<a href="/privacidad/">Política de privacidad</a>',
          },
          preferencesModal: {
            title: 'Preferencias de cookies',
            acceptAllBtn: 'Aceptar todo',
            acceptNecessaryBtn: 'Rechazar opcionales',
            savePreferencesBtn: 'Guardar preferencias',
            closeIconLabel: 'Cerrar preferencias',
            sections: [
              {
                description:
                  'Puedes cambiar tu elección en cualquier momento. Consulta la <a href="/privacidad/">política de privacidad</a>.',
              },
              ...categorySections,
            ],
          },
        },
      },
    },
  };
}

export function enableConsentControls() {
  for (const control of document.querySelectorAll<HTMLButtonElement>(
    '[data-cookie-action]',
  )) {
    control.addEventListener('click', () => {
      if (control.dataset.cookieAction === 'banner') CookieConsent.show(true);
      else {
        control.focus({ preventScroll: true });
        CookieConsent.showPreferences();
      }
    });
    control.hidden = false;
  }
}

function updateLauncher() {
  const launcher = document.querySelector<HTMLElement>(
    '[data-cookie-launcher]',
  );
  if (launcher) launcher.hidden = !CookieConsent.validConsent();
}

// CookieConsent 3.2.1 focuses and loops Tab in the consent region even with
// disablePageInteraction off. Keep browser tab order for this region only.
function prepareBanner(banner: HTMLElement) {
  banner.removeAttribute('tabindex');
  document.addEventListener(
    'keydown',
    (event) => {
      if (
        event.key === 'Tab' &&
        event.target instanceof Node &&
        banner.contains(event.target)
      ) {
        event.stopPropagation();
      }
    },
    { capture: true },
  );

  document.addEventListener('focusin', ({ target }) => {
    if (
      !(target instanceof HTMLElement) ||
      target === document.body ||
      target.closest('#cc-main') ||
      banner.getAttribute('aria-hidden') === 'true'
    )
      return;
    requestAnimationFrame(() => {
      if (
        document.activeElement !== target ||
        !target.matches(':focus-visible') ||
        banner.getAttribute('aria-hidden') === 'true'
      )
        return;
      banner.style.removeProperty('--banner-focus-clearance');
      const overlapsBanner = () => {
        const popup = banner.getBoundingClientRect();
        const control = target.getBoundingClientRect();
        return (
          control.right > popup.left &&
          control.left < popup.right &&
          control.bottom > banner.offsetTop &&
          control.top < popup.bottom
        );
      };
      if (!overlapsBanner()) return;
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
      // Near the end of the page there may be no remaining scroll space.
      // Lift the floating notice above the focused control without reflow.
      if (overlapsBanner()) {
        banner.style.setProperty(
          '--banner-focus-clearance',
          `${window.innerHeight - target.getBoundingClientRect().top}px`,
        );
      }
    });
  });
}
