/* global document, window, PointerEvent, getComputedStyle, requestAnimationFrame */
export default async function reviewMotionStage(
  page,
  origin,
  widths = [320, 390, 768, 1024, 1440],
) {
  const patterns = {
    '/': {
      kinetic: '#I1',
      narrative: '#I2',
      lift: '#I3 [data-scene]',
      metrics: '#I4 .stat',
      signal: '#I5 [data-scene]',
      organic: '#I8 [data-scene]',
    },
    '/empresas/': {
      kinetic: '#EM1',
      lift: '#EM2 [data-scene]',
      narrative: '#EM3',
      signal: '#EM4 [data-scene]',
      convergence: '#EM6 [data-scene]',
    },
    '/formacion/': {
      kinetic: '#F1',
      metrics: '#F5 [data-scene]',
      organic: '#F6 [data-scene]',
      convergence: '#F7 [data-scene]',
    },
    '/equipo/': { organic: 'main [data-scene="organic"]' },
    '/comunidad/': { organic: 'main [data-scene="organic"]' },
  };
  const motion = {
    kinetic: '[data-word]',
    narrative: '.motion-heading-line',
    lift: '[data-scene-card]',
    metrics: '.motion-reel',
    organic: '[data-scene-art]',
    convergence: '[data-scene-surface]',
    signal: '[data-dashed-piece][mask]',
  };
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };
  const errors = [];
  const onError = (error) => errors.push(error.message);
  const onConsole = (message) => {
    if (message.type() === 'error') errors.push(message.text());
  };
  page.on('pageerror', onError);
  page.on('console', onConsole);
  const enter = (root) =>
    root.evaluate((element) => {
      window.scrollBy({
        top: element.getBoundingClientRect().top - window.innerHeight * 0.25,
        behavior: 'instant',
      });
    });
  const twoFrames = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
  const wait = (locator, state = 'attached') =>
    locator.waitFor({ state, timeout: 4500 });
  const native = ['lift', 'organic', 'convergence'];
  const waitForTrack = (root, selector, running = true) =>
    page.waitForFunction(
      ({ selector, running, root }) => {
        const target = root.querySelector(selector);
        const hasTrack = target
          ?.getAnimations()
          .some(
            (effect) =>
              effect.constructor === window.Animation &&
              effect.effect
                .getKeyframes()
                .some(
                  (frame) =>
                    frame.clipPath || frame.translate || frame.transform,
                ),
          );
        return Boolean(hasTrack) === running;
      },
      { root, selector, running },
      { timeout: 4500 },
    );
  const waitForScene = async (root, name, running = true) =>
    native.includes(name)
      ? waitForTrack(await root.elementHandle(), motion[name], running)
      : wait(
          root.locator(motion[name]).first(),
          running ? 'attached' : 'detached',
        );
  const hoverTitle = async (card) => {
    const box = await card.locator('h3').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  };
  try {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const [path, scenes] of Object.entries(patterns)) {
        await page.mouse.move(2, 2);
        for (const [name, selector] of Object.entries(scenes)) {
          const response = await page.goto(`${origin}${path}`);
          assert(response?.ok(), `HTTP ${path}`);
          const root = page.locator(selector).first();
          if (name !== 'kinetic') await enter(root);
          await waitForScene(root, name).catch(() => {
            throw new Error(`Sin entrada ${name}: ${path} a ${width}px`);
          });
          if (name === 'kinetic') {
            const heading = root.getByRole('heading', { level: 1 });
            assert(await heading.isVisible(), `H1 oculto en ${path} ${width}`);
            const animation = await root
              .locator('.hero-image')
              .evaluate((img) => getComputedStyle(img).transform);
            assert(animation === 'none', `Paisaje animado en ${path}`);
          }
          await twoFrames();
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= window.innerWidth,
            ),
            `Overflow durante ${name}: ${path} ${width}`,
          );
          await waitForScene(root, name, false).catch((error) => {
            throw new Error(`No se limpió ${name}: ${path} a ${width}px`, {
              cause: error,
            });
          });
        }
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${origin}/empresas/`);
    const initiatives = page.locator('#EM4 [data-scene="signal"]');
    const first = initiatives.first();
    const tracer = first.locator('[data-signal-trace]');
    const activeTrace = '[data-signal-trace][stroke-dasharray]';
    await enter(first);
    await wait(first.locator(motion.signal).first());
    await wait(first.locator(motion.signal).first(), 'detached');
    await hoverTitle(first);
    await wait(first.locator(activeTrace));
    assert(
      !(await first.locator(motion.signal).count()),
      'El hover superpuso la construcción',
    );
    for (let index = 0; index < 3; index++) {
      await page.mouse.move(2, 2);
      await hoverTitle(first);
    }
    await wait(first.locator(activeTrace), 'detached');
    await page.mouse.move(2, 2);
    await first.locator('a').focus();
    await wait(first.locator(activeTrace));
    await wait(first.locator(activeTrace), 'detached');
    await first.evaluate((card) =>
      card.dispatchEvent(
        new PointerEvent('pointerenter', { pointerType: 'touch' }),
      ),
    );
    await twoFrames();
    assert(
      !(await tracer.getAttribute('stroke-dasharray')),
      'El puntero táctil activó la traza',
    );

    const form = page.locator('#EM6 [data-scene]');
    await enter(form);
    await waitForScene(form, 'convergence');
    const name = form.locator('#contact-name');
    await name.click();
    await name.pressSequentially('Prueba de movimiento');
    assert(
      (await name.inputValue()) === 'Prueba de movimiento',
      'Se perdió el valor ingresado',
    );
    assert(
      await name.evaluate((input) => document.activeElement === input),
      'Se perdió el foco del formulario',
    );
    await waitForScene(form, 'convergence', false);
    await page.setViewportSize({ width: 390, height: 900 });
    assert(
      (await name.inputValue()) === 'Prueba de movimiento',
      'Se perdió el valor al cambiar el viewport',
    );

    await page.goto(`${origin}/`);
    const lift = page.locator('#I3 [data-scene]').first();
    await enter(lift);
    await waitForScene(lift, 'lift');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await waitForScene(lift, 'lift', false);
    await enter(lift);
    await twoFrames();
    await waitForScene(lift, 'lift', false);
    await page.goto(`${origin}/formacion/`);
    await page.goBack();
    await twoFrames();
    await waitForScene(lift, 'lift', false);
    await page.goForward();
    assert(
      await page.getByRole('heading', { level: 1 }).isVisible(),
      'Fallo tras atrás/adelante',
    );

    await page.goto(`${origin}/`);
    await enter(lift);
    await waitForScene(lift, 'lift');
    await page.evaluate(() => {
      // Headless tabs are not reliably backgrounded by bringToFront().
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new window.Event('visibilitychange'));
    });
    await waitForScene(lift, 'lift', false);
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new window.Event('visibilitychange'));
    });
    await waitForScene(lift, 'lift', false);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${origin}/`);
    await enter(page.locator('#I5 [data-scene]').first());
    await hoverTitle(page.locator('#I5 [data-scene]').first());
    await twoFrames();
    assert(
      !(await page
        .locator(
          `[data-dashed-piece][mask], ${activeTrace}, .motion-reel, [data-word]`,
        )
        .count()),
      'Reduced motion dejó movimiento activo',
    );

    await page.goto(`${origin}/design-system/`);
    assert(
      (await page.locator('#motion-signal [data-initiative-art]').count()) ===
        4,
      'Falta una ilustración de Editorial técnico',
    );
    const ids = await page
      .locator('[data-initiative-art]')
      .evaluateAll((art) => art.map((svg) => svg.id));
    assert(new Set(ids).size === ids.length, 'IDs de SVG repetidos');
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        `Overflow de catálogo: ${width}`,
      );
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // A delayed module must not cover a section the visitor has already read.
    const delayed = '**/src/motion/assembly.ts*';
    let releaseAssembly;
    const gate = new Promise((resolve) => {
      releaseAssembly = resolve;
    });
    let requestAssembly;
    const requested = new Promise((resolve) => {
      requestAssembly = resolve;
    });
    await page.route(delayed, async (route) => {
      requestAssembly();
      await gate;
      await route.continue();
    });
    try {
      await page.goto(`${origin}/`);
      const card = page.locator('#I3 [data-scene]').first();
      await enter(card);
      await requested;
      const surface = card.locator('[data-scene-card]');
      await card.locator('h3').waitFor();
      await page.waitForTimeout(240);
      assert(
        await card.evaluate((el) => getComputedStyle(el).opacity === '1'),
        'La entrada lenta no liberó la tarjeta',
      );
      const received = page.waitForResponse((response) =>
        response.url().includes('/src/motion/assembly.ts'),
      );
      releaseAssembly();
      await received;
      await twoFrames();
      assert(
        await surface.evaluate(
          (el) => getComputedStyle(el).transform === 'none',
        ),
        'El módulo tardío volvió a ocultar texto visible',
      );
    } finally {
      releaseAssembly();
      await page.unroute(delayed);
    }
    await page.goto(`${origin}/design-system/`);
    for (const id of [...Object.keys(motion), 'trace']) {
      const demo = page.locator(`#motion-${id}`);
      await demo.locator('[data-motion-action="play"]').click();
      const status = demo.locator('[data-motion-status]');
      await status.getByText('En reproducción.').waitFor();
      await demo.locator('[data-motion-field="progress"]').fill('45');
      await status.getByText('En pausa.').waitFor();
      if (id === 'trace') await wait(demo.locator(activeTrace).first());
      else await waitForScene(demo, id);
      await demo.locator('[data-motion-action="reset"]').click();
      if (id === 'trace')
        await wait(demo.locator(activeTrace).first(), 'detached');
      else await waitForScene(demo, id, false);
    }
    assert(!errors.length, errors.join('\n'));
    return 'Motion: entradas públicas, catálogo, interrupción, foco, tacto y movimiento reducido.';
  } finally {
    page.off('pageerror', onError);
    page.off('console', onConsole);
  }
}
