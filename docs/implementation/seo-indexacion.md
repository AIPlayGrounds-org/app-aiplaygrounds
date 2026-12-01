# SEO e indexación

El sitio estático usa `site` y `trailingSlash` de `astro.config.mjs` para las
URL canónicas. `BaseLayout` publica title, description, canonical, Open Graph
(`website`) y Twitter Card `summary_large_image` con URL absolutas. Los
parámetros de consulta no forman parte de la canonical.

## Datos estructurados

Cada página pública incluye un grafo JSON-LD con `Organization`, `WebSite` y
`WebPage`, enlazados mediante identificadores absolutos. Solo se usan nombre,
URL, logo público, idioma y metadata ya presentes en el sitio. La serialización
escapa `<`; el prototipo noindex no emite el grafo. No se inventan dirección,
contactos ni perfiles sociales, ni se generan `Event`, `Course`, `Product` o
`ScholarlyArticle` por el nombre de una sección. Los tipos específicos de futuras
fichas se evaluarán cuando exista contenido público suficiente y verificable.
La comprobación del build analiza el JSON-LD de las ocho páginas. Una prueba
externa de Schema.org y la indexación real no quedan acreditadas por el build.

## Imágenes sociales

Los PNG estáticos de 1200 × 630 están en `public/images/og/`: Inicio,
Empresas, Formación, AI Labs, Investigación, Equipo, Comunidad y Privacidad
tienen imagen dedicada con el H1 vigente. La plantilla vectorial y sus cortes
de línea viven en `scripts/generate-og.mjs`; `scripts/og-art.mjs` carga el grupo
`ilustracion` de cada SVG aprobado en `scripts/og-references/`, conservando su
viewBox. Privacidad es la base reutilizable para futuras páginas legales.
Para regenerar, con Node 24.22.2 y dependencias instaladas:

```sh
npm run generate:og
npm run generate:og -- inicio
```

La rasterización usa Sharp y `scripts/og-references/space-grotesk-semibold.ttf`,
una instancia de peso 600 derivada de `src/assets/fonts/space-grotesk-latin.woff2`
(licencia `src/assets/fonts/OFL-space-grotesk.txt`). Se usa TTF porque la carga
directa del WOFF2 en el rasterizador puede recurrir a una fuente sustituta; su
familia local se llama `Space Grotesk OG` para identificarla en la generación.
Comprueba visualmente las imágenes al regenerar en otro entorno, pues las
bibliotecas de tipografía y rasterización pueden variar entre plataformas.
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
