import * as CookieConsent from 'vanilla-cookieconsent';
import type { CookieConsentConfig } from 'vanilla-cookieconsent';

export const consentCookie = '__Host-aipg_consent';
export const consentRevision = 1;

export function consentConfig(): CookieConsentConfig {
  return {
    mode: 'opt-in',
    revision: consentRevision,
    manageScriptTags: false,
    disablePageInteraction: false,
    cookie: {
      name: consentCookie,
      domain: '',
      path: '/',
      expiresAfterDays: 180,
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
              {
                title: 'Necesarias',
                linkedCategory: 'necessary',
                description:
                  'Guardan tu elección y permiten el funcionamiento y la seguridad del sitio, incluida la verificación de formularios cuando se utiliza.',
              },
              {
                title: 'Analítica',
                linkedCategory: 'analytics',
                description:
                  'Google Analytics 4 mide visitas e interacciones. Microsoft Clarity analiza la navegación en Inicio y AI Academy. Cloudflare Web Analytics mide visitas y rendimiento.',
              },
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
      else CookieConsent.showPreferences();
    });
    control.hidden = false;
  }
}
