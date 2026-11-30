import type { SyncStatus } from '../src/data/website-forms.ts';

interface ResendConfig {
  contactsKey: string;
  emailKey: string;
  from: string;
  replyTo: string;
}

interface Contact {
  id: string;
  unsubscribed: boolean;
  first_name?: string | null;
  last_name?: string | null;
}

class ResendError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function resendErrorCode(error: unknown) {
  return error instanceof ResendError ? error.code : 'resend_unconfirmed';
}

export function resend(config: ResendConfig, send: typeof fetch) {
  async function call<T>(
    path: string,
    key: string,
    method = 'GET',
    body?: unknown,
    idempotencyKey?: string,
  ): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      const response = await send(`https://api.resend.com${path}`, {
        method,
        redirect: 'manual',
        signal: AbortSignal.timeout(4500),
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (response.ok) return response.json<T>();
      const error = await response
        .json<{ name?: string }>()
        .catch(() => ({}) as { name?: string });
      const delay = Number(response.headers.get('Retry-After'));
      if (
        response.status === 429 &&
        error.name === 'rate_limit_exceeded' &&
        !attempt &&
        delay > 0 &&
        delay <= 1
      ) {
        await new Promise((resolve) => setTimeout(resolve, delay * 1000));
        continue;
      }
      const quota = ['daily_quota_exceeded', 'monthly_quota_exceeded'].find(
        (name) => name === error.name,
      );
      throw new ResendError(
        response.status,
        quota ?? `resend_http_${response.status}`,
      );
    }
  }

  const contacts = <T>(path: string, method?: string, body?: unknown) =>
    call<T>(path, config.contactsKey, method, body);

  async function sync(
    email: string,
    name: string,
    segment: string,
    topicId: string,
  ) {
    let id = '';
    const outcome = (status: SyncStatus, error = '') => ({ id, status, error });
    const topic = { id: topicId, subscription: 'opt_in' };
    const emailPath = `/contacts/${encodeURIComponent(email)}`;
    const lookup = () => contacts<Contact>(emailPath);
    const suppressed = async () => {
      try {
        await contacts(`/suppressions/${encodeURIComponent(email)}`);
        return true;
      } catch (error) {
        if (error instanceof ResendError && error.status === 404) return false;
        throw error;
      }
    };
    try {
      let contact: Contact;
      try {
        contact = await lookup();
      } catch (error) {
        if (!(error instanceof ResendError) || error.status !== 404)
          throw error;
        if (await suppressed()) return outcome('suppressed');
        try {
          const created = await contacts<{ id?: string }>('/contacts', 'POST', {
            email,
            first_name: name,
            segments: [{ id: segment }],
            topics: [topic],
          });
          if (!created.id)
            throw new Error('contact_unconfirmed', { cause: error });
          id = created.id;
          return outcome('subscribed');
        } catch (createError) {
          // A concurrent submission may have created the contact after lookup.
          if (
            !(createError instanceof ResendError) ||
            createError.status !== 409
          )
            throw createError;
          contact = await lookup();
        }
      }
      if (!contact.id || typeof contact.unsubscribed !== 'boolean')
        throw new Error('contact_unconfirmed');
      id = contact.id;
      if (contact.unsubscribed) return outcome('opted_out');
      if (await suppressed()) return outcome('suppressed');

      const path = `/contacts/${encodeURIComponent(id)}`;
      const { data: topics, has_more: moreTopics } = await contacts<{
        data: { id: string; subscription: 'opt_in' | 'opt_out' }[];
        has_more: boolean;
      }>(`${path}/topics?limit=100`);
      const current = topics.find(({ id }) => id === topicId);
      // Resend does not expose the origin of an opt_out. Treat it as a preference.
      if (current?.subscription === 'opt_out') return outcome('opted_out');
      if (!current && moreTopics) throw new Error('topics_incomplete');
      if (current && current.subscription !== 'opt_in')
        throw new Error('topic_unconfirmed');

      if (!contact.first_name && !contact.last_name)
        await contacts(path, 'PATCH', { first_name: name });

      if (!current) await contacts(`${path}/topics`, 'PATCH', [topic]);

      const { data: segments, has_more: moreSegments } = await contacts<{
        data: { id: string }[];
        has_more: boolean;
      }>(`${path}/segments?limit=100`);
      if (!segments.some(({ id }) => id === segment)) {
        if (moreSegments) throw new Error('segments_incomplete');
        await contacts(
          `${path}/segments/${encodeURIComponent(segment)}`,
          'POST',
        );
      }
      return outcome('subscribed');
    } catch (error) {
      return outcome('sync_error', resendErrorCode(error));
    }
  }

  async function confirm(
    email: string,
    key: string,
    template: { subject: string; html: string; text: string },
  ) {
    const result = await call<{ id?: string }>(
      '/emails',
      config.emailKey,
      'POST',
      {
        from: config.from,
        to: [email],
        reply_to: config.replyTo,
        ...template,
        tags: [{ name: 'request_id', value: key.split('/')[1] }],
      },
      key,
    );
    if (!result.id) throw new Error('email_unconfirmed');
    return result.id;
  }
  return { sync, confirm };
}
