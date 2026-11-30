/* global document, window, getComputedStyle, DOMMatrix */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE ?? 'playwright',
);
const [directory, origin = 'http://localhost:4321'] = process.argv.slice(2);
const baseline = process.env.STAGE_TWO_ORIGIN;
const enabledOrigin = process.env.STAGE_THREE_CONTACT_ORIGIN;
const invitation =
  'https://chat.whatsapp.com/ET8AwrRVyg712LIrs6pz59?s=cl&p=a&iam=2';
const art = [
  ['/', '#I3', '#I3 [data-scene-card]', 4, 'verticales'],
  ['/empresas/', '#EM2', '#EM2 [data-scene-card]', 2, 'empresas'],
  ['/formacion/', '#F3', '#F3 [data-scene="cinematic"]', 2, 'formacion'],
];
const compact = ['/ai-labs/', '/investigacion/', '/equipo/', '/comunidad/'];
const evidence = { layouts: [], forms: [], openings: [], snow: [] };
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const opacity = (node) => +getComputedStyle(node).opacity;

async function load(context, url) {
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  return page;
}

async function capture(page, selector, name) {
  await page.locator(selector).screenshot({
    path: join(directory, `${name}.png`),
    style: 'astro-dev-toolbar, body > header { visibility: hidden }',
  });
}

async function measurements(page, selector) {
  return page.locator(selector).evaluateAll((nodes) =>
    nodes.map((node) => {
      const { width, height } = node.getBoundingClientRect();
      return [width, height];
    }),
  );
}

