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

## Matriz de conformidad del PR #24

El reenfoque recorre las 11 entradas en `src/pages/`, los 3 layouts, los 73 componentes Astro y el catálogo. Incluye las dependencias transitivas de cada ruta, su CSS, los controles creados en el navegador y los módulos de `src/motion/`. La matriz identifica los consumidores de cada superficie y una selección de tokens verificables de cada rol. La referencia completa de átomos y variantes está en el inventario y las fichas de `/design-system/`.

La base de las páginas públicas es `BaseLayout` → `global.css` → `tokens.css`, `theme.css`, `controls.css` y `card-interactions.css`. Comparten `SiteHeader`, `HeaderCTA → Button`, `Dropdown` para divulgación nativa, `SiteFooter` y los tokens de tipografía, fondo, foco y tamaño de control. `InteriorLayout` compone esta base para directorios, fichas, Equipo y Comunidad. Las escenas listadas se cargan desde `patterns.ts` por los atributos `data-scene`. Las entradas con `data-reveal` usan `EditorialMotion → reveal.ts`.

| Ruta o plantilla | Componentes compartidos característicos | Tokens directos o heredados comprobados | Patrones de movimiento |
| --- | --- | --- | --- |
| `/` · Inicio | ImmersiveHero, Button, TextLink, Section, SectionHeading, VerticalCard → Card, InitiativeGrid → InitiativeCard → Card, RollingValue, ClosingCTA | `--type-display`, `--space-section`, `--control-target-height`, `--focus-offset`, `--editorial-radius`, `--editorial-*`, `--motion-arrow-*` | `kinetic`, `narrative`, `lift`, `metrics`, `signal` y `trace`, `organic`, `horizon`, reveal editorial |
| `/empresas/` | ImmersiveHero, Button, TextLink, CollaborationCard → Card, InitiativeGrid, FormCTA, OrganizationContactForm → FormField, Label, Input, Select, Textarea y Checkbox | `--editorial-card`, `--layout-gutter`, `--field-height`, `--field-padding`, `--field-gap`, `--input`, `--error`, `--icon-chevron` | `kinetic`, `lift`, `narrative`, `signal` y `trace`, `convergence`, `horizon`, reveal y feedback de controles |
| `/formacion/` | ImmersiveHero, InformationalCard e ImmersiveCard → Card, SectionHeading, TextLink, ClosingCTA, FormCTA, AcademyWaitlistForm → FormField, Label, Input, Radio y Button | `--type-section`, `--space-card`, `--control-target-height`, `--field-gap`, `--motion-arrow-down`, `--motion-stagger-icon-part` | `kinetic`, `icon` e `icon-hover`, `cinematic`, `metrics`, `organic`, `convergence`, `horizon`, reveal editorial |
| `/ai-labs/` y `/investigacion/` | CompactHero, DirectoryCatalog, SearchField → Input y Label, DirectoryFilter → Dropdown y Checkbox, Button en plantilla de chip, Select, Dialog, ViewToggle → Button, Pagination → Button, DirectoryResult y tarjetas → Card y Badge | `--control-target-height`, `--button-chip-height`, `--type-compact-hero`, `--line`, `--editorial-radius`, `--shadow-popover`, `--duration-sheet` | `geo`, `catalog`, `horizon`, disclosure del directorio, flechas y feedback para resultados |
| `/ai-labs/[slug]/` | InteriorLayout, DirectoryBack, ProductCover, ProductTags → Badge, MetadataPanel → Card, ProductCard, botón de acceso, ShareEntry → Button e Input, Badge de demo | `--editorial-radius`, `--stroke-default`, `--control-target-height`, `--type-card-title`, `--type-caption`, `--space-stack` | reveal editorial, zoom y flecha de tarjeta, `horizon` |
| `/investigacion/[slug]/` | InteriorLayout, DirectoryBack, DirectoryImage, ResearchContent, ResearchResources → Button y ShareEntry, MetadataPanel → Card, ResearchCard, ProductCard, Badge de demo | `--measure-reading`, `--control-target-height`, `--type-title`, `--type-caption`, `--leading-body`, `--line` | reveal editorial, zoom y flecha de tarjeta, `horizon` |
| `/equipo/` | CompactHero, TeamGrid → TeamCard → Card, ClosingCTA → Button, SectionHeading | `--type-compact-hero`, `--space-related`, `--radius-small`, `--stroke-default`, `--duration-portrait-image`, `--motion-icon-nudge` | `geo`, `portrait`, `organic`, `horizon`; feedback CSS de retrato y enlaces |
| `/comunidad/` | CompactHero, CommunityCalendar → SearchField, Select, Button y CommunityEvent → TextLink, CommunityEventSubscription → FormCTA, FormField, Input, Label y Button, ClosingCTA | `--control-target-height`, `--editorial-rose-edge`, `--field-height`, `--icon-chevron`, `--duration-control`, `--motion-stagger-sweep-part` | `geo`, `sweep`, `editorial`, `convergence`, `organic`, `horizon`; picker y feedback compartido |
| `/privacidad/` | BaseLayout, SiteHeader y SiteFooter, navegación y tablas HTML | `--site-header-height`, `--space-section`, `--type-headline`, `--measure-reading`, `--line` | Estados de cabecera compartidos. Footer en estado estático por configuración de la ruta. |
| `DirectoryDetail.astro` · layout conservado | InteriorLayout, DirectoryLink, Badge, metadatos nativos | `--outline`, `--type-label`, `--editorial-radius`, `--space-card` | Usa el footer compartido cuando se monta. Actualmente las dos rutas dinámicas usan InteriorLayout. |
| `/inicio-atlas/` · referencia local | BaseLayout, SiteHeader, SiteFooter, ClosingCTA; facsímil editorial | Tokens globales y estilos de arte de `atlas-preview.css` | La secuencia del facsímil tiene declaración de excepción y solo se sirve en desarrollo. |
| `/design-system/` | Los 21 átomos de `src/components/ui/`, sus compuestos y los componentes reales en ApprovedMotionExample; MotionGallery usa Button, Select, Input y Checkbox | Tokens de las fundaciones, curvas, tiempos y escalas de ambos temas. La barra aplica ajustes por ejemplo. | Los mismos módulos de `patterns.ts` y la galería de experimentos aislada del sitio público. |

