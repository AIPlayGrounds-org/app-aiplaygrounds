# Rendimiento · Motion Design, segunda etapa

Comparación del build optimizado `132682f` con el build de la segunda etapa. Chromium **151.0.7922.34**, Node **24.22.2**, Linux **7.3.3-300.fc45.x86_64**. Las revisiones anteriores usaron otra versión de Chromium; la base y la etapa 2 de este informe se volvieron a medir en el mismo navegador.

## Carga y animación

Tres visitas por combinación y versión, 54 visitas en total. La base y el último build se midieron en rondas separadas en la misma máquina. Contextos nuevos, viewport de 900 px de alto y servidor estático local sin compresión. El móvil emuló tacto; la condición ×6 usó latencia de 150 ms y descarga/subida de 200.000/93.750 B/s. La ventana inicial es de 2,3 s (4,5 s con red emulada); la posterior al salto a I3, EM2 o F6 es de 1,5 s. La ventana no cubre todas las escenas de cada página. «Respuesta» es del salto al segundo `requestAnimationFrame`; la suma de desplazamientos excluye entrada reciente, sin ventanas de sesión de campo.

Dirección de todas las cifras: **base optimizada → etapa 2**.

| Condición | Ruta | LCP, ms | Hilo al cargar, ms | Hilo tras salto, ms | Respuesta, ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 390 ×4 | Inicio | 140 → 124 | 546 → 579 | 291 → 199 | 33 → 41 |
| 390 ×4 | Empresas | 116 → 140 | 485 → 474 | 432 → 155 | 46 → 28 |
| 390 ×4 | Formación | 128 → 160 | 460 → 471 | 551 → 517 | 30 → 26 |
| 1440 ×1 | Inicio | 52 → 60 | 203 → 167 | 132 → 62 | 26 → 28 |
| 1440 ×1 | Empresas | 56 → 60 | 153 → 126 | 123 → 47 | 29 → 29 |
| 1440 ×1 | Formación | 64 → 52 | 163 → 131 | 118 → 110 | 29 → 31 |
| 390 ×6 + red | Inicio | 1616 → 1708 | 444 → 979 | 260 → 292 | 34 → 66 |
| 390 ×6 + red | Empresas | 1592 → 1644 | 477 → 737 | 153 → 162 | 16 → 19 |
| 390 ×6 + red | Formación | 1604 → 1668 | 417 → 767 | 218 → 206 | 28 → 23 |

El desplazamiento acumulado inicial fue cero en las 54 visitas. Tras el salto fue cero salvo Formación en móvil, donde el valor preexistente **0,071947** se repitió en ambas versiones. La mediana de saltos JS de más de 25 ms tras el scroll fue cero en escritorio. En ×4, Formación pasó de 0 a 1. En ×6, Inicio mantuvo 2, Empresas pasó de 1 a 0 y Formación siguió en 0.

El trabajo tras scroll baja en las tres rutas sin latencia emulada. Persisten una subida de la mediana de LCP (+52 a +92 ms) y más trabajo inicial en ×6 + red. La base optimizada y la segunda etapa tienen presupuestos de apertura distintos (220 y 900 ms). En una ronda diagnóstica de una visita por ruta y versión, la base no preparó ninguna de las tres animaciones del H1; la segunda etapa preparó los títulos de Inicio, Empresas y Formación a los 2445, 2231 y 2070 ms desde la navegación. La ventana inicial incluye escenas distintas bajo esa condición. Las mediciones no aíslan qué parte del trabajo adicional corresponde al H1, al CSS o a otros módulos. En Inicio a ×6 también aumenta la respuesta al salto. No se ha demostrado paridad bajo red y CPU restringidas.

### Tamaño de los recursos

| Recurso | Base, B | Etapa 2, B | Diferencia |
| --- | ---: | ---: | ---: |
| JS externo único, sin compresión | 87.423 | 88.698 | +1,5% |
| JS externo único, gzip | 38.582 | 38.166 | −1,1% |
| CSS externo único, sin compresión | 138.005 | 142.650 | +3,4% |
| CSS externo único, gzip | 28.375 | 29.564 | +4,2% |

Son sumas por archivo único en `dist/_astro/`, excluyen HTML e inline. La siguiente tabla usa bytes **decodificados solicitados por ruta**, no el tamaño total del build. Los módulos nuevos se cargan al acercarse a sus escenas; el motor JS SVG permanece fuera de la apertura.

