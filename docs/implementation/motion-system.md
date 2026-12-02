# Motion System

Anime.js **4.5.0** se fija en el lock para movimiento avanzado. La skill `anime.js-best-practices` se instaló para OpenCode y Codex y se adaptó a Astro/TypeScript desde [`47f4b7ea494a3c0bc54ba228b4008a5da6891458`](https://github.com/davidosemwegie/animejs-best-practices/tree/47f4b7ea494a3c0bc54ba228b4008a5da6891458). El origen es MIT; se conservó su licencia y se excluyeron ejemplos ejecutables, integraciones de frameworks y documentación copiada con licencias distintas. Se contrastaron los subpaths y firmas con la versión instalada y [la documentación de v4](https://animejs.com/documentation/).

## Auditoría y elección de tecnología

| Superficie anterior | Decisión |
| --- | --- |
| `EditorialMotion`: observador único, `data-entering`, cuatro keyframes CSS | `observeReveals()` + `waapi.animate()`. Se conserva el contrato de atributos; se observa el viewport real y se excluye el contenido visible de partida. Observación de una sola entrada al viewport, sin listeners continuos de scroll; el foco finaliza la animación. |
| `ImmersiveHero`: opacidad secundaria y escala del paisaje | `immersiveEntrance()` aplica Kinetic Typography. La imagen queda estable y el H1 conserva su representación semántica. |
| `CompactHeroArt`: curvas, puntos, retículas y rutas | `landscapeAssembly()` usa grupos SVG de Geo Editorial. La apertura se integra en `mount.ts` y no se repite en bfcache. |
| `InitiativeCard` e `InformationalCard`: dibujo normalizado | `InitiativeCard` usa Progressive Construction y Active Trace. `InformationalCard` usa Icon Assembly por partes. |
| Tarjetas y enlaces editoriales | CSS para cambios de borde, color, flechas y escala simple. Las entradas de producción se detallan en la [segunda etapa](motion-stage-two.md). |
| `SiteHeader`, `CommunityCalendar`, `CommunityEvent`, `FormField`, `OrganizationContactForm`, `FormCTA`, `directory.css` | Mantienen CSS y HTML nativo para cabecera, estados, paneles y transiciones de selects o diálogo. Se conserva `getAnimations()` para esperar el cierre antes de mover los filtros. No se añaden animaciones que retrasen resultados, búsqueda o paginación. |
| `atlas-preview.css`, CSS de daisyUI, controles y utilidades Tailwind | El Atlas de desarrollo conserva su trazado CSS autónomo. Los estados simples y las animaciones propias de daisyUI siguen en CSS; los indicadores de carga se detienen explícitamente en reduced motion. |

No había bucles de `requestAnimationFrame` propios ni animación pública ligada continuamente a la posición de scroll. El observador de la cabecera y las restauraciones del directorio conservan sus responsabilidades de estado. La galería interna prueba los módulos avanzados (`onScroll`, timeline, texto, SVG, draggable, spring y layout) sin importarlos desde páginas públicas.

## Arquitectura

- `src/motion/tokens.ts` lee variables CSS con tipos; convierte segundos o milisegundos a números para Anime.js. Las variables pueden variar en el ámbito de un elemento sin duplicar valores en TypeScript.
- `preferences.ts` habilita movimiento solo con WAAPI disponible, documento visible y preferencia compatible. `motionLifetime()` limpia efectos activos ante reducción, ocultación del documento y navegación. `reveal.ts` conserva las entradas editoriales anteriores. `mount.ts` observa las secuencias coordinadas y `patterns.ts` carga solo el patrón solicitado. `scene.ts` centraliza tiempos y tokens; `native-sequence.ts` gobierna las pistas nativas y `sequence.ts` reserva el timeline JS para el trazo SVG. `interactions.ts` comparte los disparadores con la galería.
- El HTML parte en el estado final. Los componentes Astro importan los módulos en scripts del navegador. Un fallo de carga deja contenido e imagen completos. Una animación coordinada se puede revertir sin reiniciar contenido ni callbacks de otras instancias.
- Los experimentos viven en `src/design-system/`; solo `/design-system/` los registra, tanto en Astro local como en el catálogo protegido por Access. Cada sección distingue tecnología, API, tokens, nota de accesibilidad y caso de uso. Las muestras públicas usan los módulos y componentes reales.

## Tokens efectivos

| Propósito | Variables y valores |
| --- | --- |
| Instantáneo, rápido, normal y lento | `--duration-instant` 0 ms (omitir); `--editorial-response` 140 ms (icono); `--duration-control` 150 ms (control); `--duration-card` 200 ms (borde/superficie); `--duration-layer` 650 ms (capas). |
| Entradas | `--duration-entrance` 540 ms (editorial). |
| Dibujo de motivos | `--duration-draw` 1000 ms. |
| Curvas | `--editorial-ease-out` `cubic-bezier(0.16, 1, 0.3, 1)` para asentamiento y feedback; `--editorial-entrance-ease` `cubic-bezier(0.23, 0.65, 0.25, 1)` para entrada; `--motion-ease-standard` `ease-out` para capas y rutas; `--motion-ease-draw` `linear` para trazos en hover. |
| Delay | `--editorial-delay` según composición (0 ms en ausencia de valor). |
| Stagger | `--motion-stagger-draw` 120 ms. |
| Distancia | `--motion-distance-rise` 18 px, `--motion-distance-card` 20 px, `--motion-distance-ink` 8 px. |
| Intensidad/escala | `--motion-scale-card` 0,99. |
| Opacidad inicial | `--motion-opacity-rise` 0,6; `--motion-opacity-card` 0,55; `--motion-opacity-ink` 0,75; `--motion-opacity-fade` 0,76. |
| Física experimental | `--motion-spring-stiffness` 120 y `--motion-spring-damping` 15 para spring y salida del arrastre. |

## Añadir o actualizar movimiento

`--motion-delay-entry-load-max` (90 ms), `--motion-delay-scene-preflight` (220 ms) y `--motion-delay-opening-max` (900 ms) son presupuestos de arranque, no duraciones de la animación. La apertura se prepara durante el análisis del documento, antes de que el navegador reciba el contenido del hero; si falla la carga, vence el plazo o llega el foco, se libera al estado final. Desde el mismo punto se preparan las escenas de segunda etapa que alcancen el primer viewport antes de que arranque el observador compartido.

Las fases calibradas de Kinetic Typography, Rolling Digits, Icon Assembly, Compositional Convergence, Progressive Construction, Landscape Assembly y las secuencias editoriales usan una referencia fija para convertir sus pistas en fracciones. Cambiar el token de duración vigente escala las pistas. Los offsets de escalonado que se aplican en milisegundos conservan su propio token.

Usa CSS para estados simples, WAAPI para pistas independientes de transformación/opacidad y máscaras geométricas verificadas, y el timeline de Anime.js para rutas SVG y fases acopladas al trazo. `scene.ts` comparte opciones, tokens, tiempos y limpieza. `native-sequence.ts` interpola los fotogramas con el reloj del navegador, conserva los controles de depuración y no sondea progreso en producción. Haz visible el contenido sin JS y mide trazas en móvil antes de promover una propiedad o precargar un módulo. Los tokens admiten números unitarios, longitudes CSS y duraciones explícitas en `ms`/`s`; una entrada inválida se diagnostica en desarrollo y hace revertir esa escena. El delay editorial opcional reutiliza `--duration-instant` en CSS.

Consulta la [comparación de rendimiento y fidelidad visual](motion-performance-optimization.md) para reproducir las rondas y las trazas.

Los átomos traducen las curvas y los tiempos interactivos de daisyUI desde los tokens. `--motion-ease-control` conserva la curva del botón, `--motion-ease-panel` la de paneles, y `--duration-control-quick` (100 ms) y `--duration-control-settle` (300 ms) son los extremos para controles binarios y diálogos. `--motion-delay-disclosure-padding` (20 ms) y `--motion-delay-dialog-opacity` (50 ms) conservan el desfase de las pistas. Skeleton usa `--duration-skeleton` (1800 ms) y `--motion-ease-skeleton`, y queda estático en movimiento reducido. Las formas y fotogramas propios de los átomos siguen viniendo de daisyUI.

Los controles usan `--duration-feedback` para cambios discretos, `--duration-disclosure` para desplegar regiones, `--duration-sheet` para paneles y `--motion-ease-disclosure` para su interpolación. Las imágenes de tarjetas comparten `--duration-media`, `--duration-media-immersive`, `--motion-media-zoom` y `--motion-media-zoom-subtle`; las flechas leen `--motion-arrow-x` y `--motion-arrow-y`. Los respiros editoriales usan `--motion-stagger-editorial`, `--motion-delay-editorial-early` y `--motion-delay-editorial-sibling`. Los grupos usan `--motion-stagger-group` (55 ms) con un tope `--motion-delay-group-max` (140 ms); los modos de lectura usan `--duration-reading` (360 ms).

El H1 de los heroes inmersivos es visible en el HTML estático. Cuando la apertura está habilitada, `OpeningMotion` reserva el estado inicial antes de pintar y lo libera en caso de interrupción o vencimiento del presupuesto. Los desplegables y filtros conservan la actualización inmediata del DOM.

`data-feedback-arrive` reutiliza una sola entrada CSS para errores de campo y estados de envío. `TextLink` reutiliza `data-card-arrow`, con `--motion-arrow-pressed-x` y `--motion-arrow-pressed-y` para su estado de presión.

`data-card-arrow="down"` conserva el gesto direccional de Formación con `--motion-arrow-down`; las demás flechas mantienen su trayectoria compartida. Los iconos sociales usan `--motion-icon-nudge` como respuesta óptica breve.

1. Consulta los ejemplos en `/design-system/#motion` y la skill. Elige CSS para feedback inmediato; visibilidad puntual con `IntersectionObserver`; sincronización real con `onScroll()`; WAAPI para opacidad y transformaciones; engine JS para morph, física y layout.
2. Mantén el estado final en el HTML/CSS; comprueba foco, zoom, reduced motion y móvil. Limita objetivos y conserva semántica de teclado. Para títulos de texto plano reutiliza `splitHeading()`; para composiciones tipográficas más complejas evalúa `splitText({ accessible: true })`. En ambos casos, conserva el original accesible y revierte el DOM. El arrastre requiere un control alternativo.
3. Conecta el patrón al ciclo de vida, a tokens CSS y a un preview real. Importa solo el módulo que se usa. Para cambiar de versión, usa `npm install --save-exact animejs@4`, revisa la API y el lock, repite `npm run ci:check` y las pruebas de navegador y compara el tamaño servido.

## Contratos aprobados vigentes

| Patrón | Duración base | Configuración y páginas |
| --- | ---: | --- |
| Kinetic Typography | `--duration-hero` 1250 ms | `ImmersiveHero`: Inicio, Empresas y Formación. Compresión escalonada, máscara de la descripción y asentamiento de acciones. |
| Rolling Digits | `--duration-metrics` 1400 ms | `RollingValue`: I4 y F5; pista de `--motion-duration-digit` (850 ms), `--motion-stagger-digit` (55 ms) y `--motion-stagger-metric` (80 ms). |
| Narrative Flow | `--duration-narrative` 1300 ms | I2, encabezado de I4 y EM3. Líneas según el ancho disponible, borde opcional, párrafos y enlaces. |
| Organic Reveal | `--duration-organic` 1520 ms | `ClosingCTA`: Inicio, Formación, Equipo y Comunidad. La esquina de la elipse sigue el anclaje de la foto; la variante apilada parte del centro inferior. |
| Compositional Convergence | `--duration-convergence` 1380 ms | `FormCTA` ilustrado: EM6 y F7. Cada `data-scene-row` entra de derecha a izquierda desde el 36%, con `--motion-distance-convergence-row` (24 px), `--motion-duration-convergence-row` (420 ms), `--motion-stagger-convergence-row` (100 ms sin tope) y `--editorial-ease-out`. Cada campo entra con su etiqueta. El contenedor conserva su eje de convergencia. |
| Deep Staggered Lift | `--duration-deep-lift` 950 ms | Verticales y alianzas. `--motion-stagger-deep` (120 ms). |
| Catalog Lift | `--duration-catalog-lift` 720 ms | Directorios; `--motion-stagger-catalog` (100 ms), compartido con Editorial Stagger y retratos horizontales. |
| Progressive Construction | `--duration-signal-build` hasta 1780 ms | `InitiativeGrid` en Inicio y Empresas. Trazo lineal y relleno con `--motion-ease-construct-fill`. |
| Active Trace | `--duration-active-trace` 980 ms | Las mismas rutas, por puntero fino o `:focus-visible`. |
| Icon Assembly | `--duration-icon-assembly` 830 ms, hasta 1050 ms según el número de piezas | `--motion-stagger-icon-part` (65 ms), `--duration-icon-hover` (530 ms por pieza) y `--motion-stagger-icon-hover-part` (28 ms). |
| Cinematic Reveal | `--duration-cinematic` 1500 ms | `--motion-stagger-cinematic` (160 ms); `--motion-radius-reveal` (9 px), compartido con Horizontal Sweep. |
| Horizontal Sweep | `--duration-horizontal-sweep` hasta 1410 ms | Evento destacado. `--motion-ease-sweep` para la máscara y `--motion-stagger-sweep-part` (85 ms) para los metadatos. |
| Editorial Stagger | `--duration-editorial-stagger` 560 ms | Filas de Comunidad. |
| Portrait Reveal | `--duration-portrait` hasta 1170 ms | Dirección: `--motion-stagger-portrait` (130 ms). Horizontal: 870 ms por ficha. |
| Rising Horizon | `--duration-rising-horizon` 1450 ms | Footer compartido: imagen, identidad y columnas. Lee `--motion-stagger-editorial` (110 ms) para identidad y `--motion-stagger-horizon-nav` (100 ms) para navegación. |
| Landscape Assembly | `--duration-geo` hasta 1520 ms | Cuatro paisajes. `--motion-ease-geo` interpola el desplazamiento y `--motion-stagger-geo-layer` (155 ms) escala la separación entre planos. |

Los dos casquetes de Investigación conservan el mismo reloj de nieve: inicio a 160 ms, 900 ms de desplazamiento y 225 ms de opacidad lineal. Cada recorte viaja con la ladera correspondiente; una transformación inversa en su interior mantiene la trayectoria independiente del casquete. El SVG usa las siluetas de ambas montañas para definir los recortes.

En la suscripción de Comunidad, Landscape Assembly entra al alcanzar la ilustración (`data-geo-scroll`). Los cinco planos del valle conservan las pistas de desplazamiento y opacidad del hero; su geometría se prolonga por la izquierda y por debajo para mantener esos bordes unidos durante la entrada. Compositional Convergence coordina el título, la descripción y los campos por separado.

Las acciones de Kinetic Typography parten de `--motion-opacity-kinetic-action: 0` desde la guarda de apertura hasta el inicio de su propia pista (800 ms + 100 ms por acción). La preparación mantiene su plazo de salida y el foco asienta la escena.

Las duraciones base definen las proporciones de cada pista. Narrative Flow reutiliza `--motion-stagger-line` (64 ms). Organic Reveal conserva `--motion-scale-landscape-entry` (1,045), `--motion-scale-action` y `--motion-ease-mask`. Los carretes usan `--motion-reel-steps` (4) o `--motion-reel-steps-compact` (3).

El hover de Comunidad lee `--duration-event-hover` (250 ms) y `--duration-event-image` (350 ms); Equipo lee `--duration-portrait-hover` (240 ms) y `--duration-portrait-image` (400 ms). Comparten `--motion-scale-editorial-hover` (1,025) y `--motion-ease-media-hover`. Las flechas editoriales leen `--duration-editorial-arrow` (220 ms), `--motion-arrow-editorial-x` (3 px), `--motion-arrow-editorial-y` (−2 px) y, en iniciativas, `--motion-arrow-initiative-x` (2 px).

Kinetic Typography tiene parámetros propios: `--motion-stagger-kinetic-word`, `--motion-stagger-kinetic-action`, `--motion-duration-kinetic-word`, `--motion-delay-kinetic-copy`, `--motion-duration-kinetic-copy`, `--motion-delay-kinetic-action`, `--motion-duration-kinetic-action`, `--motion-distance-kinetic-word`, `--motion-distance-kinetic-overshoot`, `--motion-scale-kinetic-word`, `--motion-scale-kinetic-settle`, `--motion-opacity-kinetic-word`, `--motion-scale-kinetic-action` y `--motion-scale-kinetic-action-settle`. El intervalo es constante incluso en títulos largos.

La entrada usa `--motion-ease-kinetic-entry`, el asentamiento usa `--motion-ease-kinetic-settle` y las acciones comienzan con `--motion-opacity-kinetic-action`.

La secuencia usa 710 ms por palabra con 100 ms de separación, estado inicial invisible y origen central inferior. La descripción empieza a los 550 ms y las acciones a los 800 ms. Las pistas mantienen el estado inicial durante su espera; los controles del Playground usan la misma implementación. El límite de espera de apertura admite unidades `ms` y `s`, también cuando el CSS se minifica.

La revisión de la apertura en Chromium 157, móvil de 390 × 900 y CPU ×4 comparó cinco visitas frías intercaladas por versión, con servidor local y una ventana de 2,2 s. Medianas y rangos mínimo–máximo, anterior → corrección:

| Hero | LCP (ms) | Hilo principal (ms) | JS inicial decodificado (B) | Desplazamiento acumulado observado |
| --- | --- | --- | --- | --- |
| Inicio | 112 [100–128] → 112 [104–128] | 418 [371–429] → 404 [394–441] | 33.147 → 34.094 | 0 → 0 |
| Empresas | 116 [100–120] → 108 [104–116] | 310 [297–322] → 288 [284–305] | 38.161 → 39.108 | 0 → 0 |
| Formación | 116 [108–128] → 120 [116–120] | 320 [310–345] → 303 [292–317] | 33.499 → 34.446 | 0 → 0 |

Son mediciones de laboratorio, no INP ni una garantía de rendimiento en dispositivos reales. El desplazamiento suma eventos sin entrada reciente, sin aplicar ventanas de sesión CLS. Las grabaciones locales de los tres heroes, a 1× y 0,5× en 390 y 1440 px, están en `/tmp/opencode/kinetic-final/`.

`InitiativeArt` define las cuatro geometrías sobre una caja común de 340 × 170. `signal.ts` mide cada geometría una vez, usa el reloj de Anime.js para el trazado y restaura las propiedades temporales al terminar. El color contextual se resuelve en los tokens `--initiative-*`. Los radios, trazos y posiciones del SVG son coordenadas de arte.

Las secuencias de entrada parten del HTML completo y duran una sola entrada. El foco o la interacción revierten la composición a su estado final. FormCTA mantiene los campos como DOM nativo y solo enmascara la superficie decorativa, el título, el texto y el arte; el botón y los campos siguen recibiendo puntero y foco. Los cambios de preferencia, navegación, ocultación o ancho cancelan el trabajo activo. Los demos usan `patterns.ts` y conservan los controles compatibles. Véanse los informes de la [primera](motion-stage-one.md) y [segunda etapa](motion-stage-two.md) para resultados y evidencias.

## Verificación

- `npm run ci:check` con Node 24.22.2: pruebas unitarias, build estático y dry run del Worker. La auditoría de salida verifica que el catálogo y sus experimentos no aparezcan en las rutas públicas.
- Playwright probó las siete páginas públicas y el catálogo a 320, 390, 768 y 1440 px; también formularios, filtros, búsqueda y navegación. Comparadas con `66a0667` en estado final, las 45 capturas públicas no mostraron diferencias de píxeles.
- [`review-motion.js`](../../scripts/review-motion.js) recibe una página Playwright y el origen de `astro dev`. Recorre los modos del playground, scrubbing, progreso por scroll, teclado, puntero y preferencia reducida. Se comprobó que el hero es visible sin JS. El recorrido de atrás/adelante funcionó, pero Chromium headless informó que bfcache estaba deshabilitada en ese entorno; la rama de restauración se probó emitiendo `pageshow` con `persisted: true` y verificando que no duplicara efectos.
- Capturas del playground: [móvil](visual-review/motion/motion-390.webp), [tablet](visual-review/motion/motion-768.webp), [escritorio](visual-review/motion/motion-1440.webp) y [capas SVG en tema oscuro](visual-review/motion/motion-svg.webp).

### Rendimiento antes y después

Builds estáticos servidos localmente en Chromium, sin emulación de red. Medianas de tres pasadas alternadas por versión y página con contexto nuevo. Móvil: viewport de 390 × 900 y CPU ×4; escritorio: 1440 × 900 y CPU sin ralentizar. Se observaron LCP, CLS y actividad durante los primeros 3,2 s. «Respuesta» mide desde el evento `input` del buscador de Comunidad hasta el segundo `requestAnimationFrame`; no es INP de campo. «Frames» cuenta intervalos de `requestAnimationFrame` mayores a 25 ms; sirve como indicador de fluidez, sin medir los frames del compositor.

| Página y viewport | LCP (ms) | CLS | Respuesta (ms) | Hilo principal (ms) | Script (ms) | Tareas largas (ms) | Frames >25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Inicio, 390 px | 144 → 144 | 0 → 0,0020 | — | 417 → 478 | 24 → 35 | 70 → 68 | 3 → 4 |
| Comunidad, 390 px | 280 → 220 | 0,0003 → 0,0003 | 13 → 13 | 900 → 909 | 42 → 64 | 126 → 94 | 3 → 5 |
| Inicio, 1440 px | 44 → 44 | 0,0002 → 0,0113 | — | 117 → 130 | 9 → 11 | 0 → 0 | 1 → 1 |
| Comunidad, 1440 px | 80 → 84 | 0 → 0,0011 | 14 → 12 | 223 → 262 | 10 → 17 | 0 → 0 | 2 → 1 |

En `dist/_astro/`, el JS externo pasó de **15.247 a 37.868 B** (**6.604 → 17.053 B gzip**); CSS, de **127.330 a 127.603 B** (**26.635 → 26.801 B gzip**). Son sumas de archivos únicos y excluyen scripts inline. En las pasadas se solicitaron aproximadamente **21,5 KB** externos en Inicio y **20,2 KB** en Comunidad tras la migración, frente a 0 KB externos en esas páginas de la base (que usaban JS inline). El dibujo de tarjetas carga bajo demanda y el módulo de la galería solo existe en desarrollo. El coste de JS y de hilo principal subió; los valores de LCP y respuesta son mediciones de laboratorio y no establecen una mejora de campo.


### Presentación del aviso de cookies

El gestor carga su CSS con el módulo cliente, fuera del CSS que bloquea el
primer pintado. Aplica una decisión guardada por su cuenta. Para una
primera visita, el aviso escucha el evento `motion:opening-settled` de la
apertura inicial de la página. El coordinador emite el evento al terminar o
asentar esa escena, con independencia del resto del movimiento. El aviso
tiene un respaldo de tres segundos desde el inicio del gestor. Si la
apertura sigue activa, espera su señal o hasta un máximo de diez segundos. Con movimiento
reducido, sin apertura visible o si la escena ya terminó, aparece al quedar
listo el gestor. Si se abrieron las preferencias antes, espera a que el
diálogo se cierre y vuelve a comprobar si ya hay una decisión.

Solo el aviso inicial entra con opacidad y desplazamiento corto, usando
`--duration-sheet` y `--motion-ease-standard`. El catálogo permite activar
esa entrada con «Mostrar banner».
