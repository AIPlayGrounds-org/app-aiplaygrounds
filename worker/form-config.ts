import { contactEmailPattern } from '../src/data/organization-contact.ts';
import {
  policyVersionPattern,
  privacyPathPattern,
  type WebsiteForm,
} from '../src/data/website-forms.ts';

export interface FormBindings {
  DEPLOYMENT_ENV?: string;
  FORMS_EMPRESAS_ENABLED?: string;
  FORMS_ACADEMY_ENABLED?: string;
  FORMS_EVENTS_ENABLED?: string;
  FORMS_ALLOWED_ORIGINS?: string;
  FORMS_POLICY_VERSION?: string;
  FORMS_PRIVACY_URL?: string;
  FORMS_RATE_HMAC?: string;
  FORMS_IP_LIMIT: RateLimit;
  FORMS_EMAIL_LIMIT: RateLimit;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_ALLOWED_HOSTNAMES?: string;
  GOOGLE_SERVICE_ACCOUNT_EMAIL?: string;
  GOOGLE_PRIVATE_KEY?: string;
  GOOGLE_SPREADSHEET_ID?: string;
  GOOGLE_SHEET_EMPRESAS?: string;
  GOOGLE_SHEET_ACADEMY?: string;
  GOOGLE_SHEET_EVENTS?: string;
  RESEND_EMAIL_API_KEY?: string;
  RESEND_CONTACTS_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  RESEND_FROM_NAME?: string;
  RESEND_REPLY_TO?: string;
  RESEND_SEGMENT_EMPRESAS_ID?: string;
  RESEND_SEGMENT_ACADEMY_ID?: string;
  RESEND_SEGMENT_EVENTS_ID?: string;
  RESEND_TOPIC_INSTITUTIONAL_ID?: string;
  RESEND_TOPIC_COMMERCIAL_ID?: string;
  RESEND_TOPIC_SPONSORSHIPS_ID?: string;
  RESEND_TOPIC_AI_ENGINEERING_ID?: string;
  RESEND_TOPIC_SOFTWARE_WITH_AI_ID?: string;
  RESEND_TOPIC_EVENTS_ID?: string;
}

const testSecret = /^[123]x0{31}AA$/;
const isLocal = (host: string) =>
  ['localhost', '127.0.0.1', '[::1]'].includes(host);
const csv = (value?: string) =>
  value?.split(',').map((part) => part.trim()) ?? [];

export function formConfig(env: FormBindings, form: WebsiteForm, url: URL) {
  const [enabled, sheet, segment, topics] = {
    empresas: [
      env.FORMS_EMPRESAS_ENABLED,
      env.GOOGLE_SHEET_EMPRESAS,
      env.RESEND_SEGMENT_EMPRESAS_ID,
      {
        institutional: env.RESEND_TOPIC_INSTITUTIONAL_ID,
        commercial: env.RESEND_TOPIC_COMMERCIAL_ID,
      },
    ],
    academy: [
      env.FORMS_ACADEMY_ENABLED,
      env.GOOGLE_SHEET_ACADEMY,
      env.RESEND_SEGMENT_ACADEMY_ID,
      {
        'software-with-ai': env.RESEND_TOPIC_SOFTWARE_WITH_AI_ID,
        'ai-engineering': env.RESEND_TOPIC_AI_ENGINEERING_ID,
      },
    ],
    events: [
      env.FORMS_EVENTS_ENABLED,
      env.GOOGLE_SHEET_EVENTS,
      env.RESEND_SEGMENT_EVENTS_ID,
      { events: env.RESEND_TOPIC_EVENTS_ID },
    ],
  }[form] as [
    string | undefined,
    string | undefined,
    string | undefined,
    Record<string, string | undefined>,
  ];

  const {
    FORMS_POLICY_VERSION: policy,
    FORMS_PRIVACY_URL: privacy,
    FORMS_RATE_HMAC: hmac,
    TURNSTILE_SECRET_KEY: turnstile,
    GOOGLE_SERVICE_ACCOUNT_EMAIL: serviceAccount,
    GOOGLE_PRIVATE_KEY: privateKey,
    GOOGLE_SPREADSHEET_ID: spreadsheet,
    RESEND_CONTACTS_API_KEY: contactsKey,
    RESEND_EMAIL_API_KEY: emailKey,
    RESEND_FROM_NAME: fromName,
    RESEND_FROM_EMAIL: fromEmail,
    RESEND_REPLY_TO: replyTo,
  } = env;
  if (
    enabled !== 'true' ||
    !policy ||
    !policyVersionPattern.test(policy) ||
    !privacy ||
    !privacyPathPattern.test(privacy) ||
    !hmac ||
    hmac.length < 32 ||
    !turnstile?.trim() ||
    testSecret.test(turnstile.trim()) ||
    !serviceAccount ||
    !contactEmailPattern.test(serviceAccount) ||
    !privateKey ||
    !/^-{5}BEGIN PRIVATE KEY-{5}(?:\r?\n|\\n)/.test(privateKey.trim()) ||
    !spreadsheet ||
    !/^[\w-]+$/.test(spreadsheet) ||
    !sheet?.trim() ||
    !segment?.trim() ||
    Object.values(topics).some((id) => !id?.trim()) ||
    !contactsKey?.trim() ||
    !emailKey?.trim() ||
    contactsKey === emailKey ||
    !fromName?.trim() ||
    /[<>"\p{Cc}]/u.test(fromName) ||
    !fromEmail ||
    !contactEmailPattern.test(fromEmail) ||
    !replyTo ||
    !contactEmailPattern.test(replyTo) ||
    !env.FORMS_IP_LIMIT ||
    !env.FORMS_EMAIL_LIMIT ||
    (url.protocol !== 'https:' && !isLocal(url.hostname)) ||
    !csv(env.FORMS_ALLOWED_ORIGINS).includes(url.origin) ||
    !csv(env.TURNSTILE_ALLOWED_HOSTNAMES).includes(url.hostname)
  )
    return;

  return {
    policy,
    privacy,
    hmac,
    turnstile,
    sheet,
    segment,
    topics,
    google: { serviceAccount, privateKey, spreadsheet },
    resend: {
      contactsKey,
      emailKey,
      from: `${fromName} <${fromEmail}>`,
      replyTo,
    },
  };
}
