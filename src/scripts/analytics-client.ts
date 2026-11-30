import { createAnalytics } from './analytics-consent';

export const setAnalyticsConsent = createAnalytics({
  productionBuild: import.meta.env.PROD,
  google:
    import.meta.env.PUBLIC_GA4_ENABLED === 'true'
      ? import.meta.env.PUBLIC_GA4_MEASUREMENT_ID
      : undefined,
  clarity:
    import.meta.env.PUBLIC_CLARITY_ENABLED === 'true'
      ? import.meta.env.PUBLIC_CLARITY_PROJECT_ID
      : undefined,
  cloudflare:
    import.meta.env.PUBLIC_CLOUDFLARE_ANALYTICS_ENABLED === 'true'
      ? import.meta.env.PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN
      : undefined,
});

// The preference manager is introduced in stage 10. A full snapshot is
// required on each document; this module neither reads nor writes preferences.
window.addEventListener('site:analytics-consent', (event) => {
  if (!(event instanceof CustomEvent)) return;
  const { analytics, behavior } = event.detail ?? {};
  if (typeof analytics === 'boolean' && typeof behavior === 'boolean')
    setAnalyticsConsent({ analytics, behavior });
});