try {
  for (const width of [320, 390, 768, 820, 1440]) {
    const record = [390, 768, 1440].includes(width);
    const context = await browser.newContext({
      viewport: { width, height: width < 768 ? 850 : 1000 },
      reducedMotion: 'reduce',
      javaScriptEnabled: width !== 390,
      isMobile: width < 768,
      hasTouch: width < 768,
      colorScheme: 'light',
    });
    for (const [route, section, cards, count, name] of art) {
      const page = await load(context, origin + route);
      const boxes = await measurements(page, cards);
      assert.equal(boxes.length, count);
      assert.equal(
        await page
          .locator(`${cards} svg[aria-hidden="true"][focusable="false"]`)
          .count(),
        count,
      );
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      if (route === '/formacion/') {
        assert.ok(
          await page.locator(cards).evaluateAll((nodes) =>
            nodes.every((card, index) => {
              const detail =
                index === 0
                  ? card.querySelector('[fill="var(--geo-laptop-trackpad)"]')
                  : [...card.querySelectorAll('text')].at(-1);
              const panel = card.querySelector('[data-scene-copy]');
              return (
                detail.getBoundingClientRect().bottom <=
                panel.getBoundingClientRect().top
              );
            }),
          ),
        );
        const grounded = await page.locator(cards).evaluateAll((nodes) =>
          nodes.every((card, index) => {
            const surface = (name) =>
              card.querySelector(`[fill="var(--geo-${name})"]`);
            const desk = surface('workspace-desk-top');
            const deskCoordinates = desk.getScreenCTM().inverse();
            const bases =
              index === 0
                ? [
                    ['laptop-edge', 32, 322],
                    ['laptop-edge', 325, 337],
                    ['laptop-book-edge', 22, 338],
                  ]
                : [
                    ['monitor-foot', 178, 340],
                    ['monitor-foot', 285, 330],
                    ['monitor-cup', 19, 302],
                    ['monitor-cup', 55, 302],
                    ['monitor-book-edge', 362, 339],
                  ];
            const panelTop = card
              .querySelector('[data-scene-copy]')
              .getBoundingClientRect().top;
            return bases.every(([part, x, y]) => {
              const point = new window.DOMPoint(x, y).matrixTransform(
                surface(part).getScreenCTM(),
              );
              return (
                point.y < panelTop &&
                desk.isPointInFill(point.matrixTransform(deskCoordinates))
              );
            });
          }),
        );
        assert.ok(
          grounded,
          `${width}: todos los objetos descansan sobre la mesa`,
        );
      }
      if (route === '/') {
        const backgrounds = await page
          .locator(cards)
          .evaluateAll((nodes) =>
            nodes.map((card) => getComputedStyle(card).backgroundColor),
          );
        assert.equal(new Set(backgrounds).size, 4);
        evidence.layouts.push({ width, verticalBackgrounds: backgrounds });
        const buttons = page.locator('#I1 [data-scene-actions] > *');
        assert.ok(
          await buttons.evaluateAll((nodes) =>
            nodes.every((node) => getComputedStyle(node).opacity === '1'),
          ),
        );
      }
      if (baseline) {
        const before = await load(context, baseline + route);
        const previous = await measurements(before, cards);
        boxes.forEach(([w, h], index) => {
          assert.ok(
            Math.abs(w - previous[index][0]) <= 1,
            `${name}: card width`,
          );
          const heightDelta = previous[index][1] - h;
          if (route === '/') {
            assert.ok(
              heightDelta >= 20 && heightDelta <= 40,
              `${name}: card height reduction ${heightDelta}`,
            );
          } else if (route === '/empresas/') {
            assert.ok(
              heightDelta >= 8 && heightDelta <= 40,
              `${name}: card height reduction ${heightDelta}`,
            );
          } else {
            assert.ok(Math.abs(heightDelta) <= 16, `${name}: card height`);
          }
        });
        if (route === '/') {
          const footer = 'footer[data-scene="horizon"]';
          const [[, oldHeight]] = await measurements(before, footer);
          const [[, newHeight]] = await measurements(page, footer);
          const landscape = `${footer} .landscape-frame`;
          assert.deepEqual(
            await measurements(before, landscape),
            await measurements(page, landscape),
          );
          assert.equal(
            newHeight - oldHeight,
            width === 1440 ? 80 : width === 820 ? 56 : 36,
          );
          evidence.layouts.push({ width, footerDelta: newHeight - oldHeight });
        }
        await before.close();
      }
      if (record) await capture(page, section, `${name}-${width}`);
      if (route === '/' && record)
        await capture(page, 'footer[data-scene="horizon"]', `footer-${width}`);
      await page.close();
    }
    for (const route of compact) {
      const page = await load(context, origin + route);
      if (route === '/comunidad/') {
        const cta = page.locator('#C6 .closing-panoramic');
        await cta.locator('img').evaluate(async (image) => {
          image.loading = 'eager';
          await image.decode();
        });
        assert.equal(
          await cta
            .getByRole('link', { name: 'Unirme a la comunidad' })
            .getAttribute('href'),
          process.env.PUBLIC_COMMUNITY_WHATSAPP_URL || invitation,
        );
        assert.ok(
          await cta.locator('img').evaluate((image) => {
            const rect = image.getBoundingClientRect();
            return (
              Math.abs(
                rect.width / rect.height -
                  image.naturalWidth / image.naturalHeight,
              ) < 0.02
            );
          }),
          `${width}: el panorama conserva su proporción`,
        );
        if (record)
          await capture(
            page,
            '#C6 .closing-panoramic',
            `comunidad-cta-${width}`,
          );
      }
      const size = await page
        .locator('.compact-hero h1')
        .evaluate((h1) => parseFloat(getComputedStyle(h1).fontSize));
      const expected =
        width <= 736
          ? Math.max(28, Math.min(12 + width * 0.03, 32))
          : Math.max(32, Math.min(12 + width * 0.0225, 46));
      assert.ok(Math.abs(size - expected) < 0.01, `${width} ${route}: ${size}`);
      evidence.layouts.push({ width, route, h1: size });
      if (baseline) {
        const before = await load(context, baseline + route);
        const previous = await before
          .locator('.compact-hero h1')
          .evaluate((h1) => parseFloat(getComputedStyle(h1).fontSize));
        assert.ok(size < previous, `${width} ${route}: ${size} < ${previous}`);
        await before.close();
      }
      if (route === '/investigacion/' && record)
        await capture(page, '.compact-hero', `investigacion-${width}`);
      await page.close();
    }
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1060 },
    reducedMotion: 'reduce',
    colorScheme: 'light',
  });
  for (const route of ['/', '/empresas/', '/formacion/']) {
    const page = await load(context, origin + route);
    const hero = page.locator('[data-scene="kinetic"]');
    const samples = await hero.evaluate(async (root) => {
      const { immersiveEntrance } = await import('/src/motion/kinetic.ts');
      const effect = immersiveEntrance(root, { manual: true });
      effect.pause();
      window.stageThree = effect;
      const buttons = [...root.querySelectorAll('[data-scene-actions] > *')];
      return [200, 799, 850, 899, 940, effect.duration].map((time) => {
        effect.seek(time);
        return {
          time,
          opacity: buttons.map((button) => +getComputedStyle(button).opacity),
        };
      });
    });
    assert.ok(samples[0].opacity.every((value) => value === 0));
    assert.ok(samples[1].opacity.every((value) => value === 0));
    assert.ok(samples[2].opacity[0] > 0 && samples[2].opacity[0] < 1);
    assert.ok(samples[2].opacity.slice(1).every((value) => value === 0));
    assert.ok(samples[3].opacity.slice(1).every((value) => value === 0));
    assert.ok(samples[5].opacity.every((value) => value === 1));
    evidence.openings.push({ route, samples });
    if (route === '/') {
      for (const time of [200, 799, 850, 940, 1440]) {
        await page.evaluate((value) => window.stageThree.seek(value), time);
        await capture(page, '[data-scene="kinetic"]', `apertura-${time}`);
      }
    }
    await page.close();
  }

  const gallery = await load(context, `${origin}/design-system/#motion`);
  const demo = gallery.locator('[data-motion-demo="convergence"]');
  for (const mode of ['contact', 'waitlist']) {
    await demo.locator('[data-motion-field="mode"]').selectOption(mode);
    const selector = `[data-sequence-mode="${mode}"] [data-scene="convergence"]`;
    const result = await demo.locator(selector).evaluate(async (root) => {
      const { compositionalConvergence } =
        await import('/src/motion/convergence.ts');
      const rows = [...root.querySelectorAll('[data-scene-row]')];
      const form = root.querySelector('[data-scene-form]');
      const tracks = [1, 0.5].map((speed) => {
        const effect = compositionalConvergence(root, { manual: true, speed });
        effect.pause();
        const timers = rows.map((row) => {
          const animation = row.getAnimations()[0];
          const timing = animation.effect.getTiming();
          effect.seek(timing.delay - 1);
          const before = getComputedStyle(row);
          const waiting = [
            +before.opacity,
            new DOMMatrix(before.transform).m41,
            new DOMMatrix(before.transform).m42,
          ];
          effect.seek(timing.delay + 70);
          const active = getComputedStyle(row);
          return [
            timing.delay,
            timing.duration,
            animation.playbackRate,
            waiting,
            [+active.opacity, new DOMMatrix(active.transform).m41],
          ];
        });
        const opacity = +getComputedStyle(form).opacity;
        effect.revert();
        return { speed, timers, opacity };
      });
      window.stageThree = compositionalConvergence(root, { manual: true });
      window.stageThree.pause();
      return {
        rows: rows.map(
          (row) =>
            row.id ||
            row.firstElementChild?.textContent?.trim() ||
            row.textContent.trim(),
        ),
        disabled: Boolean(root.querySelector('fieldset:disabled')),
        tracks,
      };
    });
    assert.equal(result.disabled, mode === 'waitlist');
    assert.equal(result.rows.length, mode === 'waitlist' ? 5 : 6);
    if (mode === 'waitlist')
      assert.equal(result.rows[0], 'waitlist-availability');
    for (const { speed, timers, opacity: formOpacity } of result.tracks) {
      assert.equal(formOpacity, 1);
      timers.forEach(
        ([delay, duration, playbackRate, waiting, [opacity, x]], index) => {
          assert.ok(Math.abs(delay - (496.8 + index * 100)) < 0.001);
          assert.equal(duration, 420);
          assert.equal(playbackRate, speed);
          assert.deepEqual(waiting, [0, 24, 0]);
          assert.ok(opacity > 0 && opacity < 1);
          assert.ok(x > 0 && x < 24);
        },
      );
    }
    for (const speed of [1, 0.5]) {
      await demo.locator(selector).evaluate(async (root, playbackRate) => {
        const { compositionalConvergence } =
          await import('/src/motion/convergence.ts');
        window.stageThree.revert();
        const effect = compositionalConvergence(root, {
          manual: true,
          speed: playbackRate,
        });
        const rows = [...root.querySelectorAll('[data-scene-row]')];
        const firstTrack = rows[0].getAnimations()[0];
        const lastTrack = rows.at(-1).getAnimations()[0];
        await firstTrack.ready;
        const start = window.performance.now();
        await new Promise((resolve, reject) => {
          const read = () => {
            if (firstTrack.currentTime >= 560) {
              if (
                +getComputedStyle(rows[0]).opacity <= 0 ||
                +getComputedStyle(rows.at(-1)).opacity !== 0
              )
                reject(
                  new Error(
                    'La reproducción no escalona el primer y último campo',
                  ),
                );
              else resolve();
            } else if (
              window.performance.now() - start > 3000 ||
              lastTrack.playState === 'finished'
            ) {
              reject(new Error('La reproducción de los campos no avanza'));
            } else window.requestAnimationFrame(read);
          };
          window.requestAnimationFrame(read);
        }).finally(() => effect.revert());
        window.stageThree = compositionalConvergence(root, { manual: true });
        window.stageThree.pause();
      }, speed);
    }
    evidence.forms.push({ mode, ...result });
    for (const time of [496, 580, 815, 1420]) {
      await gallery.evaluate((value) => window.stageThree.seek(value), time);
      await capture(
        gallery,
        `${selector} [data-scene-form]`,
        `${mode}-${time}`,
      );
    }
    await gallery.evaluate(() => window.stageThree.revert());
  }
  await gallery.close();

  const research = await load(context, `${origin}/investigacion/`);
  assert.ok(
    await research
      .locator('[data-geo-layer="0"] [data-geo-snow] path')
      .evaluate((cap) =>
        [20, 35, 50, 60].every((y) => {
          const left = 532 - ((y - 16) * 95) / 106;
          const right = 532 + ((y - 16) * 108) / 99;
          return [left, right].every((x) =>
            cap.isPointInFill(new window.DOMPoint(x, y)),
          );
        }),
      ),
    'El casquete posterior cubre ambas aristas hasta el contorno',
  );
  assert.ok(
    await research
      .locator('[data-geo-layer="0"] [data-geo-terrain] path')
      .evaluateAll((faces) => {
        const visibleSliver = new window.DOMPoint(378, 55);
        return (
          faces.length === 2 &&
          faces.every((face) => !face.isPointInFill(visibleSliver))
        );
      }),
    'La cresta posterior sigue asomando a la izquierda del casquete',
  );
  const snow = await research
    .locator('.compact-hero')
    .evaluate(async (root) => {
      const { landscapeAssembly } = await import('/src/motion/hero.ts');
      const effect = landscapeAssembly(root, { manual: true });
      effect.pause();
      window.stageThree = effect;
      return [159, 160, 200, 385, 675, 1060, 1365].map((time) => {
        effect.seek(time);
        return [...root.querySelectorAll('[data-geo-snow]')].map((cap) => {
          const mountain = cap.closest('[data-geo-layer]');
          const matrix = new DOMMatrix(getComputedStyle(mountain).transform);
          const counter = new DOMMatrix(
            getComputedStyle(cap.parentElement).transform,
          );
          const clip =
            cap.parentElement.parentElement.getAttribute('clip-path');
          return {
            time,
            opacity: +getComputedStyle(cap).opacity,
            compensation: matrix.m41 + counter.m41,
            clip,
          };
        });
      });
    });
  for (const sample of snow) {
    assert.notEqual(sample[0].clip, sample[1].clip);
    for (const cap of sample) {
      assert.equal(cap.compensation, 0);
      assert.ok(
        Math.abs(
          cap.opacity - Math.max(0, Math.min(1, (cap.time - 160) / 225)),
        ) < 0.001,
      );
    }
  }
  evidence.snow = snow;
  for (const time of [200, 385, 675, 1365]) {
    await research.evaluate((value) => window.stageThree.seek(value), time);
    await capture(research, '.compact-hero .hero-art', `nieve-${time}`);
  }
  await research.close();
  await context.close();

  const automatic = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await load(automatic, `${origin}/empresas/`);
  const scene = page.locator('#EM6 [data-scene="convergence"]');
  const control = scene.locator('#contact-name');
  const enter = () =>
    scene.evaluate((node) =>
      node.scrollIntoView({ block: 'start', behavior: 'instant' }),
    );
  await enter();
  await page.waitForFunction(
    () =>
      document.querySelector('#EM6 [data-scene-row]').getAnimations().length >
      0,
  );
  await control.focus();
  await page.keyboard.type('Prueba de foco');
  assert.equal(await control.inputValue(), 'Prueba de foco');
  assert.ok(
    await scene
      .locator('[data-scene-row]')
      .evaluateAll((rows) => rows.every((row) => !row.getAnimations().length)),
  );
  await page.goto(`${origin}/formacion/`);
  assert.ok(await page.locator('#academy-form input').first().isDisabled());
  const waitlist = page.locator('#F7 [data-scene="convergence"]');
  await waitlist.evaluate((node) =>
    node.scrollIntoView({ block: 'start', behavior: 'instant' }),
  );
  await page.waitForFunction(
    () =>
      document.querySelector('#waitlist-availability').getAnimations().length >
      0,
  );
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new window.Event('visibilitychange'));
  });
  await page.waitForFunction(
    () =>
      !document.querySelector('#waitlist-availability').getAnimations().length,
  );
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new window.Event('visibilitychange'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.goBack();
  assert.equal(
    await page
      .locator('#EM1 [data-scene-actions] > *')
      .first()
      .evaluate(opacity),
    1,
  );
  await automatic.close();

  const blocked = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  await blocked.addInitScript(() => {
    const watch = new window.MutationObserver(() => {
      const buttons = [
        ...document.querySelectorAll(
          '#I1[data-opening-pending] [data-scene-actions] > *',
        ),
      ];
      if (buttons.length === 2) {
        window.pendingActions = buttons.map(
          (button) => +getComputedStyle(button).opacity,
        );
        watch.disconnect();
      }
    });
    watch.observe(document, { childList: true, subtree: true });
  });
  await blocked.route('**/src/motion/kinetic.ts*', async (route) => {
    await wait(450);
    await route.abort();
  });
  const fallback = await load(blocked, origin);
  await fallback.waitForFunction(
    () => !document.querySelector('#I1').hasAttribute('data-opening-pending'),
  );
  assert.deepEqual(
    await fallback.evaluate(() => window.pendingActions),
    [0, 0],
  );
  assert.equal(
    await fallback
      .locator('#I1 [data-scene-actions] > *')
      .first()
      .evaluate(opacity),
    1,
  );
  await blocked.close();

  if (enabledOrigin) {
    const enabled = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    await enabled.route('**/api/contact/availability', (route) =>
      route.fulfill({
        json: { policyVersion: 'fixture', privacyUrl: '/fixture-only/' },
      }),
    );
    await enabled.route(
      'https://challenges.cloudflare.com/turnstile/**',
      (route) =>
        route.fulfill({
          contentType: 'application/javascript',
          body: 'let options; window.turnstile={render:(_, config)=>{options=config; queueMicrotask(()=>options.callback("test-token")); return "test-widget";},reset:()=>options.callback("test-token")};',
        }),
    );
    let attempts = 0;
    await enabled.route('**/api/contact', (route) => {
      const { submissionId } = route.request().postDataJSON();
      attempts++;
      return route.fulfill(
        attempts === 1
          ? { status: 422, json: { field: 'email' } }
          : {
              json: {
                status: 'stored',
                requestId: submissionId,
                sync: 'no_consent',
                subscription: 'not_subscribed',
                email: 'accepted',
                recorded: true,
              },
            },
      );
    });
    const company = await load(enabled, `${enabledOrigin}/empresas/`);
    await company
      .locator('#EM6 [data-scene]')
      .evaluate((node) =>
        node.scrollIntoView({ block: 'start', behavior: 'instant' }),
      );
    await company.waitForFunction(() =>
      document
        .querySelector('#EM6 [data-scene-row]')
        .getAnimations()
        .some((animation) => animation.constructor === window.Animation),
    );
    await company.locator('#contact-type').focus();
    await company.keyboard.press('Tab');
    assert.equal(
      await company.evaluate(() => document.activeElement.id),
      'contact-name',
    );
    assert.ok(
      await company
        .locator('#EM6 [data-scene-row]')
        .evaluateAll((rows) =>
          rows.every(
            (row) =>
              !row
                .getAnimations()
                .some(
                  (animation) => animation.constructor === window.Animation,
                ),
          ),
        ),
    );
    const submit = company.locator(
      '#organization-contact button[type="submit"]',
    );
    await submit.click();
    await company.locator('#contact-type[aria-invalid="true"]').waitFor();
    await company.selectOption('#contact-type', 'institutional');
    await company.fill('#contact-name', 'Persona de prueba');
    await company.fill('#contact-organization', 'Organización de prueba');
    await company.fill('#contact-email', 'prueba@example.com');
    await company.fill('#contact-message', 'Mensaje de validación local.');
    await submit.click();
    await company.locator('#contact-email[aria-invalid="true"]').waitFor();
    await company.fill('#contact-email', 'correccion@example.com');
    await submit.click();
    await company
      .locator('#organization-contact[data-state="success"]')
      .waitFor();
    assert.equal(attempts, 2);
    await enabled.close();
  }
  assert.deepEqual(errors, []);
  await writeFile(
    join(directory, 'observaciones.json'),
    JSON.stringify(evidence, null, 2),
  );
} finally {
  await browser.close();
}
