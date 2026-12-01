export const consentCookie = '__Host-aipg_consent';
export const consentDays = 180;

export const cookieCategories = {
  necessary: {
    title: 'Necesarias',
    description:
      'Permiten el funcionamiento seguro del sitio y recuerdan tus preferencias.',
    services: [
      {
        name: 'Preferencias de cookies',
        provider: 'AI PlayGrounds',
        purpose: 'Recordar tu decisión mediante Vanilla CookieConsent.',
        storage: [consentCookie],
        duration: `${consentDays} días`,
      },
      {
        name: 'Seguridad del sitio',
        provider: 'Cloudflare',
        purpose:
          'Cloudflare Workers aloja el sitio. Cloudflare actúa como proxy y protege las solicitudes frente a amenazas.',
        storage: [],
        duration: 'Por solicitud',
      },
      {
        name: 'Verificación de formularios',
        provider: 'Cloudflare Turnstile',
        purpose:
          'El widget de verificación genera un token temporal de un solo uso que el servidor valida para prevenir envíos automatizados.',
        storage: [],
        duration: 'El token vence a los 5 minutos',
      },
    ],
  },
  analytics: {
    title: 'Analítica',
    description:
      'Nos ayudan a comprender cómo se utiliza el sitio y mejorar su contenido, navegación y rendimiento. Solo se activan con tu autorización.',
    services: [
      {
        name: 'Google Analytics 4',
        provider: 'Google',
        purpose:
          'Medir visitas, páginas consultadas e interacciones. Las cookies distinguen visitas y conservan el estado de sesión.',
        storage: ['_ga', '_ga_*'],
        duration:
          '2 años por defecto, sujeto a la configuración y al navegador',
      },
      {
        name: 'Microsoft Clarity',
        provider: 'Microsoft',
        purpose:
          'Analizar la navegación con mapas de calor y grabaciones en Inicio y AI Academy. Los formularios están enmascarados. Las cookies vinculan visitas y sesiones, y el almacenamiento de sesión vincula vistas de una pestaña.',
        storage: ['_clck', '_clsk', '_cltk'],
        duration:
          'Hasta 365 días (_clck), 1 día (_clsk) y hasta cerrar la pestaña (_cltk, almacenamiento de sesión)',
      },
      {
        name: 'Cloudflare Web Analytics',
        provider: 'Cloudflare',
        purpose: 'Medir visitas y rendimiento mediante un beacon sin cookies.',
        storage: [],
        duration: 'Sin cookie',
      },
    ],
  },
} as const;
