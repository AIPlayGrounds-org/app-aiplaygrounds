# SEO e indexación

El sitio estático usa `site` y `trailingSlash` de `astro.config.mjs` para las
URL canónicas. `BaseLayout` publica title, description, canonical, Open Graph
(`website`) y Twitter Card `summary_large_image` con URL absolutas. Los
parámetros de consulta no forman parte de la canonical.

## Imágenes sociales

Los PNG estáticos de 1200 × 630 están en `public/images/og/`: Inicio,
Empresas, Formación, AI Labs, Investigación, Equipo, Comunidad y Privacidad
tienen imagen dedicada con el H1 vigente. La plantilla vectorial y sus cortes
de línea viven en `scripts/generate-og.mjs`, usan el logo oficial y un paisaje
geométrico original. Para regenerar, con Node 24.22.2 y dependencias instaladas:

```sh
npm run generate:og
npm run generate:og -- inicio
```

La rasterización usa Sharp solo en desarrollo y la fuente DejaVu Sans instalada
en el sistema; comprueba visualmente las imágenes al regenerar en otro entorno.
Los PNG versionados se sirven sin generación en runtime. El control de salida
compara los textos de la plantilla con los H1 compilados y verifica dimensiones,
URLs y metadatos. Cuando se publiquen fichas individuales de AI Labs o
Investigación, usarán temporalmente la imagen de su directorio: sus registros
están actualmente vacíos y no existen fichas públicas. Crear imágenes propias
cuando haya contenido publicado que lo justifique.

## Indexabilidad

El sitemap de Astro contiene las páginas públicas generadas y excluye
`/design-system/` y `/inicio-atlas/`; `robots.txt` anuncia
`/sitemap-index.xml`. El catálogo está protegido con Access y responde con
`X-Robots-Tag: noindex, nofollow`. El prototipo Atlas solo se genera en
desarrollo y declara `noindex`. El Worker añade `noindex, nofollow` a todas las
respuestas de preview y a `/api` y sus subrutas. Access sigue protegiendo la
preview completa; no se modifican sus bindings ni formularios. Los PNG sociales
son deliberadamente públicos para los servicios de previsualización.

`npm run ci:check` incluye la comprobación de salida SEO después del build y
pruebas del Worker con mocks. El build local no demuestra acceso remoto,
indexación efectiva ni revisión de preview.

## Search Console

La propiedad, verificación DNS y envío del sitemap no son verificables desde
este repositorio. No se ha repetido ninguna gestión manual ni se ha añadido un
script de verificación. El administrador puede confirmar el estado existente y,
si corresponde, comprobar el índice `https://aiplaygrounds.org/sitemap-index.xml`
en la propiedad autorizada. La indexación depende de los buscadores.
