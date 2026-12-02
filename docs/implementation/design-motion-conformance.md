# Etapa 11.0 · Conformidad del Design System y Motion System

## Diagnóstico

Base auditada: `0345ec4` de `main`. El [PR del banner de cookies](https://github.com/AIPlayGrounds-org/website/pull/23) ya estaba integrado en esa base y quedó fuera del diff de esta etapa. Los otros PR abiertos eran de dependencias.

| Superficie | Cobertura y verificación |
| --- | --- |
| Inicio, Empresas y Formación | Heroes inmersivos, tarjetas, iniciativas, métricas, CTA, enlaces y formularios. |
| AI Labs e Investigación | Listados, búsqueda, filtros, orden, selector de vista, diálogo móvil, estados vacíos y ambas plantillas de detalle. Tres fichas de AI Labs y cuatro de Investigación con datos demo locales. En esta base las colecciones publicadas están vacías. |
| Equipo y Comunidad | Heroes compactos, retratos y vínculos profesionales, calendario, historial, filtros, enlaces y suscripción. |
| Privacidad y superficies globales | Índice y navegación por anclas, tipografía, cabecera y menú móvil, footer y sus enlaces. `/sobre/` devuelve 404 local y no tiene página, plantilla ni destino de navegación en el repositorio. Añadir esa página queda fuera de una auditoría de conformidad. |
| Catálogo y Atlas | Fundación de tokens, variantes de átomos, compuestos y sección Motion. Atlas es una referencia local excluida del build. |

Se siguió la cadena desde `tokens.css` y el puente de Tailwind/daisyUI hasta los átomos, los compuestos, las rutas y el catálogo. Se contrastaron las unidades, colores, sombras, capas, tipografía, espacios, radios y estados con el significado de cada token. Para movimiento se revisaron las declaraciones de escena, el arranque, los módulos compartidos y el cierre de los efectos. La comprobación estática se complementó con DOM, estilos computados, navegación por teclado, simulación de preferencias y comparaciones visuales.

| Severidad | Evidencia y causa | Corrección verificada localmente |
| --- | --- | --- |
| P1 | `OrganizationContactForm → FormField → Select` usaba daisyUI, pero `controls.css` restablecía `appearance: auto` y reemplazaba el fondo, devolviendo la flecha al navegador. El ejemplo editorial del catálogo hacía lo mismo. En `DirectoryCatalog.astro` y `CommunityCalendar.astro` había implementaciones independientes del chevrón Lucide. | `Select.astro` renderiza el chevrón, reserva su espacio y comparte estados. El formulario y el orden mantienen el picker del sistema operativo. Comunidad conserva la mejora de daisyUI, sus opciones tematizadas y el giro con movimiento habilitado. Los formularios de Academia y de eventos no tienen `Select`. |
| P1 | `kinetic.ts`, `assembly.ts`, `convergence.ts` y `signal.ts` dividían pistas por el mismo token que después las multiplicaba. Cambiar la duración de la escena dejaba esas pistas con su duración anterior. | Se usan referencias de las secuencias aprobadas para normalizar las pistas. El token activo escala su duración. El escalonado interno de Icon Assembly e Icon Hover pasó a tokens con los valores anteriores de 65 y 28 ms. |
| P2 | `ShareEntry.astro` renderizaba su propio botón y campo de solo lectura en las dos plantillas de detalle. | Usa `Button` en variante `plain` e `Input` en apariencia `inline`. Se conservan el contrato de compartir, la copia de respaldo y el foco en el campo cuando falla el portapapeles. |
| P2 | `privacidad.astro` medía el espacio del encabezado con `--space-section`. En móviles la altura era inferior a la cabecera fija y cortaba el H1. | La separación inicial usa el mayor valor entre el espacio editorial y la altura de cabecera más el espacio de bloque. Se conservan la tipografía y el contenido de la política. |
| P2 | `review-design-tokens.js` aún esperaba el color de un token anterior de Button y el fondo de una composición anterior en las verticales. La prueba se detenía antes de verificar Motion. | Se actualizan los consumidores comprobados y se verifica que las cuatro duraciones gobiernen sus pistas al duplicar el token en el catálogo. |

Sin hallazgos P0. Los dos P1 identificados quedaron corregidos en la rama. El análisis de Astro ahora detecta `<select>` directo en componentes, layouts y páginas de producción. La comprobación de navegador compara el átomo de Empresas con el editorial del catálogo y prueba tamaño, ubicación, teclado y estados en los demás consumidores.

## Excepciones de composición

- Los puntos de quiebre de navegación, calendario y directorios responden a su contenido. La geometría, los recortes, las paletas SVG, los puntos focales basados en datos y las fases calibradas de cada escena conservan sus valores específicos.
- Las marcas de GitHub y LinkedIn del perfil mantienen su dibujo y comparten las medidas visuales del sistema con el icono web de Lucide. Los átomos que hoy se usan únicamente en el catálogo, como Skeleton y Switch, mantienen sus demos sin añadir usos ficticios al sitio.
- Los avisos de composición tipográfica en Empresas y su fondo cálido corresponden a la referencia editorial aprobada. El Atlas mantiene su facsímil y los controles internos de experimentación Motion pueden usar primitivas nativas. La revisión de rendimiento, Core Web Vitals y WCAG queda fuera de esta etapa.

## Evidencia local

- Chromium revisó **68 vistas antes y 68 después**, a 320, 390, 768 y 1440 CSS px. Las vistas corresponden a ocho rutas públicas existentes (incluida Privacidad), siete fichas demo, el catálogo y Atlas. Las vistas servidas devolvieron HTTP 200 y quedaron sin desbordamiento horizontal ni errores de ejecución.
- Se verificaron teclado, búsqueda, filtros, orden, diálogo y retorno de foco, estados del selector y el respaldo de compartir sin portapapeles. Los heroes y las fichas siguieron visibles sin JavaScript. Se compararon las pistas, duraciones y propiedades intermedias de Kinetic Typography, Compositional Convergence, Progressive Construction, Icon Assembly e Icon Hover con los valores aprobados de la base. Se ejercitaron el avance, la interrupción y el movimiento reducido.
- [Selectores antes y después](visual-review/design-motion-conformance/selectores.webp) y [cabecera de Privacidad antes y después](visual-review/design-motion-conformance/privacidad.webp).
- `npm run ci:check` con Node 24.22.2 en una copia limpia de los archivos del repositorio. El proceso incluye las 57 pruebas, el build estático público, el catálogo separado, la auditoría de salida y el dry-run del Worker. La comprobación local de aislamiento no sustituye la comprobación del despliegue de preview.
- El resultado de GitHub Actions, Workers Builds y la revisión autenticada de Access se registra en el PR para que la evidencia se pueda vincular al commit de la preview.
