import * as CookieConsent from 'vanilla-cookieconsent';
import { setAnalyticsConsent } from './analytics-client';
import {
  consentConfig,
  consentCookie,
  enableConsentControls,
} from './cookie-consent';

function readPreference() {
  // The library may rewrite the expiration metadata on navigation.
  // Synchronize choices rather than the serialized cookie.
  const { categories, revision, lastConsentTimestamp } =
    CookieConsent.getCookie();
  return JSON.stringify([categories, revision, lastConsentTimestamp]);
}

let preference: string | undefined;
const channel =
  typeof BroadcastChannel === 'function'
    ? new BroadcastChannel(consentCookie)
    : undefined;

function applyConsent() {
  const current = readPreference();
  const previous = preference;
  if (current !== previous) {
    preference = current;
    if (previous !== undefined) channel?.postMessage(null);
  }
  const analytics =
    CookieConsent.validConsent() && CookieConsent.acceptedCategory('analytics');
  setAnalyticsConsent({ analytics, behavior: analytics });
}

function reconcilePreference() {
  if (preference === readPreference()) return;
  // CookieConsent caches its state for this document. Reopen with the stored
  // choice and give active providers the same cleanup as an in-page withdrawal.
  if (!setAnalyticsConsent({ analytics: false, behavior: false }))
    location.reload();
}

await CookieConsent.run({
  ...consentConfig(),
  onFirstConsent: applyConsent,
  onChange: applyConsent,
});

applyConsent();
window.addEventListener('focus', reconcilePreference);
window.addEventListener('pageshow', reconcilePreference);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) reconcilePreference();
});
channel?.addEventListener('message', reconcilePreference);
if ('cookieStore' in window)
  window.cookieStore.addEventListener('change', reconcilePreference);

enableConsentControls();
