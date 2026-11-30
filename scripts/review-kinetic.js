/* global getComputedStyle, DOMMatrix */
export default async function reviewKinetic(page, origin) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/empresas/', '/formacion/']) {
    await page.goto(`${origin}${path}`);
    await page
      .locator('[data-scene="kinetic"]')
      .first()
      .evaluate(async (root) => {
        const { immersiveEntrance } = await import('/src/motion/kinetic.ts');
        const effect = immersiveEntrance(root, { manual: true });
        effect.pause();
        try {
          const words = [...root.querySelectorAll('[data-word]')];
          effect.seek(0);
          if (
            !words.length ||
            words.some((word) => getComputedStyle(word).opacity !== '0')
          )
            throw new Error('Las palabras pendientes deben ser invisibles');
          const timing = words.map((word) =>
            word.getAnimations()[0].effect.getTiming(),
          );
          if (
            timing.some(
              (time, index) =>
                Math.abs(time.delay - index * 100) > 0.01 ||
                Math.abs(time.duration - 710) > 0.01,
            )
          )
            throw new Error(
              'El escalonado o la duración del título no coincide',
            );
          effect.seek(511.2);
          const matrix = new DOMMatrix(getComputedStyle(words[0]).transform);
          if (
            Math.abs(matrix.m22 - 1.035) > 0.001 ||
            Math.abs(matrix.m42 + 2) > 0.01
          )
            throw new Error('Falta el sobrepaso tipográfico');
          const copy = root
            .querySelector('[data-scene-copy]')
            .getAnimations()[0]
            .effect.getTiming();
          if (
            Math.abs(copy.delay - 550) > 0.01 ||
            Math.abs(copy.duration - 600) > 0.01
          )
            throw new Error('Tiempo de descripción incorrecto');
          const actions = [
            ...root.querySelectorAll('[data-scene-actions] > *'),
          ];
          if (
            actions.some((action, index) => {
              const time = action.getAnimations()[0].effect.getTiming();
              return (
                Math.abs(time.delay - 800 - 100 * index) > 0.01 ||
                Math.abs(time.duration - 540) > 0.01
              );
            })
          )
            throw new Error('Tiempo de acciones incorrecto');
        } finally {
          effect.revert();
        }
      });
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  return 'Kinetic: tres títulos, palabras, sobrepaso, descripción y acciones.';
}
