# Motion Design · tercera etapa

Base: segunda etapa local de `feat/daisyui-design-system`. La comparación usa su build estático, anterior a este refinamiento. El commit `132682f` se usó para verificar el contrato tipográfico original.

| Superficie | Cambio |
| --- | --- |
| Inicio · cuatro verticales | Geo Editorial: estratos, andenes con canal, observatorio y territorio comercial, con fondos lila, azul, verde y arena. El marco 2:1 y el menor espacio bajo el texto reducen la altura de los cards. Los SVG conservan sus proporciones y se alinean al borde inferior. Deep Staggered Lift y el zoom de hover mantienen sus tiempos. |
| Empresas · dos colaboraciones | Puente y paisaje en una escala verde; centro de desarrollo y paisaje en una escala ocre. Cada escala mantiene un único matiz y distingue los planos por luminosidad y saturación. Las tarjetas reducen el espacio vertical alrededor del texto y su altura mínima de 21 a 19 rem. El marco inferior derecho aumenta de 65% a 80% del alto cuando la tarjeta tiene al menos 30 rem de ancho útil, para que la escena crezca hacia arriba desde la base. La máscara usa paradas 0%, 22% y 46%; el encuadre móvil permanece compacto. |
| Formación · dos recorridos | Geo Workspace: laptop con editor y asistencia, monitor con Datos, Modelo IA, API y Aplicación. El plano superior de la mesa se extiende detrás de las bases de ambos equipos y los accesorios, para que se lean apoyados. El panel de texto sigue superpuesto. |
| Heroes compactos | Escala compartida más contenida, verificada con estilos computados. Los máximos son 46 px en escritorio y 32 px en móvil con la fuente raíz predeterminada. No se añadió interacción al pasar el puntero. |
| Investigación | Nieve recortada por las siluetas reales. Inicio de nieve a 160 ms; desplazamiento de 900 ms y opacidad lineal en 225 ms. |
| Formularios | El contenedor conserva su convergencia; cada fila entra de derecha a izquierda desde +24 px y opacidad cero. El primer turno ocurre a 496,8 ms (36% de 1380 ms), con 420 ms por fila e intervalos de 100 ms sin tope. Cada campo entra con su etiqueta, incluso los dos que comparten fila en Empresas; en Formación el aviso abre la secuencia y el grupo radio entra como una unidad. |
| Comunidad · cierre | Comparte el encuadre panorámico de Inicio y presenta el enlace de invitación a WhatsApp. |
| Heroes inmersivos | La guarda de apertura y las pistas de los botones comparten el estado invisible. En Inicio, Empresas y Formación la primera acción empieza a 800 ms y la segunda a 900 ms. Foco, fallo, historial, movimiento reducido y ausencia de JS asientan o muestran los controles. |
| Footer | Escritorio: +24 px antes del contenido y +56 px después. Tablet intermedia: +16/+40 px; en la composición apilada: +12/+24 px. El marco del paisaje conserva sus medidas y Rising Horizon sus pistas. |

## Ajustes de integración

- **Geo Workspace:** el paisaje sube 25 unidades SVG y la mesa y los equipos bajan para dar más presencia a la vista por la ventana. Los equipos y accesorios se escalan juntos a 0,71 y conservan sus puntos de apoyo. El panel empieza más abajo y reduce su relleno vertical para que se vean el teclado, el trackpad, el soporte y la etiqueta «Aplicación». El recorte `xMidYMin slice` y Cinematic Reveal conservan su comportamiento.
- **Nieve:** el plano principal intersecta las pendientes en `(349,05357; 104)` y `(439,44186; 107)`. El saliente que persistía a la izquierda era la cresta de la montaña posterior en `(378; 54)`. Al moverla a `(389; 62)` tanto en la silueta como en su faceta, queda detrás de la ladera principal al asentarse. En el pico posterior, el casquete rebasa ambas pendientes y la silueta lo recorta al contorno para cubrir toda la cima. Cada casquete conserva su recorte y su trayectoria independiente.
- **Altura de formularios:** entre el primer aviso de Formación y el último botón, la secuencia dura hasta 1317 ms. Empresas llega a 1417 ms porque incluye un campo más. El reloj de referencia de 1380 ms conserva las fases de superficie, texto, arte y contenedor.
- **Ilustraciones estáticas:** los SVG usan el mismo marco que los compactos. El CSS resuelve los tokens de arte; los IDs son locales a cada instancia con máscara o recorte. El Atlas de desarrollo conserva las antiguas imágenes pictóricas para comparación.

## Evidencia

