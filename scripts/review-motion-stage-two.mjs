/* global document, window, getComputedStyle, DOMMatrix */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import reviewKinetic from './review-kinetic.js';

const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE ?? 'playwright',
);
const [directory, origin = 'http://localhost:4321'] = process.argv.slice(2);
const manifest = [];
const cases = [
  ['lift', 'verticals', [950, 1070, 1190, 1310]],
  ['lift', 'alliances', [950, 1070]],
  ['signal', '', [1690, 1900, 1990, 2100]],
  ['trace', '', [980, 980, 980, 980]],
  ['icon', 'pillars', [920, 1040, 1095]],
  ['icon', 'formats', [1050, 1105, 1095]],
  ['icon-hover', 'pillars', [698, 698, 670]],
  ['icon-hover', 'formats', [754, 726, 670]],
  ['cinematic', '', [1500, 1660]],
  ['sweep', '', [1410]],
  ['editorial', '', [560, 660, 760]],
  ['portrait', 'vertical', [1170, 1300, 1430]],
  ['portrait', 'horizontal', [870, 970]],
  ['horizon', '', [1450]],
  ['geo', 'construction', [1365]],
  ['geo', 'exploration', [1365]],
  ['geo', 'convergence', [1520]],
  ['geo', 'connection', [1520]],
];
const widths = [320, 390, 768, 1024, 1440, 1920];
const routes = [
  '/',
  '/empresas/',
  '/formacion/',
  '/comunidad/',
  '/ai-labs/',
  '/investigacion/',
  '/equipo/',
];
const fractions = [0, 25, 50, 75, 100];
const videoScenes = new Set([
  'lift-verticals',
  'signal',
  'icon-pillars',
  'cinematic',
  'sweep',
  'portrait-vertical',
  'horizon',
  'geo-exploration',
]);
const browser = await chromium.launch();
await mkdir(directory, { recursive: true });

async function mountManual(element, pattern) {
  const { patterns } = await import('/src/motion/patterns.ts');
  const { groupDelay } = await import('/src/motion/tokens.ts');
  window.motionReview?.forEach((effect) => effect.revert());
  await document.fonts.ready;
  const media = [...element.querySelectorAll('img')];
  for (const image of media) image.loading = 'eager';
  await Promise.allSettled(media.map((image) => image.decode()));
  const roots = [...element.querySelectorAll('[data-scene]')].filter(
    (root) => !root.closest('[hidden]'),
  );
  const play = await patterns[pattern]();
  const positions = new Map();
  const effects = roots.map((root) => {
    const group = root.closest('[data-scene-group]');
    const index = group ? (positions.get(group) ?? 0) : 0;
    if (group) positions.set(group, index + 1);
    const delay =
      pattern === 'trace' || pattern === 'icon-hover'
        ? 0
        : groupDelay(root, index);
    const effect = play(root, { manual: true, delay });
    effect.pause();
    return effect;
  });
  window.motionReview = effects;
  return effects.map(({ duration }) => Math.round(duration));
}

async function capture(page, element, name, timings) {
  await element.evaluate((node) => node.scrollIntoView({ block: 'start' }));
  const bounds = await element.boundingBox();
  const viewport = page.viewportSize();
  const x = Math.max(0, Math.ceil(bounds.x));
  const y = Math.max(0, Math.ceil(bounds.y));
  const clip = {
    x,
    y,
    width: Math.min(viewport.width - x, Math.floor(bounds.width)),
    height: Math.min(viewport.height - y, Math.floor(bounds.height)),
  };
  assert.ok(clip.width > 0 && clip.height > 0, name);
  const seek = (fraction) =>
    page.evaluate((percent) => {
      const effects = window.motionReview;
      const time =
        (Math.max(...effects.map(({ duration }) => duration)) * percent) / 100;
      effects.forEach((effect) => effect.seek(time));
    }, fraction);
  for (const fraction of fractions) {
    await seek(fraction);
    await page.screenshot({
      path: join(directory, `${name}-${fraction}.png`),
      clip,
    });
  }
  manifest.push({ name, timings, clip, fractions });
  if (process.env.MOTION_VIDEO === '1' && videoScenes.has(name)) {
    const samples = join(directory, 'video', name);
    await mkdir(samples, { recursive: true });
    const duration = Math.max(...timings);
    const frameTime = 1000 / 24;
    for (let frame = 0; frame <= Math.ceil(duration / frameTime); frame++) {
      await seek(Math.min(100, (frame * frameTime * 100) / duration));
      await page.screenshot({
        path: join(samples, `${String(frame).padStart(3, '0')}.png`),
        clip,
      });
    }
  }
}

