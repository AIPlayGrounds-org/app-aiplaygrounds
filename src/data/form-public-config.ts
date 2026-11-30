import {
  policyVersionPattern,
  privacyPathPattern,
  testSiteKeyPattern,
  type WebsiteForm,
} from './website-forms';

export function publicFormConfig(form: WebsiteForm, url: URL) {
  const flag = {
    empresas: import.meta.env.PUBLIC_FORMS_EMPRESAS_ENABLED,
    academy: import.meta.env.PUBLIC_FORMS_ACADEMY_ENABLED,
    events: import.meta.env.PUBLIC_FORMS_EVENTS_ENABLED,
  }[form];
  const sitekey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const policyVersion = import.meta.env.PUBLIC_FORMS_POLICY_VERSION?.trim();
  const privacyUrl = import.meta.env.PUBLIC_FORMS_PRIVACY_URL?.trim();
  if (
    flag === 'true' &&
    !url.pathname.startsWith('/design-system/') &&
    sitekey &&
    (import.meta.env.DEV || !testSiteKeyPattern.test(sitekey)) &&
    policyVersion &&
    policyVersionPattern.test(policyVersion) &&
    privacyUrl &&
    privacyPathPattern.test(privacyUrl)
  )
    return { sitekey, policyVersion, privacyUrl };
}
