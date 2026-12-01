import { readFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import sharp from 'sharp';
import { artwork } from './og-art.mjs';

// Los saltos son visuales: las líneas reunidas deben coincidir con cada H1.
export const pages = artwork;

const escapeMarkup = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export async function generate(names = Object.keys(pages)) {
  const logo = await readFile('public/logo-ai-playgrounds.svg');
  const outputDir = process.env.OG_OUTPUT_DIR || 'public/images/og';
  await mkdir(outputDir, { recursive: true });

  for (const name of names) {
    const page = pages[name];
    const scene = artwork[name];
    if (!page || !scene) throw new Error(`Página OG desconocida: ${name}`);
    const logoImage = `<image x="27" y="18" width="170" height="42" href="data:image/svg+xml;base64,${logo.toString('base64')}"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 600 315">${scene.art}${logoImage}</svg>`;
    const textLayers = [];
    for (const [index, line] of page.lines.entries()) {
      const { data, info } = await sharp({
        text: {
          text: `<span foreground="#202020">${escapeMarkup(line)}</span>`,
          font: `Space Grotesk OG ${page.size}`,
          fontfile: resolve('scripts/og-references/space-grotesk-semibold.ttf'),
          width: 1060,
          align: 'centre',
          rgba: true,
        },
      })
        .png()
        .toBuffer({ resolveWithObject: true });
      const baseline = page.baselines[index];
      textLayers.push({
        input: data,
        left: Math.round((1200 - info.width) / 2),
        top: Math.round(baseline - page.size * 0.85),
      });
    }
    await sharp(Buffer.from(svg))
      .composite(textLayers)
      .png({ compressionLevel: 9 })
      .toFile(join(outputDir, `${name}.png`));
    console.log(`Generada: ${join(outputDir, `${name}.png`)}`);
  }
}

if (process.argv[1]?.endsWith('/generate-og.mjs')) {
  await generate(
    process.argv.slice(2).length ? process.argv.slice(2) : undefined,
  );
}
