import { readFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import sharp from 'sharp';
import { artwork } from './og-art.mjs';

// Los saltos son visuales: las líneas reunidas deben coincidir con cada H1.
export const pages = {
  inicio: {
    lines: [
      'Aprendemos, investigamos,',
      'experimentamos y construimos con IA.',
    ],
    size: 48,
    center: 234,
  },
  empresas: {
    lines: ['Conecta tu organización con', 'nuevas oportunidades en IA.'],
    size: 52,
    center: 232,
  },
  formacion: {
    lines: ['Amplía lo que eres capaz', 'de construir con IA.'],
    size: 53,
    center: 230,
  },
  'ai-labs': {
    lines: ['Transformamos ideas', 'en soluciones con IA.'],
    size: 54,
    center: 233,
  },
  investigacion: {
    lines: ['Exploramos nuevas preguntas', 'con inteligencia artificial.'],
    size: 51,
    center: 229,
  },
  equipo: {
    lines: ['Las personas que impulsan', 'AI PlayGrounds.'],
    size: 53,
    center: 232,
  },
  comunidad: {
    lines: ['Conecta con personas que', 'comparten tu interés por la IA.'],
    size: 51,
    center: 232,
  },
  privacidad: {
    lines: ['Política de privacidad'],
    size: 58,
    center: 238,
  },
};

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
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <rect width="1200" height="630" fill="${scene.background}"/>
      <image x="68" y="42" width="310" height="77" href="data:image/svg+xml;base64,${logo.toString('base64')}"/>
      ${scene.art}
    </svg>`;
    const { data: text, info } = await sharp({
      text: {
        text: `<span foreground="#191a18" weight="600">${escapeMarkup(page.lines.join('\n'))}</span>`,
        font: `Space Grotesk Light ${page.size}`,
        fontfile: resolve('src/assets/fonts/space-grotesk-latin.woff2'),
        width: 1060,
        align: 'centre',
        rgba: true,
      },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
    await sharp(Buffer.from(svg))
      .composite([
        {
          input: text,
          left: Math.round((1200 - info.width) / 2),
          top: Math.round(page.center - info.height / 2),
        },
      ])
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