- [Detalle del pico: antes y después](visual-review/motion-stage-three/pico-antes-despues.webp)
- [Heroes compactos y fondos de las verticales tras el refinamiento](visual-review/motion-stage-three/refinamiento.webp)
- [Altura de las verticales: antes (arriba) y después (abajo)](visual-review/motion-stage-three/verticales-altura.webp)
- [Paleta de Empresas: antes (arriba) y después (abajo)](visual-review/motion-stage-three/empresas-color.webp)
- [Altura de las colaboraciones de Empresas: antes (arriba) y después (abajo)](visual-review/motion-stage-three/empresas-altura.webp)
- [Encuadre de las ilustraciones de Empresas: antes (arriba) y después (abajo)](visual-review/motion-stage-three/empresas-encuadre.webp)
- [Responsive: escritorio, tablet y móvil](visual-review/motion-stage-three/responsive.webp)
- [Geo Workspace, detalle a 768 px](visual-review/motion-stage-three/geo-workspace.webp)
- [Geo Workspace: plano de apoyo en ambas escenas](visual-review/motion-stage-three/geo-workspace-mesa.webp)
- [Cinematic Reveal en el catálogo: escritorio, tablet y móvil](visual-review/motion-stage-three/catalogo.webp)
- [Elevación de tarjetas, Cinematic Reveal y Rising Horizon al 25%, 50% y 100%](visual-review/motion-stage-three/tarjetas-y-footer.webp)
- [Apertura: 200, 799, 850, 940 y 1440 ms](visual-review/motion-stage-three/apertura.webp)
- [Formularios: 496, 580, 815 y 1420 ms; Empresas arriba, Formación abajo](visual-review/motion-stage-three/formularios.webp)
- [CTA panorámico de Comunidad en escritorio, tablet y móvil](visual-review/motion-stage-three/comunidad-cta.webp)
- [Nieve: 200, 385, 675 y 1365 ms](visual-review/motion-stage-three/nieve.webp)
- [Muestras computadas de layout, opacidad y tiempos](visual-review/motion-stage-three/observaciones.json)

[`review-motion-stage-three.mjs`](../../scripts/review-motion-stage-three.mjs) usa Chromium con los componentes de producción. Compara las cajas y el H1 contra la etapa 2, comprueba los fotogramas intermedios y reproduce las filas a velocidad normal y media. Valida layout sin desbordamiento a 320, 390, 768, 820 y 1440 px; movimiento reducido, estado sin JS y fallback con una importación de apertura lenta y fallida. Comprueba interrupción por foco, scroll rápido, retorno por historial y cambio de visibilidad simulado. La lista de espera se prueba deshabilitada. Con `STAGE_THREE_CONTACT_ORIGIN` se prueba también Empresas habilitado, con validación local, respuesta 422, reintento y éxito mediante servicios interceptados.

```sh
STAGE_TWO_ORIGIN=http://127.0.0.1:4390 \
PLAYWRIGHT_MODULE=/ruta/a/playwright \
node scripts/review-motion-stage-three.mjs /tmp/opencode/motion-stage-three-frames http://localhost:4321
```

El H1 computado de los cuatro heroes es **28 px** a 320 y 390, **32 px** a 768 y 820, y **44,4 px** a 1440. Se comprueban los anchos de los cards y que los de Formación puedan crecer con el texto al dejar más espacio para el arte. Las verticales y las colaboraciones de Empresas se comprueban con una reducción de altura respecto a la base. El marco del footer coincide exactamente con la base.

`npm run ci:check` en Node 24.22.2: lint, formato, tipos de Astro y Worker, contenido, Design System, 37 pruebas unitarias, build estático, Worker en dry run y auditoría de salida.

## Rendimiento

Mediciones de la sustitución inicial de WebP por SVG, anteriores al ajuste de fondos y escala tipográfica. Dos builds estáticos en el mismo Chromium, contextos nuevos y servidor local sin compresión. El tamaño gzip de HTML y CSS se calculó sobre los archivos de build. Los bytes de WebP corresponden a las imágenes elegidas por Chromium a DPR 1. El conteo DOM se limita a las secciones ilustradas; el CSS incluye las paletas compartidas.

| Sección | HTML sin comprimir, Δ B | HTML + CSS gzip, Δ B | Elementos DOM | WebP antes a 390 / 1440 px |
| --- | ---: | ---: | ---: | ---: |
| Inicio · I3 | +3925 | +2712 | 35 → 92 | 134.554 / 69.920 B |
| Empresas · EM2 | +6695 | +3499 | 24 → 97 | 34.460 / 81.246 B |
| Formación · F3 | +9727 | +3637 | 20 → 111 | 39.550 / 85.918 B |

El SVG inline elimina **4/2/2 peticiones de imagen** respectivamente. Se eligió por el ahorro neto de bytes medido al llegar a esas secciones y porque mantiene paletas contextuales y máscaras en los componentes. El coste es más HTML inicial y más nodos que con WebP. Las 48 teclas de la laptop comparten un `path` compuesto. No se incorporan pistas de movimiento ni módulos de cliente para dibujar las nuevas ilustraciones.

Trazas de Chromium 151 a 390 px, tacto emulado y CPU ×4. Medianas de tres visitas por build y ruta. Se mide la ventana inicial de 2,3 s y 1,5 s tras saltar a la sección. «Respuesta» mide dos frames después del salto; no es INP. Pintura, rasterización y decodificación son sumas de eventos de la ventana y pueden ejecutarse en diferentes hilos.

| Ruta | LCP | Hilo principal inicial | Hilo tras salto | Respuesta | Paint | RasterTask | ImageDecodeTask |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Inicio | 124 → 128 | 613 → 729 | 280 → 282 | 25 → 48 | 22,84 → 25,39 | 9,62 → 7,27 | 5,72 → 0 |
| Empresas | 128 → 140 | 585 → 580 | 212 → 231 | 22 → 21 | 14,17 → 12,98 | 5,84 → 19,84 | 2,37 → 0 |
| Formación | 124 → 132 | 543 → 504 | 430 → 450 | 24 → 27 | 58,24 → 50,52 | 67,02 → 67,24 | 3,84 → 0 |

Valores en ms, etapa 2 → etapa 3. El CLS observado fue cero al cargar y tras el salto en las 18 visitas. Desaparece la decodificación de estos WebP; la rasterización aumenta en Empresas y la respuesta al scroll es más lenta en Inicio en esta muestra. El perfil es de la ruta completa, no mide el coste aislado de cada SVG ni representa dispositivos físicos.
