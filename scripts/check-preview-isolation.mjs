// Workers Builds provides the branch separately for production and previews.
if (
  process.env.WORKERS_CI === '1' &&
  process.env.WORKERS_CI_BRANCH !== 'main'
) {
  const disabled = [
    'PUBLIC_FORMS_EMPRESAS_ENABLED',
    'PUBLIC_FORMS_ACADEMY_ENABLED',
    'PUBLIC_FORMS_EVENTS_ENABLED',
  ];
  if (disabled.some((name) => process.env[name] !== 'false')) {
    throw new Error(
      'Las variables públicas de formularios deben ser false en previews',
    );
  }
  const forbidden = Object.keys(process.env).filter((name) =>
    /^(?:GOOGLE_|RESEND_|TURNSTILE_|PUBLIC_TURNSTILE_|FORMS_RATE_HMAC|(?:PUBLIC_)?(?:ANALYTICS|GA4_|GA_|GTM_|CLARITY_|CLOUDFLARE_ANALYTICS_))/.test(
      name,
    ),
  );
  if (forbidden.length) {
    throw new Error(
      `Variables no permitidas en previews: ${forbidden.join(', ')}`,
    );
  }
}
