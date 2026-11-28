# Motion Design · segunda etapa

Rama `feat/daisyui-design-system`. La comparación de rendimiento usa como base optimizada `132682f`. La especificación de segunda etapa gobierna los valores visuales; [Motion System](motion-system.md) documenta el contrato de integración vigente.

## Integración en el sitio

| Sección | Patrón | Contrato |
| --- | --- | --- |
| Inicio · Verticales y Empresas · Colaboraciones | Deep Staggered Lift | Card completo: 140 px / 0,965 → −4 px en 80% → 0; 950 ms, stagger de 120 ms. Sustituye Layered Assembly y Landscape Expansion. |
| Inicio y Empresas · Iniciativas | Progressive Construction | Sustituye Signal Build y Sistemas modulares. El SVG de 340 × 170 usa los cuatro dibujos de Editorial técnico; cada stroke y relleno tiene su propio instante. Stagger de 120 ms. |
| Las cuatro iniciativas | Active Trace | Comparte la ruta del dibujo. Entrada de 180 a 1630 ms; hover de 980 ms. El puntero puede tomar temporalmente la señal sin reiniciar la construcción. Sin pulsos adicionales. |
| Formación · Capacidades y formatos | Icon Assembly | Seis iconos con el mismo dibujo, separados en partes. Card de 520 ms, stagger de 120 ms; las piezas duran 410 ms cada una, con intervalos de 65 ms. El gesto de hover de 530 ms por pieza usa `translate` independiente. |
| Formación · Dos recorridos | Cinematic Reveal | Máscara inferior de 1050 ms, imagen de 1500 ms, panel desde 430 ms con asentamiento a 780 ms. Segundo card a 160 ms; total de 1660 ms. |
| Comunidad · Evento destacado | Horizontal Sweep | Máscara de 1150 ms, portada de 1250 ms y apertura de las cinco partes en 690 ms cada una; hasta 1410 ms. |
| Comunidad · Encuentros anteriores | Editorial Stagger | Fila de 560 ms, stagger de 100 ms por lote visible. Divisoria de 420 ms desde 120 ms. |
| AI Labs e Investigación · Directorios | Catalog Lift | Comparte base con Deep Staggered Lift: 60 px / 0,98 → −2 px en 82% → 0; 720 ms, stagger de 100 ms. La misma ficha funciona en rejilla y lista. |
| Equipo | Portrait Reveal | Dirección: máscara de abajo hacia arriba y texto en Y, 1170 ms / stagger 130 ms. Fichas horizontales: máscara de izquierda a derecha y texto en X, 870 ms / stagger 100 ms. |
| Footer global | Rising Horizon | Imagen panorámica existente como una superficie de 1450 ms. Identidad y columnas de navegación tienen sus propias pistas. |
| AI Labs, Investigación, Equipo y Comunidad · Heroes compactos | Geo Editorial y Landscape Assembly | 4/4/5/5 capas y 7/11/11/14 superficies respectivamente. Las capas duran 900 ms y se escalonan 155 ms, salvo la nieve a 160 ms. La opacidad lineal termina a los 225 ms. Las dos columnas son 48% y 47%, separadas por 5%; a 46 rem o menos pasan a filas. |

Kinetic Typography conserva la guarda de apertura previa al primer pintado y su texto semántico. La espera de cada palabra empieza con opacidad cero; no hay tope que comprima los 100 ms entre palabras. Rolling Digits mantiene la representación accesible de cifras, etiquetas y separadores con los tiempos de 850/55/80 ms. Narrative Flow, Organic Reveal y Compositional Convergence conservan sus fases y el manejo de foco.

### Archivos y decisiones

