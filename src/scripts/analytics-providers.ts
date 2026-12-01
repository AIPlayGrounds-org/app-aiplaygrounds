import { trackPage, subscribe, type PageContext } from './analytics.ts';

type Command = (...args: unknown[]) => void;
type Clarity = Command & { q?: unknown[][] };
type AnalyticsWindow = Window & {
  dataLayer?: IArguments[];
  gtag?: Command;
  clarity?: Clarity;
  __cfBeacon?: object;
};

const denied = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
};

function script(src: string, beacon?: string) {
  const element = document.createElement('script');
  element.async = true;
  element.referrerPolicy = 'origin';
  element.src = src;
  if (beacon) {
    element.type = 'module';
    element.dataset.cfBeacon = JSON.stringify({ token: beacon, spa: false });
  }
  document.head.append(element);
  return element;
}

export function referrerOrigin(referrer: string): string {
  try {
    const url = new URL(referrer);
    if (url.protocol === 'https:' || url.protocol === 'http:')
      return url.origin;
  } catch {
    // Empty or invalid referrer.
  }
  return '';
}

export function clearAnalyticsStorage(google: boolean, clarity: boolean) {
  if (!google && !clarity) return;
  if (clarity) {
    try {
      sessionStorage.removeItem('_cltk');
    } catch {
      // The browser can block session storage.
    }
  }
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    const gaCookie = google && /^_ga(?:_[A-Z0-9]+)?$/.test(name);
    const clarityCookie = clarity && (name === '_clck' || name === '_clsk');
    if (!gaCookie && !clarityCookie) continue;
    const expired = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax`;
    document.cookie = expired;
    document.cookie = `${expired}; Domain=aiplaygrounds.org`;
  }
}

export function startGoogle(id: string, page: PageContext) {
  const browser: AnalyticsWindow = window;
  browser.dataLayer = [];
  function gtag() {
    // gtag.js consumes the arguments object used by the official snippet.
    // eslint-disable-next-line prefer-rest-params
    browser.dataLayer?.push(arguments);
  }
  const send: Command = gtag;
  browser.gtag = send;
  send('consent', 'default', denied);
  send('consent', 'update', { ...denied, analytics_storage: 'granted' });
  send('js', new Date());
  send('config', id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: `https://aiplaygrounds.org${page.path}`,
    page_referrer: referrerOrigin(document.referrer),
  });
  const unsubscribe = subscribe(({ name, params }) => {
    send('event', name, { ...params, send_to: id });
  });
  trackPage(page);
  const element = script(`https://www.googletagmanager.com/gtag/js?id=${id}`);
  return () => {
    unsubscribe();
    Object.defineProperty(browser, `ga-disable-${id}`, {
      value: true,
      configurable: true,
    });
    browser.gtag?.('consent', 'update', denied);
    element.remove();
  };
}

export function startClarity(id: string) {
  const browser: AnalyticsWindow = window;
  const queue: Clarity = (...args) => queue.q?.push(args);
  queue.q = [];
  browser.clarity = queue;
  queue('consentv2', {
    ad_Storage: 'denied',
    analytics_Storage: 'granted',
  });
  const element = script(`https://www.clarity.ms/tag/${id}`);
  return () => {
    try {
      if (browser.clarity === queue) queue.q = [];
      else
        browser.clarity?.('consentv2', {
          ad_Storage: 'denied',
          analytics_Storage: 'denied',
        });
    } finally {
      element.remove();
    }
  };
}

export function startCloudflare(token: string) {
  const browser: AnalyticsWindow = window;
  const element = script(
    'https://static.cloudflareinsights.com/beacon.min.js',
    token,
  );
  return () => {
    delete browser.__cfBeacon;
    element.remove();
  };
}
