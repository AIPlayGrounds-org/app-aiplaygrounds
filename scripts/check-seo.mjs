import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { pages } from './generate-og.mjs';

const origin = 'https://aiplaygrounds.org';
const sitemap = await readFile('dist/sitemap-0.xml', 'utf8');
const robots = await readFile('dist/robots.txt', 'utf8');
assert.match(
  robots,
  /Sitemap: https:\/\/aiplaygrounds\.org\/sitemap-index\.xml/,
);
assert.doesNotMatch(sitemap, /design-system|inicio-atlas|\/api\//);

for (const [name, { lines }] of Object.entries(pages)) {
  const path = name === 'inicio' ? '/' : `/${name}/`;
  const html = await readFile(`dist${path}index.html`, 'utf8');
  const h1 = html
    .match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1]
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  assert.equal(h1, lines.join(' '), `H1 desactualizado: ${path}`);
  const url = `${origin}${path}`;
  const image = `${origin}/images/og/${name}.png`;
  assert.ok(sitemap.includes(`<loc>${url}</loc>`), `Falta sitemap: ${url}`);
  for (const tag of [
    `rel="canonical" href="${url}"`,
    `property="og:url" content="${url}"`,
    `property="og:image" content="${image}"`,
    `name="twitter:image" content="${image}"`,
    'name="twitter:card" content="summary_large_image"',
    'property="og:type" content="website"',
  ])
    assert.ok(html.includes(tag), `Falta ${tag} en ${path}`);
  for (const tag of [
    'og:title',
    'og:description',
    'twitter:title',
    'twitter:description',
  ]) {
    assert.match(
      html,
      new RegExp(`(?:name|property)="${tag}" content="[^"]+"`),
    );
  }
  const metadata = await sharp(`dist/images/og/${name}.png`).metadata();
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.height, 630);
  assert.equal(metadata.format, 'png');
}
console.log(
  'SEO: sitemap, canonical, metadata social, H1 e imágenes verificados.',
);
