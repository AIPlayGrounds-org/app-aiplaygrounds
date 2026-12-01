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
