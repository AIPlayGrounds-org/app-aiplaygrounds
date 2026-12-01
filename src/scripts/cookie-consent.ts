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
    revision: consentRevision,
    manageScriptTags: false,
    onConsent: updateLauncher,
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
        layout: 'box',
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
            title: 'Preferencias de cookies',
            description:
              'Utilizamos tecnologías necesarias para el funcionamiento del sitio y, con tu permiso, herramientas de analítica para mejorar la experiencia de navegación.',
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
