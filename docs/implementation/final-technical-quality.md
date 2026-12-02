# Etapa 11.1–11.5 · Rendimiento, accesibilidad y calidad final

**2 de diciembre de 2026.** Base: `8f0465c426356ccbf9bdfcbcc12619c0c8247060` (PR #24). Candidato: `feat/final-performance-accessibility-quality`. Cuatro hallazgos corregidos: dos P1 y dos P2. Sin P0 ni P1 conocidos pendientes. Coste mensual adicional: **USD 0**.

## Inventario y método

El build y el sitemap publicado enumeran `/`, `/empresas/`, `/formacion/`, `/ai-labs/`, `/investigacion/`, `/equipo/`, `/comunidad/` y `/privacidad/`. Las colecciones públicas de productos e investigaciones están vacías: las plantillas `[slug]` se revisaron con una ficha demo representativa de cada familia en Astro local, junto a la búsqueda, filtros y controles de compartir. Las demos y `/inicio-atlas/` no salen en el build público. Se consultó `/design-system/#motion` en el build local para comprobar los componentes compartidos, sin repetir la auditoría 11.0.

Lighthouse 13.6.0, Headless Chromium 151, Linux. Lectura inicial de producción: una navegación fría por ruta y perfil. Comparación controlada: builds Astro estáticos con Node 24.22.2, sin `.env` local, servidos por HTTP en loopback con gzip para HTML/CSS/JS/SVG; tres navegaciones frías alternadas por ruta, perfil y versión. Móvil: preset 412 × 823, DPR 1,75, CPU ×4 y red simulada (RTT 150 ms, 1,6 Mb/s); escritorio: preset Lighthouse Desktop. La captura pública y la local tienen condiciones de entrega diferentes. Las mediciones automatizadas no aceptan analítica; la prueba de consentimiento que sí la habilita usa proveedores simulados.

## Rendimiento

Primera visita a producción, sin interacción; `P/A/BP`: Performance / Accessibility / Best Practices. CLS de laboratorio 0 en las ocho visitas. TBT 0 ms en todas salvo Empresas móvil (1 ms).

| Ruta | Producción móvil P/A/BP · LCP | Producción escritorio P/A/BP · LCP |
| --- | --- | --- |
| Inicio | 99/100/100 · 2,07 s | 100/100/100 · 0,59 s |
| Empresas | 99/100/100 · 2,14 s | 100/100/100 · 0,56 s |
| AI Academy | 99/100/100 · 1,98 s | 100/100/100 · 0,56 s |
| AI Labs | 100/100/100 · 1,49 s | 100/100/100 · 0,42 s |

Medianas del build local (antes → después); A/BP **100/100** en ambos perfiles y versiones. Los ocho perfiles del candidato superaron las metas internas. Los tres heroes inmersivos mejoraron su LCP móvil unos 300 ms; AI Labs subió unos 150 ms en el preset móvil, con el mismo párrafo como LCP y por debajo de 2,5 s. La traza sin red lenta registró 120 → 132 ms en esa ruta; estos ensayos no aíslan la causa ni permiten atribuir esa variación a un recurso concreto.

| Ruta | Performance móvil | Performance escritorio | LCP móvil | LCP escritorio | CLS · TBT (ambos perfiles) |
| --- | ---: | ---: | ---: | ---: | --- |
| Inicio | 99 → 99 | 100 → 100 | 2,26 → 1,96 s | 0,58 → 0,53 s | 0 → 0 · 0 → 0 ms |
| Empresas | 96 → 98 | 100 → 100 | 2,70 → 2,40 s | 0,68 → 0,58 s | 0 → 0 · 0 → 0 ms |
| AI Academy | 98 → 99 | 100 → 100 | 2,41 → 2,11 s | 0,63 → 0,53 s | 0 → 0 · 0 → 0 ms |
| AI Labs | 100 → 100 | 100 → 100 | 1,05 → 1,20 s | 0,28 → 0,29 s | 0 → 0 · 0 → 0 ms |

**Campo (p75):** PageSpeed Insights web y API devolvieron HTTP 429; el endpoint directo de CrUX respondió 403 sin credencial. Cloudflare Web Analytics, filtrado al dominio `aiplaygrounds.org` y sin bots, indicó datos insuficientes para Web Vitals en los últimos 30 días. No hay p75 verificables de LCP, CLS ni INP por URL u origen o por tipo de dispositivo. Es una limitación de cobertura. TBT es un diagnóstico de laboratorio, no una medición de INP.

**Seguimiento posterior al lanzamiento:** volver a consultar Cloudflare Web Analytics con tráfico real suficiente y contrastar con PageSpeed Insights/CrUX cuando publiquen datos representativos. Registrar LCP, CLS e INP en el percentil 75, con el periodo y el desglose que permita la muestra. Se usan las herramientas existentes.

**Cadena crítica y movimiento:** Chromium atribuyó el LCP a `img.hero-image` en los tres heroes inmersivos; ya era detectable desde HTML, eager y con prioridad alta. En AI Labs el candidato es el párrafo del hero compacto; la secuencia Geo anima el arte por separado. Se mantuvieron las fuentes WOFF2 aprobadas, incluidos los preloads existentes de título y cuerpo; el perfil no demostró solicitudes duplicadas. La respuesta pública inicial de HTML se sirvió comprimida y desde caché de Cloudflare; no se requirió ajustar infraestructura. No se precargaron imágenes diferidas ni se eliminó movimiento aprobado.

Se reutilizó `scripts/profile-motion.mjs` en Chromium 157: una traza diagnóstica por build a 390 px y CPU ×4, con apertura y ventanas de scroll en Inicio, Empresas, Formación, Labs, Comunidad y Equipo. CLS inicial 0; el scripting inicial en las cuatro rutas principales quedó entre 51 y 74 ms antes y entre 55 y 64 ms después. Un par de trazas diagnósticas da contexto sobre carga e interacción, sin inferir una mejora de INP ni de fluidez general. Las capturas de sitio y catálogo a 390, 768 y 1440 confirmaron los encuadres y composiciones. La prueba existente `tests/cookie-banner-browser.js`, con terceros interceptados, confirmó espera al asentamiento de Kinetic/Geo, fallback con carga de escena fallida de 3,01 s, presentación con movimiento reducido y foco restaurado; cubrió rechazo y aceptación, sin enviar eventos a proveedores.

## Registro único de hallazgos

| ID | Prioridad | Alcance y evidencia anterior | Cambio y evidencia posterior |
| --- | --- | --- | --- |
| 11-01 | P1 | Menú global móvil: desde el último enlace, `Tab` dejaba abierto el panel absoluto sobre el siguiente control. El foco avanzaba al hero, cubierto por el menú (WCAG 2.4.11). | `SiteHeader.astro` cierra el `details` al salir su foco. Chromium, Firefox y WebKit confirmaron panel cerrado al avanzar y retorno al disparador con Escape. |
| 11-02 | P1 | CTA de cabecera a secciones: el scroll manual cambiaba el hash, pero dejaba el foco en `summary` en móvil o en el enlace en escritorio (WCAG 2.4.3). La siguiente pulsación podía volver al menú. | Navegación por fragmento nativa en `SiteHeader.astro`; destinos enfocables sin parada extra en `ClosingCTA.astro` y `DirectoryCatalog.astro`, y scroll suave condicionado por movimiento reducido. En los tres motores `#EM6` y `#B3` recibieron foco; el siguiente `Tab` en Empresas pasó al formulario. Regresión añadida a `scripts/review-design-system.js`. |
| 11-03 | P2 | Inicio, Empresas y AI Academy: las imágenes LCP WebP eran sensibles al ancho de banda; el hero de Empresas pedía 106.988 B en móvil de alta densidad. | `ImmersiveHero.astro` usa AVIF de Astro/Sharp conservando `srcset`, encuadre, dimensiones y prioridad. En viewport 390 px a DPR 3: **77.146 → 41.817 B** en Inicio (−46 %), **106.988 → 61.558 B** en Empresas (−42 %) y **84.952 → 47.844 B** en Formación (−44 %). La auditoría de salida permite AVIF público solo para estas tres fuentes generadas. |
| 11-04 | P2 | Todas las páginas: la hoja del aviso y diálogo de cookies se empaquetaba en el CSS que bloquea el primer pintado, aunque la UI se monta desde JavaScript. | `BaseLayout.astro` carga el cliente con import dinámico; `cookie-consent-client.ts` importa su CSS y Vite lo resuelve antes de ejecutar el cliente. Hoja común bloqueante **137.392 → 100.793 B**, **24.429 → 18.453 B gzip** (−24 %). El CSS del aviso se sigue descargando, fuera de esa hoja. El flujo de consentimiento y la sincronización de apertura se verificaron con mocks. |

## Accesibilidad y compatibilidad

| Cobertura | Resultados y límites |
| --- | --- |
| Semántica, idioma, nombres y estados (1.1.1, 1.3.1–1.3.2, 2.4.1–2.4.2, 2.4.4, 2.4.6, 2.5.3, 3.1.1–3.1.2, 4.1.2–4.1.3) | Se inspeccionaron títulos, idioma, un H1 y un `main` por página, encabezados, navegación, imágenes, controles y estados en el árbol de Chromium. En Privacidad se comprobó la tabla nativa, con encabezados de columna y fila y grupos de filas; axe dejó `th-has-data-cells` para revisión manual. |
| Contraste (1.4.1, 1.4.3, 1.4.11) | Pruebas de contraste de tokens en CI y contraste contextual. El mínimo muestreado de texto sobre los tres heroes AVIF fue **5,16:1**, incluido el texto de Empresas a 320 px; se muestreó la composición entre 320 y 1440 px. Los casos de contraste que axe marca para revisión sobre ilustraciones y estados no equivalen a pases automatizados; la revisión contextual es muestral. |
| Teclado, foco y tamaño (2.1.1–2.1.2, 2.4.3, 2.4.7, 2.4.11, 2.5.8) | Tab, Escape, salto al contenido, menús, CTA, retorno del diálogo de cookies y filtros; recorridos principales en Chromium y muestras cruzadas. Los dos incumplimientos reproducidos están corregidos. La medición de tamaño/espaciado se centró en controles y enlaces principales. |
| Formularios (1.3.5, 3.2.1–3.2.2, 3.3.1–3.3.3, 4.1.3) | A 320 px, las tres variantes activas con disponibilidad y Turnstile simulados permitieron enfocar sus controles. El intento vacío llevó el foco al primer campo inválido, con error visible y `aria-describedby`. También se revisaron controles deshabilitados, estado anunciado y labels en árbol accesible. No hubo POST ni registros reales; el iframe real de Turnstile queda fuera de esta cobertura. |
| Reflow, zoom, espaciado y movimiento (1.4.4, 1.4.10, 1.4.12, 2.2.2, 2.3.1) | 320/390/768/1440 CSS px; zoom real 200 % con espaciado WCAG inyectado en Chromium (1440 físicos → 720 CSS px), sin desbordamiento global. Con movimiento reducido y sin JS se verificó que las ocho rutas conservan contenido esencial legible; con JS normal se comprobaron escenas y su interrupción por foco. No se detectó contenido intermitente ni reproducción automática continua. |
| Fuera de aplicación o de muestra | No hay reproductores sincronizados ni acciones de arrastre obligatorias en las rutas revisadas; no hay autenticación de visitantes, compra ni decisiones financieras en el sitio público. La verificación no es una certificación WCAG y no cubre cada combinación de tecnología de asistencia y estado. |

axe-core 4.14.0: **0 violaciones** en las ocho rutas a 390 y 1440 px, en los dos paneles de filtros demo, en las dos fichas de muestra y en los tres formularios simulados. El árbol de accesibilidad y la inspección visual cubren casos que axe no puede resolver automáticamente. Orca inició en Linux y detectó la ventana de Firefox, pero el entorno aislado no produjo anuncios verificables del contenido web; el recorrido con lector de pantalla queda pendiente. La evidencia asistida corresponde al árbol de Chromium y a la navegación por teclado.

Chromium: 32 combinaciones ruta/viewport; **35 destinos internos** incluyendo fragmentos, sin roturas; sin excepciones JS ni imágenes faltantes. Firefox y WebKit (Playwright en Linux): cinco rutas representativas a 390/1440, más teclado y fragmentos. WebKit no equivale a Safari físico, que no se probó. Búsqueda sin resultados y limpieza verificadas también en Comunidad; en ambas plantillas demo se verificó la alternativa accesible de copiar el enlace cuando no está disponible el menú de compartir ni el portapapeles.

## Validación y entrega

`npm run ci:check` con Node 24.22.2: lint, formato, Astro y tipos del Worker, contenido, Design System, 59 pruebas unitarias, builds estáticos, dry-run del Worker y auditoría de salida aprobados. No cambian dependencias, tokens, patrones de Anime.js, configuración de Access ni flags públicos de formularios.

La [preview privada del PR #25](https://feat-final-performance-accessibility-qual-aiplaygrounds-website.ai-playgrounds.workers.dev/) redirigió a Access sin sesión (HTTP 302). Con sesión autorizada se comprobó su composición en móvil y escritorio, la carga AVIF, el foco en `#F7` al activar «Regístrate» y el cierre del menú móvil con foco en `#B3` al activar «Explora». Las muestras no cargaron analítica ni mostraron configuración de Turnstile.

**Cierre del 2 de diciembre de 2026.** El [PR #25](https://github.com/AIPlayGrounds-org/website/pull/25) se integró por squash como `a2857a4` tras aprobar el [check requerido `quality`](https://github.com/AIPlayGrounds-org/website/actions/runs/46938334143). El [build de producción](https://dash.cloudflare.com/37c42b071ae4500354f183c1c5cefe7c/workers/services/view/aiplaygrounds-website/production/builds/c194badc-4f9c-4b79-a62f-9150152f78bc) desplegó la versión `8bf6d92d-8c8a-4ca9-8dc8-cf28d58cfcc5` al 100 %. La comprobación puntual verificó AVIF en Inicio, Empresas y Formación, y en Empresas comprobó que `Tab` cierra el menú móvil al salir, `Enter` lleva el foco a `#EM6` y el diálogo de cookies abre desde el pie. El catálogo redirigió a Access sin sesión.
