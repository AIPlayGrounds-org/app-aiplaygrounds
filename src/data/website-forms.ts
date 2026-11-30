export const websiteForms = {
  empresas: { endpoint: '/api/contact', action: 'organization_contact' },
  academy: { endpoint: '/api/academy-waitlist', action: 'academy_waitlist' },
  events: {
    endpoint: '/api/events-subscription',
    action: 'events_subscription',
  },
} as const;

export type WebsiteForm = keyof typeof websiteForms;

export const privacyPathPattern = /^\/(?![/\\])[^\\\s]*$/;
export const policyVersionPattern = /^[a-zA-Z0-9._-]{1,64}$/;
export const testSiteKeyPattern = /^[123]x0{20}(?:AA|AB|BB|FF)$/;

export type SyncStatus =
  | 'pending'
  | 'subscribed'
  | 'no_consent'
  | 'opted_out'
  | 'suppressed'
  | 'sync_error';
export type EmailStatus = 'pending' | 'accepted' | 'not_sent' | 'send_error';
