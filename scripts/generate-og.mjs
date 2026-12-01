import { readFile, mkdir } from 'node:fs/promises';
import sharp from 'sharp';

// Las líneas conservan exactamente el H1; solo se introducen saltos visuales.
export const pages = {
  inicio: {
    lines: [
      'Aprendemos, investigamos,',
      'experimentamos y',
      'construimos con IA.',
    ],
  },
  empresas: {
    lines: ['Conecta tu organización', 'con nuevas oportunidades', 'en IA.'],
  },
  formacion: {
    lines: ['Amplía lo que eres capaz', 'de construir con IA.'],
  },
  'ai-labs': {
    lines: ['Transformamos ideas', 'en soluciones con IA.'],
  },
  investigacion: {
    lines: ['Exploramos nuevas', 'preguntas con inteligencia', 'artificial.'],
  },
  equipo: {
    lines: ['Las personas que impulsan', 'AI PlayGrounds.'],
  },
  comunidad: {
    lines: ['Conecta con personas', 'que comparten tu interés', 'por la IA.'],
  },
  privacidad: {
    lines: ['Política de privacidad'],
  },
};

export async function generate(names = Object.keys(pages)) {
  const logo = await readFile('public/logo-ai-playgrounds.svg');
  await mkdir('public/images/og', { recursive: true });

  for (const name of names) {
    const page = pages[name];
    if (!page) throw new Error(`Página OG desconocida: ${name}`);
    const text = page.lines
      .map(
        (line, index) => `<tspan x="80" dy="${index ? 67 : 0}">${line}</tspan>`,
      )
      .join('');
    // Arte local para un lienzo fijo: paisaje geométrico inspirado en Comunidad.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#fbf6ec"/>
    <image x="68" y="55" width="310" height="77" href="data:image/svg+xml;base64,${logo.toString('base64')}"/>
    <text x="80" y="245" fill="#191a18" font-family="DejaVu Sans, sans-serif" font-size="48" font-weight="700" letter-spacing="-1.8">${text}</text>
    <g transform="translate(750 135)">
      <circle cx="197" cy="142" r="128" fill="#e5dcfa"/>
      <circle cx="197" cy="142" r="61" fill="#f9e4bf"/>
      <path d="M0 351 L139 181 L291 351Z" fill="#b7cbbb"/>
      <path d="M115 351 L264 128 L410 351Z" fill="#c6c1e7"/>
      <path d="M0 351 Q95 269 203 311 T410 285 V415 H0Z" fill="#ead2bc"/>
      <path d="M0 374 Q119 327 225 366 T410 347 V415 H0Z" fill="#d6dfc6"/>
      <circle cx="88" cy="286" r="15" fill="#8e8eff"/>
      <circle cx="321" cy="262" r="11" fill="#8e8eff"/>
    </g>
  </svg>`;
    await sharp(Buffer.from(svg))
      .png({ compressionLevel: 9 })
      .toFile(`public/images/og/${name}.png`);
    console.log(`Generada: public/images/og/${name}.png`);
  }
}

if (process.argv[1]?.endsWith('/generate-og.mjs')) {
  await generate(
    process.argv.slice(2).length ? process.argv.slice(2) : undefined,
  );
}