### Desviaciones adicionales y correcciones

| Severidad | Desviación | Corrección desde la fuente |
| --- | --- | --- |
| P1 | `directory.ts` creaba los botones para quitar filtros sin pasar por el átomo. Tabs también renderizaba un botón propio. El panel experimental de Motion tenía campos dibujados por separado. | El directorio clona un `<template>` con `Button` renderizado por Astro. Tabs compone `Button` y el catálogo usa `Select`, `Input` y `Checkbox` para sus controles. |
| P1 | `editorial.ts` y `hero.ts` dividían pistas por la duración activa antes de volver a multiplicarlas. El stagger local de planos, metadatos y columnas se mantenía separado de Motion Tokens. | Cinematic, Sweep, Editorial, Portrait, Horizon y Geo escalan sus pistas desde referencias calibradas. Los intervalos de planos, metadatos y columnas leen tokens. Lift y Catalog Lift consumen la curva de asentamiento del sistema. |
| P2 | Varios átomos heredaban tiempos y curvas internos de daisyUI, independientes de los tokens del proyecto. | Button, Checkbox, Radio, Switch, Tabs, Accordion, Dropdown, Dialog y Skeleton fijan parámetros de Motion System desde sus átomos. Se conservan los fotogramas de la biblioteca y el estado estático con movimiento reducido. |
| P2 | Enlaces y controles repetían la altura habitual de 44 px. La portada de AI Labs restaba un píxel al radio en cada presentación. La etiqueta de demo en detalle imitaba un badge. | `--control-target-height` se comparte con Button. La portada deriva su radio interior del radio editorial y el grosor de borde. Las tres plantillas de detalle consumen Badge para las etiquetas enmarcadas. |

La regla de Astro cubre botones, entradas visibles, selectores, textareas y diálogos, incluyendo el catálogo. El análisis TypeScript detecta creación literal de estos controles y valores predeterminados positivos de duración, delay y stagger para Motion. También se controlan utilidades Tailwind de movimiento que saltan los tokens y separaciones de foco literales. Los campos ocultos de transporte pueden conservar su HTML nativo.

### Excepciones conservadas en el reenfoque

- Los disparadores de `details` usan `summary`. La navegación, los enlaces de contenido, tablas y agrupaciones de campos conservan su HTML nativo. Checkbox y Radio exponen la variante oficial `native` para los controles que ya la usan. CookieConsent conserva su DOM gestionado por la biblioteca y su puente de tokens.
- Los pesos y tamaños fluidos propios de una jerarquía editorial y las geometrías SVG se conservan en sus composiciones. El directorio calcula disponibilidad y posición del panel contra el viewport. Los chips y las pestañas conservan su densidad propia. Los rangos y límites que puede editar quien usa el laboratorio de Motion son parámetros del experimento.
- Las referencias de tiempo, las proporciones de fase, los desplazamientos SVG y los offsets de fotogramas específicos describen cada composición aprobada. Los tokens activos gobiernan la reproducción y el escalonado reutilizable.

Se reutilizó la evidencia anterior para las superficies ajenas al reenfoque. La verificación adicional se centró en la propagación de tokens y la equivalencia visual y de movimiento de los consumidores modificados.
