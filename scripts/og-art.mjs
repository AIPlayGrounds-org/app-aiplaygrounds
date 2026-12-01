import { readFile } from 'node:fs/promises';

const names = [
  'inicio',
  'empresas',
  'formacion',
  'ai-labs',
  'investigacion',
  'equipo',
  'comunidad',
  'privacidad',
];

async function reference(name) {
  const svg = await readFile(`scripts/og-references/${name}.svg`, 'utf8');
  if (!/viewBox="0 0 600 315"/.test(svg))
    throw new Error(`ViewBox inesperado en ${name}.svg`);
  const art = svg.match(/<g id="ilustracion">[\s\S]*?<\/g>/)?.[0];
  const title = svg.match(/<g id="titulo-referencia"([^>]*)>([\s\S]*?)<\/g>/);
  const size = Number(title?.[1].match(/font-size="([\d.]+)"/)?.[1]);
  const lines = [
    ...(title?.[2] ?? '').matchAll(
      /<text x="300" y="([\d.]+)">([^<]+)<\/text>/g,
    ),
  ];
  if (!art || !size || !lines.length)
    throw new Error(`Referencia OG incompleta: ${name}.svg`);
  return {
    art,
    size: size * 2,
    lines: lines.map((line) => line[2]),
    baselines: lines.map((line) => Number(line[1]) * 2),
  };
}

// El mismo grupo de privacidad es la base reutilizable de futuras páginas legales.
export const artwork = Object.fromEntries(
  await Promise.all(names.map(async (name) => [name, await reference(name)])),
);
