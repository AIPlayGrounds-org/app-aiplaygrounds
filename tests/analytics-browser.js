/* global window, document, CustomEvent, Event, localStorage, sessionStorage */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Evaluated by playwright-cli run-code.
async function verifyAnalytics(page) {
  const origin = 'https://aiplaygrounds.org';
  const preview = 'https://analytics-preview.example.test';
  const local = 'http://127.0.0.1:4397';
  const trackers = [];
  let responseMode = 'mismatch';
  let posts = 0;
  const check = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const context = page.context();
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (
      [
        'www.googletagmanager.com',
        'www.clarity.ms',
        'static.cloudflareinsights.com',
      ].includes(url.hostname)
    ) {
      trackers.push(url.hostname);
      return route.fulfill({
        contentType: 'text/javascript',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body:
          url.hostname === 'www.clarity.ms'
            ? `window.initialClarity = window.clarity.q.slice();
               window.clarity = (...args) => window.initialClarity.push(args);
               document.cookie = '_clck=fixture; Path=/; Secure';`
            : url.hostname === 'www.googletagmanager.com'
              ? `document.cookie = '_ga=fixture; Path=/; Secure';`
              : `window.mockBeacon = JSON.parse(document.querySelector('[data-cf-beacon]').dataset.cfBeacon);`,
      });
    }
    if (url.hostname === 'challenges.cloudflare.com')
      return route.fulfill({
        contentType: 'text/javascript',
        body: `window.turnstile = {
          render(_host, options) { window.issueToken = () => options.callback('fixture-only'); window.issueToken(); return 'widget'; },
          remove() {}, reset() { window.issueToken(); },
        };`,
      });
    if (![origin, preview, local].includes(url.origin)) return route.abort();
    if (url.pathname.startsWith('/api/')) {
      if (url.pathname.endsWith('/availability'))
        return route.fulfill({
          json: { policyVersion: '1.0', privacyUrl: '/privacidad/' },
        });
      posts++;
      const submitted = route.request().postDataJSON();
      return route.fulfill({
        json: {
          status: 'stored',
          requestId:
            responseMode === 'mismatch'
              ? 'wrong-request'
              : submitted.submissionId,
          recorded: false,
          subscription: 'pending',
          email: 'send_error',
        },
      });
    }
    const response = await route.fetch({ url: `${local}${url.pathname}` });
    return route.fulfill({ response });
  });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const consent = (analytics, behavior) =>
    page.evaluate(
      (detail) =>
        window.dispatchEvent(
          new CustomEvent('site:analytics-consent', { detail }),
        ),
      { analytics, behavior },
    );
  const ga = () =>
    page.evaluate(
      () => window.dataLayer?.map((entry) => Array.from(entry)) ?? [],
    );
  const getEvents = async (name) =>
    (await ga()).filter(
      ([command, event]) => command === 'event' && event === name,
    );
  const tap = (selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => {
        const prevent = (event) => event.preventDefault();
        element.addEventListener('click', prevent, { once: true });
        element.click();
      });

  await page.goto(origin);
  await tap('[data-cta="home_community"]');
  check(
    !trackers.length && !(await ga()).length,
    'No pre-consent requests or GA queue',
  );
  const before = await page.evaluate(() => [
    localStorage.length,
    sessionStorage.length,
  ]);
  check(
    before.every((count) => count === 0) && !(await context.cookies()).length,
    'No pre-consent storage',
  );
  await consent(false, true);
  await page.waitForFunction(() => window.initialClarity);
  check(trackers.join(',') === 'www.clarity.ms', 'Behavior is independent');
  check(
    await page.evaluate(
      () =>
        window.initialClarity[0][0] === 'consentv2' &&
        window.initialClarity[0][1].ad_Storage === 'denied',
    ),
    'Clarity consent v2',
  );
  const reload = page.waitForEvent('load');
  await consent(false, false);
  await reload;
  check(
    !(await context.cookies()).some(({ name }) => name === '_clck'),
    'Clarity cookie revocation',
  );
  check(trackers.length === 1, 'Revocation reload does not reactivate');

  await page.goto(`${origin}/?private=private@example.test#private-token`);
  trackers.length = 0;
  await consent(true, false);
  await page.waitForFunction(() => window.mockBeacon);
  await consent(true, false);
  check(
    trackers.length === 2 && !trackers.includes('www.clarity.ms'),
    'Analytics is independent',
  );
  const commands = await ga();
  check(
    commands[0][2].analytics_storage === 'denied' &&
      commands[1][2].analytics_storage === 'granted' &&
      ['ad_storage', 'ad_user_data', 'ad_personalization'].every(
        (key) => commands[1][2][key] === 'denied',
      ),
    'Basic consent signals',
  );
  check((await getEvents('page_view')).length === 1, 'One manual page view');
  check(!(await getEvents('cta_click')).length, 'No replay of pre-consent CTA');
  check(!JSON.stringify(commands).includes('private'), 'No raw location in GA');
  await tap('[data-cta="home_community"]');
  check((await getEvents('cta_click')).length === 1, 'Delegated CTA once');
  const revoked = page.waitForEvent('load');
  await consent(false, false);
  await revoked;
  check(
    !(await context.cookies()).some(({ name }) => name === '_ga'),
    'GA cookie revocation',
  );
  check(trackers.length === 2 && !(await ga()).length, 'No provider restarted');

  for (const url of [`${preview}/`, `${local}/`, `${origin}/design-system/`]) {
    await page.goto(url);
    await consent(true, true);
    check(trackers.length === 2 && !(await ga()).length, `Excluded: ${url}`);
  }
  for (const [path, id] of [
    ['empresas', 'empresas'],
    ['formacion', 'academy'],
    ['comunidad', 'events'],
  ]) {
    trackers.length = 0;
    posts = 0;
    responseMode = 'mismatch';
    await page.goto(`${origin}/${path}/`);
    await consent(true, true);
    await page.waitForFunction(() => window.mockBeacon);
    if (id === 'empresas')
      check(!trackers.includes('www.clarity.ms'), 'No Clarity on Empresas');
    if (id === 'events') {
      await tap('a[href*="chat.whatsapp.com"]');
      await tap('a[data-event-id]');
      check(
        (await getEvents('whatsapp_click')).length === 1,
        'WhatsApp intent',
      );
      check((await getEvents('event_click')).length === 1, 'Luma intent');
      await page.locator('#event-search').fill('private@example.test');
      await page.locator('#event-search').fill('private@example.test updated');
      check(
        (await getEvents('search_use')).length === 1,
        'No search per keystroke',
      );
      const year = page.locator('select[name="year"]');
      await year.selectOption({ index: 1 });
      check((await getEvents('filter_use')).length === 1, 'One filter event');
    }
    const form = page.locator('form[data-website-form]');
    check(
      (await form.getAttribute('data-clarity-mask')) === 'true',
      'Form wrapper masked',
    );
    await form.locator('[name="name"]').fill('Private Fixture');
    const submit = form.locator('button[type="submit"]');
    await page.waitForFunction(() => window.issueToken);
    await submit.click();
    check(
      !(await getEvents('generate_lead')).length && posts === 0,
      'Invalid form does not convert',
    );
    check((await getEvents('form_error')).length === 1, 'Validation error');
    await form.locator('[name="email"]').fill('private@example.test');
    if (id === 'empresas') {
      await form.locator('[name="inquiryType"]').selectOption('commercial');
      await form.locator('[name="organization"]').fill('Private Organization');
      await form.locator('[name="message"]').fill('Private message');
    }
    if (id === 'academy')
      await form.locator('[value="ai-engineering"]').check();
    await submit.click();
    await page.waitForFunction(
      () =>
        document.querySelector('form[data-website-form]').dataset.state ===
        'error',
    );
    check(
      !(await getEvents('generate_lead')).length && posts === 1,
      'Mismatched ID does not convert',
    );
    responseMode = 'stored';
    await page.evaluate(() => window.issueToken());
    await submit.click();
    await page.waitForFunction(
      () =>
        document.querySelector('form[data-website-form]').dataset.state ===
        'partial',
    );
    await form.evaluate((element) =>
      element.dispatchEvent(new Event('submit', { cancelable: true })),
    );
    const leads = await getEvents('generate_lead');
    check(
      leads.length === 1 && leads[0][2].form_id === id && posts === 2,
      `One lead after confirmed storage and partial follow-up: ${id}`,
    );
    check((await getEvents('form_start')).length === 1, 'One form start');
    check(
      !/private|fixture-only|submissionId|chat\.whatsapp\.com/.test(
        JSON.stringify(await ga()),
      ),
      'No visitor fields, tokens or destinations sent',
    );
  }
  return 'Mocked provider requests, consent, privacy, exclusions and forms passed';
}