- `src/motion/{assembly,editorial,hero,signal}.ts` contiene las variantes. `mount.ts`, `patterns.ts` y `scene.ts` conservan un observador, carga por patrón y una entrada por raíz. Las pistas nativas usan `native-sequence.ts` y no cargan el motor de timeline ni el adaptador de Anime.js para fotogramas que el navegador interpola directamente. El adaptador de conversión de `Compositional Convergence` sigue diferido con esa escena.
- `src/components/site/{InitiativeArt.astro,initiative-art.ts,CompactHeroArt.astro,compact-hero-art.ts}` declara rutas, superficies y tiempos. `src/styles/tokens.css` contiene la paleta exacta, los tiempos compartidos y las curvas. Los heroes usan texto editorial oscuro sobre sus fondos claros fijos, también al abrir la vista oscura del catálogo. Las coordenadas, opacidades internas y relojes de piezas individuales son datos de arte. Los trazos discontinuos conservan su dash original durante la entrada, revelado por una máscara temporal. Las longitudes se calculan una vez por geometría; la posición de la señal se interpola por segmentos precalculados.
- La entrada mueve la superficie exterior de Vertical, Colaboración o DirectoryResult y deja el zoom de hover en su imagen o medio interno. TeamCard usa contenedores distintos para el recorte, la escala inicial y el zoom de hover. SiteFooter mueve el marco interior sin modificar la imagen original ni su ajuste. Los enlaces de las iniciativas y del evento destacado animan su contenido visible sin mover ni recortar la zona de activación.
- Comunidad y los directorios anuncian a `mount.ts` cuándo asentar sus escenas antes de filtrar o reordenar; se conservan los mismos nodos y controles. `OpeningMotion` prepara las escenas del primer viewport antes del primer pintado, con un presupuesto de 220 ms. Tras vencer el plazo, las escenas ya visibles se asientan; una importación tardía no vuelve a ocultar contenido ya leído. Sin JS o con movimiento reducido se muestra el estado final.
- `/design-system/#motion` ofrece los componentes de producción, variantes, play/pausa/reinicio, progreso, velocidad y simulación de movimiento reducido sobre los mismos patrones. La salida estática excluye el catálogo.

### Límites y diferencias observables

- `labs-products.json` y `research.json` no contienen publicaciones en esta revisión. Las dos variantes de Catalog Lift del catálogo indican esa ausencia y usan automáticamente fichas reales cuando existan. La comprobación de búsqueda, cambio de vista y fotogramas se hizo en desarrollo con las **fixtures preexistentes** de los directorios, usando `ProductCard`, `ResearchCard` y `DirectoryResult`; no se agregaron fichas ficticias al catálogo ni al sitio público.
- La especificación no indica una duración independiente para los nodos de las iniciativas. Se aparecen desde su instante con la misma pista de relleno de 180 ms. La estela se limita a 40 unidades SVG.
- El escalonado se calcula entre candidatos simultáneos del mismo grupo observado, para no retrasar tarjetas que entran por separado en móvil o en listas largas. No se repite la lista al aplicar filtros. El camino de `visibilitychange` se prueba con un evento simulado en Chromium headless.

## Evidencia visual y comprobaciones

Cada fila de los primeros tres montajes representa una variante. Columnas: **0%, 25%, 50%, 75% y 100%** del reloj de esa composición.

- [Elevaciones, SVG de iniciativas e iconos](visual-review/motion-stage-two/tarjetas-e-iniciativas.webp)
- [Formación, Comunidad, directorios, retratos y footer](visual-review/motion-stage-two/composiciones.webp)
- [Los cuatro paisajes, capa a capa](visual-review/motion-stage-two/geo-editorial.webp)
- [Heroes en 320, 390, 768, 1024, 1440 y 1920 px](visual-review/motion-stage-two/responsive.webp)
- [Secuencias en movimiento](visual-review/motion-stage-two/secuencias.webm), reconstruidas a 24 fps desde el reloj de los efectos en Playwright y con pausa final entre escenas.

`PLAYWRIGHT_MODULE=/ruta/a/playwright MOTION_VIDEO=1 node scripts/review-motion-stage-two.mjs /tmp/opencode/motion-stage-two-frames http://localhost:4321` captura y valida las variantes del catálogo y las rutas. Verifica también los valores de asentamiento, tiempos de cada escena, dibujo de trazos, longitud de estela, opacidad lineal y excepción de nieve. Se comprobaron las siete rutas públicas y el catálogo en Chromium a 320, 390, 768, 1024, 1440 y 1920 px, sin solapamiento entre la ilustración y el texto ni desbordamiento horizontal. En escritorio, se verificó la entrada del retrato de Dirección y el evento destacado desde el primer viewport sin desplazar la página. Se verificó el estado sin JavaScript en móvil. `review-motion-stage.js` prueba activación, scroll inverso, carga lenta, hover, foco, formularios y atrás/adelante. `review-kinetic.js` inspecciona el H1 de las tres aperturas.

`npm run ci:check` en Node 24.22.2 cubre lint, formato, tipos de Astro/Worker, contenido, contrato de diseño, 37 pruebas unitarias, build estático, dry run del Worker y verificación de artefactos.

La comparación de los builds con JavaScript desactivado a 390 y 1440 px comprobó el mismo H1, textos y destinos de enlaces, y las mismas dimensiones para las tarjetas revisadas y el marco del footer. La separación de columnas y filas en los cuatro heroes compactos es el cambio de composición previsto.

Consulta el [informe comparativo de rendimiento](motion-stage-two-performance.md) para diferencias de carga, mediciones de interacción y trazas.