| Ruta (390 px, ×4) | JS inicial, B | JS adicional en ventana de scroll, B | CSS inicial, B |
| --- | ---: | ---: | ---: |
| Inicio | 33.147 → 35.927 | 438 → 1.739 | 83.635 → 87.176 |
| Empresas | 38.161 → 40.941 | 976 → 1.739 | 77.506 → 81.047 |
| Formación | 33.499 → 35.237 | 2.883 → 3.563 | 84.321 → 87.948 |

### Interacciones

Cinco muestras por celda en cada versión, con el contenido visible y las entradas asentadas. Tiempo entre lanzar el evento y el segundo `requestAnimationFrame` (mediana [mín.–máx.], ms); los eventos se instrumentaron y no representan INP ni latencia de hardware.

| Evento | 390 px, CPU ×4 | 1440 px, CPU ×1 |
| --- | ---: | ---: |
| Entrada de puntero en iniciativa de Empresas | 11 [6–18] → 6 [3–18] | 10 [8–11] → 11 [8–12] |
| Búsqueda de encuentros en Comunidad | 25 [13–34] → 21 [9–32] | 26 [12–28] → 11 [8–12] |

### Trazas de composición y SVG

Una traza por ruta y versión en móvil ×4, sin red emulada. Se suman los eventos que empiezan dentro de la ventana marcada. `RasterTask` agrega tiempos de varios hilos y puede solaparse con otras categorías; no representa latencia de cuadro. Las ventanas también pueden incluir carga de imágenes o animaciones de secciones vecinas.

| Ventana | Recálculo de estilos, ms | Layout, ms | Paint, ms | Raster, ms |
| --- | ---: | ---: | ---: | ---: |
| Inicio · I3 · Deep Staggered Lift | 31 → 41 | 3 → 3 | 59 → 24 | 17 → 7 |
| Empresas · EM2 · Deep Staggered Lift | 71 → 30 | 7 → 6 | 131 → 14 | 73 → 10 |
| Inicio · I5 · Progressive Construction/Active Trace de entrada | 103 → 102 | 144 → 97 | 128 → 112 | 62 → 73 |
| Empresas · EM4 · Progressive Construction/Active Trace de entrada | 71 → 92 | 83 → 90 | 75 → 84 | 25 → 79 |
| Formación · F3 · Cinematic Reveal | 20 → 92 | 2 → 19 | 15 → 73 | 13 → 75 |
| Formación · F2 · Icon Assembly | 14 → 41 | 0 → 13 | 2 → 12 | 4 → 7 |
| AI Labs · apertura Geo Editorial, 2,3 s | 85 → 49 | 25 → 24 | 89 → 73 | 75 → 45 |
| Comunidad · footer · Rising Horizon | 0 → 39 | 0 → 2 | 0 → 59 | 3 → 18 |

En AI Labs la apertura pasó de **33.802 a 27.248 B** de JS externo inicial en esta traza, con LCP de **116 → 152 ms** y desplazamiento acumulado cero en ambas versiones. El motor de Anime.js ya no se descarga solo para mover las capas nativas del paisaje.

Para las iniciativas se adelantó el cálculo de segmentos, se dejó de leer la geometría SVG en cada tick y se retiraron las máscaras de dash al completar su tramo. Aun así, aumenta el raster en ambas ventanas: la nueva coreografía dibuja geometrías independientes, máscaras y rellenos sobre más superficies. También aumentó el coste de la máscara y la imagen de Cinematic Reveal frente a la entrada anterior. Estas diferencias siguen abiertas como coste residual; los datos no prueban que cada patrón sea equivalente al anterior en rendimiento. Algunas escenas opcionales de Comunidad y Equipo ya estaban visibles al arranque de la traza y se asentaron, por lo que sus ventanas de salto no sirven como comparación del coste del efecto.

### Reproducción

Sirve dos copias inmutables de `dist/` (por ejemplo, `http://127.0.0.1:4381` y `http://127.0.0.1:4385`) con `python3 -m http.server --directory <dist> <puerto>`. Las mediciones son de laboratorio: no incluyen dispositivo físico, INP de campo, ni frames perdidos del compositor.

```sh
PLAYWRIGHT_MODULE=/ruta/a/playwright MOTION_REPEATS=3 \
  node scripts/profile-motion.mjs /tmp/opencode/etapa2.json \
  http://127.0.0.1:4381 http://127.0.0.1:4385

PLAYWRIGHT_MODULE=/ruta/a/playwright MOTION_STAGE_TWO=1 MOTION_TRACE=1 MOTION_REPEATS=1 \
  node scripts/profile-motion.mjs /tmp/opencode/etapa2-trace.json \
  http://127.0.0.1:4381 http://127.0.0.1:4385
```
