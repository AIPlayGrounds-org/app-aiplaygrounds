import { cp } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://aiplaygrounds.org',
  srcDir: './src/design-system',
  publicDir: './src/design-system/public',
  outDir: './.wrangler/catalog',
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'design-system/_astro' },
  vite: { plugins: [tailwindcss()] },
  integrations: [
    {
      name: 'private-design-system',
      hooks: {
        'astro:config:setup': ({ injectRoute }) => {
          injectRoute({
            pattern: '/design-system',
            entrypoint: new URL(
              './src/design-system/Gallery.astro',
              import.meta.url,
            ),
          });
        },
        'astro:build:done': async ({ dir }) => {
          // Only the protected subtree can enter the deployment.
          await cp(
            new URL('design-system/', dir),
            new URL('./dist/design-system/', import.meta.url),
            {
              recursive: true,
              force: false,
              errorOnExist: true,
            },
          );
        },
      },
    },
  ],
});