async function verifyGeometry(stage, pattern, mode) {
  const actual = await stage.evaluate((node, id) => {
    const [effect] = window.motionReview;
    const roots = [...node.querySelectorAll('[data-scene]')].filter(
      (target) => !target.closest('[hidden]'),
    );
    const [root] = roots;
    if (id === 'lift' || id === 'catalog') {
      const card = root.querySelector('[data-scene-card]');
      const animation = card.getAnimations()[0];
      const timing = animation.effect.getTiming();
      const sample = (time) => {
        effect.seek(time);
        const matrix = new DOMMatrix(getComputedStyle(card).transform);
        return [matrix.m42, matrix.a, +getComputedStyle(card).opacity];
      };
      return [
        sample(0),
        sample(timing.duration * (id === 'lift' ? 0.8 : 0.82)),
        sample(timing.duration),
      ];
    }
    if (id === 'geo') {
      const layers = [...root.querySelectorAll('[data-geo-layer]')];
      const snow = [...root.querySelectorAll('[data-geo-snow]')];
      const thirdTrack = snow[0] ?? layers[2];
      const firstTerrain =
        layers[0].querySelector('[data-geo-terrain]') ?? layers[0];
      effect.seek(200);
      const initial = new DOMMatrix(getComputedStyle(layers[0]).transform);
      return [
        layers.length + Number(snow.length > 0),
        layers.reduce(
          (total, layer) => total + layer.querySelectorAll('path').length,
          0,
        ),
        Math.round(initial.m41 * 1000) / 1000,
        Math.round(+getComputedStyle(firstTerrain).opacity * 1000) / 1000,
        thirdTrack.getAnimations()[0].effect.getTiming().delay,
        +getComputedStyle(thirdTrack).opacity > 0,
      ];
    }
    if (id === 'signal' || id === 'trace') {
      const route = root.querySelector('[data-signal-path]');
      const tail = root.querySelector('[data-signal-trace]');
      const signal = root.querySelector('[data-signal]');
      const traveler = root.querySelector('[data-signal-traveler]');
      const fill = root.querySelector('[data-construct-fill]');
      const dashed = root.querySelector('[data-dashed-piece]');
      const stroke = root.querySelector('[data-construct-stroke]');
      effect.seek(0);
      const start = +signal.getAttribute('opacity');
      const fillStart = parseFloat(getComputedStyle(fill).fillOpacity);
      const offset = parseFloat(getComputedStyle(stroke).strokeDashoffset);
      effect.seek(id === 'signal' ? 905 : 490);
      const expected = route.getPointAtLength(route.getTotalLength() / 2);
      const position = traveler.transform.baseVal.getItem(0).matrix;
      const middle = [
        +signal.getAttribute('opacity'),
        parseFloat(tail.getAttribute('stroke-dasharray')),
        Math.abs(position.e - expected.x) < 0.1 &&
          Math.abs(position.f - expected.y) < 0.1,
      ];
      effect.seek(950);
      const link = root.querySelector('[data-card-link]');
      const hitAreaStable =
        getComputedStyle(link).transform === 'none' &&
        getComputedStyle(link).clipPath === 'none';
      effect.seek(effect.duration);
      const followsEachRoute = roots.every((card, index) => {
        const playback = window.motionReview[index];
        playback.seek(id === 'signal' ? 905 + index * 120 : 490);
        const path = card.querySelector('[data-signal-path]');
        const traveler = card.querySelector('[data-signal-traveler]');
        const point = path.getPointAtLength(path.getTotalLength() / 2);
        const { e, f } = traveler.transform.baseVal.getItem(0).matrix;
        return Math.abs(e - point.x) < 0.1 && Math.abs(f - point.y) < 0.1;
      });
      effect.seek(effect.duration);
      return [
        start,
        fillStart,
        offset > 1,
        middle,
        +signal.getAttribute('opacity'),
        dashed.getAttribute('stroke-dasharray'),
        hitAreaStable,
        followsEachRoute,
      ];
    }
    if (id === 'sweep') {
      effect.seek(1000);
      const link = root.querySelector('[data-card-link]');
      return [
        getComputedStyle(link).transform,
        getComputedStyle(link).clipPath,
        getComputedStyle(
          link.querySelector('[data-sweep-part]'),
        ).clipPath.startsWith('inset('),
      ];
    }
    return [];
  }, pattern);
  if (pattern === 'lift')
    assert.deepEqual(actual, [
      [140, 0.965, 0],
      [-4, 1, 1],
      [0, 1, 1],
    ]);
  if (pattern === 'catalog')
    assert.deepEqual(actual, [
      [60, 0.98, 0],
      [-2, 1, 1],
      [0, 1, 1],
    ]);
  if (pattern === 'signal')
    assert.deepEqual(actual, [
      0,
      0,
      true,
      [0.9, 40, true],
      0,
      '3 3',
      true,
      true,
    ]);
  if (pattern === 'trace')
    assert.deepEqual(actual, [
      0,
      0.22,
      false,
      [0.9, 40, true],
      0,
      '3 3',
      true,
      true,
    ]);
  if (pattern === 'sweep') assert.deepEqual(actual, ['none', 'none', true]);
  if (pattern === 'geo') {
    const counts = {
      construction: [4, 7],
      exploration: [4, 11],
      convergence: [5, 11],
      connection: [5, 14],
    };
    assert.deepEqual(actual, [
      ...counts[mode],
      25.407,
      0.889,
      mode === 'exploration' ? 160 : 310,
      mode === 'exploration',
    ]);
  }
}

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1050 },
  });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(`${origin}/design-system/`);
  for (const [pattern, mode, expected] of cases) {
    const demo = page.locator(`[data-motion-demo="${pattern}"]`);
    if (mode)
      await demo.locator('[data-motion-field="mode"]').selectOption(mode);
    const stage = demo.locator('[data-motion-stage]');
    const timings = await stage.evaluate(mountManual, pattern);
    const name = [pattern, mode].filter(Boolean).join('-');
    console.log(name, timings);
    assert.ok(timings.length, name);
    if (expected) assert.deepEqual(timings, expected, name);
    await verifyGeometry(stage, pattern, mode);
    await capture(page, stage, name, timings);
  }

  // Use the repository's existing dev-only records to exercise real directory
  // cards and controls; these data do not enter the gallery or public build.
  for (const [path, view] of [
    ['/ai-labs/', 'grid'],
    ['/investigacion/', 'list'],
  ]) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(origin + path);
    const results = page.locator('[data-cards]');
    assert.equal(await results.getAttribute('data-view'), view);
    const timings = await results.evaluate(mountManual, 'catalog');
    assert.equal(timings[0], 720);
    await verifyGeometry(results, 'catalog', view);
    await capture(page, results, `catalog-${view}-dev-fixtures`, timings);
    await page.evaluate(() =>
      window.motionReview.forEach((effect) => effect.revert()),
    );
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page
      .locator(`[data-set-view="${view === 'grid' ? 'list' : 'grid'}"]`)
      .click();
    const search = page.locator('[data-query]');
    await search.fill('motion-review-no-results');
    await page.locator('[data-no-results]').waitFor();
    await search.fill('');
    assert.ok(await page.locator('[data-entry]:visible').count());
    assert.equal(
      await results.evaluate(
        (node) =>
          node
            .getAnimations({ subtree: true })
            .filter((animation) =>
              animation.effect.target.hasAttribute('data-scene-card'),
            ).length,
      ),
      0,
    );
  }

  await page.goto(`${origin}/comunidad/`);
  const search = page.getByRole('searchbox', { name: 'Buscar encuentros' });
  await search.fill('motion-review-no-results');
  await page.locator('[data-no-results]').waitFor();
  await search.fill('');
  await page.locator('[data-history-row]:visible').first().waitFor();
  assert.equal(
    await page.locator('[data-history-row][data-scene-waiting]').count(),
    0,
  );
  await reviewKinetic(page, origin);

  // Exercise the production observer in addition to the manual capture clock.
  await page.setViewportSize({ width: 390, height: 720 });
  for (const [path, selector, opening] of [
    ['/formacion/', '#F2 [data-scene="icon"]'],
    ['/formacion/', '#F3 [data-scene="cinematic"]'],
    ['/formacion/', '#F4 [data-scene="icon"]'],
    ['/comunidad/', '[data-scene="sweep"]'],
    ['/comunidad/', '[data-scene="editorial"]:not([hidden])'],
    ['/equipo/', '[data-scene="portrait"][data-portrait="vertical"]'],
    ['/equipo/', '[data-scene="portrait"][data-portrait="horizontal"]'],
    ['/ai-labs/', 'footer[data-scene="horizon"]'],
    ...['/ai-labs/', '/investigacion/', '/equipo/', '/comunidad/'].map(
      (route) => [route, 'main > [data-scene="geo"]', true],
    ),
  ]) {
    await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
    const target = page.locator(selector).first();
    if (!opening) {
      await target.evaluate((node) =>
        node.scrollIntoView({ block: 'center', behavior: 'instant' }),
      );
    }
    await page
      .waitForFunction(
        (selector) =>
          document.querySelector(selector)?.getAnimations({ subtree: true })
            .length > 0,
        selector,
        { timeout: 5000 },
      )
      .catch((error) => {
        throw new Error(`Sin activación por viewport: ${path} ${selector}`, {
          cause: error,
        });
      });
    await page.waitForFunction(
      (selector) =>
        document.querySelector(selector)?.getAnimations({ subtree: true })
          .length === 0,
      selector,
      { timeout: 5000 },
    );
  }

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of [...routes, '/design-system/']) {
      await page.goto(origin + path);
      const layout = await page.evaluate(() => {
        const root = document.querySelector('main > [data-scene="geo"]');
        const copy = root
          ?.querySelector('h1')
          ?.parentElement?.getBoundingClientRect();
        const art = root
          ?.querySelector('svg')
          ?.parentElement?.getBoundingClientRect();
        return {
          overflow:
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth + 1,
          overlap:
            copy &&
            art &&
            copy.right > art.left + 1 &&
            copy.bottom > art.top + 1,
          prepared: !!document.querySelector(
            '[data-opening-pending], [data-scene-waiting]',
          ),
        };
      });
      assert.ok(
        !layout.overflow && !layout.overlap && !layout.prepared,
        `${width} ${path} ${JSON.stringify(layout)}`,
      );
      if (
        ['/ai-labs/', '/investigacion/', '/equipo/', '/comunidad/'].includes(
          path,
        )
      )
        await page.locator('main > [data-scene="geo"]').screenshot({
          path: join(directory, `${path.slice(1, -1)}-${width}.png`),
        });
      if (path === '/design-system/') {
        const demo = page.locator('#motion-geo');
        await demo.scrollIntoViewIfNeeded();
        await demo.locator('[data-motion-action="play"]').click();
        assert.match(
          await demo.locator('[data-motion-status]').textContent(),
          /Movimiento reducido/,
        );
      }
    }
  }
  assert.deepEqual(pageErrors, []);
  await page.close();
  const staticPage = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 900 },
  });
  for (const path of routes) {
    await staticPage.goto(origin + path);
    assert.equal(await staticPage.locator('main h1:visible').count(), 1);
    assert.equal(
      await staticPage
        .locator('[data-opening-pending], [data-scene-waiting]')
        .count(),
      0,
    );
  }
  await staticPage.close();
} finally {
  await browser.close();
}
await writeFile(
  join(directory, 'frames.json'),
  JSON.stringify(manifest, null, 2),
);
