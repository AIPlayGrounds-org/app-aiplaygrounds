import type { SequenceName } from '../motion/scene';

export const sequenceSources = [
  '/src/motion/sequence.ts',
  '/src/motion/native-sequence.ts',
  '/src/motion/easing.ts',
  '/src/motion/typography.ts',
  '/src/motion/assembly.ts',
  '/src/motion/editorial.ts',
  '/src/motion/hero.ts',
  '/src/motion/convergence.ts',
] as const;

export const approvedMotion = [
  {
    id: 'kinetic',
    title: 'Kinetic Typography',
    name: 'Typography · apertura inmersiva',
    api: 'WAAPI · fotogramas con offset y pistas escalonadas',
    tokens: '--duration-hero, --motion-*-kinetic-*',
    use: 'Inicio, Empresas y Formación. El ritmo comienza en las palabras y continúa hacia la descripción y las acciones. Admite alineación centrada, lateral y cielo abierto.',
    note: 'Cada acción espera con opacidad cero, desde la preparación hasta su turno (800 ms + 100 ms por acción). El H1 conserva su texto accesible y el paisaje permanece estable.',
    code: '<ImmersiveHero id="F1" image={image} title={title} description={description} composition="open-sky" />',
    source: '/src/components/site/ImmersiveHero.astro',
  },
  {
    id: 'lift',
    title: 'Deep Staggered Lift',
    name: 'Entrada · verticales y alianzas',
    api: 'WAAPI · offsets 0 / .80 / 1, reloj lineal',
    tokens:
      '--duration-deep-lift, --motion-stagger-deep, --editorial-ease-out, --motion-ease-standard',
    use: 'Inicio y Empresas. Cada tarjeta completa sube de 140 px a −4 px y se asienta en 0. 950 ms por elemento, con 120 ms entre entradas simultáneas.',
    note: 'Una entrada por viewport; las cuatro verticales y las dos colaboraciones usan SVG Geo Editorial estáticos con el zoom de hover del medio.',
    code: '<div data-scene-group>\n  {verticals.map((vertical) => <VerticalCard {...vertical} />)}\n</div>',
    source: '/src/components/site/VerticalCard.astro',
  },
  {
    id: 'metrics',
    title: 'Rolling Digits',
    name: 'Typography / Metrics · odómetro',
    api: 'Anime.js WAAPI · translateY(), separado por dígito',
    tokens:
      '--duration-metrics, --motion-reel-steps*, --motion-stagger-digit, --motion-stagger-group',
    use: 'Inicio y Formación. Usa compact en cifras junto a texto; display en cifras principales. Admite separadores, signos y unidades como «36 h».',
    note: 'El lector de pantalla recibe la cifra real una vez. Solo se crean carretes mientras se anima.',
    code: '<ul data-scene="metrics">\n  <li data-motion-rule><strong><RollingValue value="1,200+" density="display" /></strong></li>\n</ul>\n<SceneMotion />',
    source: '/src/components/site/RollingValue.astro',
  },
  {
    id: 'narrative',
    title: 'Narrative Flow',
    name: 'Entrance & Exit · lectura editorial',
    api: 'Anime.js WAAPI · máscaras por línea, inset()',
    tokens:
      '--duration-narrative, --motion-stagger-line, --motion-stagger-group, --motion-arrow-x, --motion-arrow-y',
    use: 'Inicio y Empresas. Encadena título, texto y enlaces según el orden de lectura. Marca el borde existente con data-motion-rule si lo hay.',
    note: 'Las líneas se calculan al entrar. Al recibir foco o cambiar el ancho se restaura el texto original.',
    code: '<Section data-scene="narrative">\n  <SectionHeading data-scene-title>{title}</SectionHeading>\n  <p data-scene-copy>{description}</p>\n  <TextLink data-scene-actions href={href}>{label}</TextLink>\n</Section>\n<SceneMotion />',
    source: '/src/motion/narrative.ts',
  },
  {
    id: 'organic',
    title: 'Organic Reveal',
    name: 'Entrance & Exit · llamada ilustrada',
    api: 'Anime.js WAAPI · ellipse(), transform, máscaras por línea',
    tokens:
      '--duration-organic, --motion-mask-origin, --motion-ease-mask, --motion-scale-landscape-entry, --motion-stagger-line, --motion-scale-action',
    use: 'Inicio, Formación, Equipo y Comunidad. Admite paisaje encuadrado o recorte transparente; el origen sigue el anclaje de la imagen.',
    note: 'La máscara se limita al arte y no altera sus dimensiones. Usa Convergence para formularios completos.',
    code: '<ClosingCTA id="F6" {title} {paragraphs} {buttons} illustration={image} />',
    source: '/src/components/site/ClosingCTA.astro',
  },
  {
    id: 'convergence',
    title: 'Compositional Convergence',
    name: 'Sequences · conversión ilustrada',
    api: 'Anime.js WAAPI · inset(), transform, opacity',
    tokens:
      '--duration-convergence, --motion-distance-card, --motion-distance-convergence-row, --motion-duration-convergence-row, --motion-stagger-convergence-row',
    use: 'Empresas y Formación. Admite arte al inicio o al final de las columnas; en móvil converge en el eje de lectura. Marca cada fila, incluido el botón.',
    note: 'Desde el 36% de la secuencia, cada campo entra de derecha a izquierda (24 px), con su etiqueta y su propio turno. La entrada dura 420 ms, con 100 ms entre filas. El foco y la interacción asientan la escena.',
    code: '<FormCTA id="EM6" {title} {description} illustration={image}>\n  <OrganizationContactForm />\n</FormCTA>',
    source: '/src/components/site/FormCTA.astro',
  },
  {
    id: 'signal',
    title: 'Progressive Construction',
    name: 'SVG · Editorial técnico',
    api: 'Anime.js createTimeline() · trazo lineal, rellenos y máscaras',
    tokens:
      '--duration-signal-build, --motion-stagger-deep, --motion-ease-construct-fill',
    use: 'Inicio y Empresas. Cuatro geometrías se dibujan a su propio ritmo. El enlace termina a 1200 ms; el dibujo dura hasta 1780 ms, con 120 ms entre tarjetas.',
    note: 'Una entrada por viewport. Los trazos dashed mantienen su ritmo por medio de una máscara geométrica.',
    code: '<InitiativeGrid>\n  <InitiativeCard illustrationId="inicio-art-labs" illustration="labs" {...labs} />\n</InitiativeGrid>',
    source: '/src/motion/signal.ts',
  },
  {
    id: 'trace',
    title: 'Active Trace',
    name: 'SVG / Interactions · señal de respuesta',
    api: 'initiativeSignal(root, options, "trace") · recorrido lineal por longitud',
    tokens: '--duration-active-trace, --motion-ease-draw',
    use: 'Inicio y Empresas. Pasa el cursor por cualquier zona de la tarjeta o enfoca su enlace con Tab. Prueba las cuatro variantes de la familia.',
    note: '980 ms por interacción sobre la misma ruta de Progressive Construction, sin pulsos ni reconstrucción.',
    code: 'const play = await patterns.trace();\nconst trace = play(card);\n// Antes de repetir: trace.revert();',
    source: '/src/components/site/InitiativeCard.astro',
  },
  {
    id: 'icon',
    title: 'Icon Assembly',
    name: 'Formación · capacidades y formatos',
    api: 'WAAPI · partes SVG, centro local y fotogramas con offset',
    tokens:
      '--duration-icon-assembly, --motion-stagger-deep, --motion-stagger-icon-part, --editorial-ease-out',
    use: 'La tarjeta entra en 520 ms. Las partes del icono comienzan a 120 ms, escalonadas 65 ms, y el texto entra a 330 ms. Stagger de tarjetas: 120 ms.',
    note: 'Una entrada por viewport. Las seis geometrías se conservan; el hover usa una microinteracción independiente.',
    code: '<InformationalCard {title} {description}><AcademyMotif slot="icon" name={icon} /></InformationalCard>',
    source: '/src/components/site/AcademyMotif.astro',
  },
  {
    id: 'icon-hover',
    title: 'Icon Assembly · hover',
    name: 'Formación · partes del icono',
    api: 'WAAPI · traslación local en tres fotogramas',
    tokens:
      '--duration-icon-hover, --motion-stagger-icon-hover-part, --editorial-ease-out',
    use: '530 ms por parte, stagger interno de 28 ms; pasa el puntero sobre cada card o usa los controles.',
    note: 'Sin repetir la entrada ni reconstruir el SVG.',
    code: 'const play = await patterns["icon-hover"]();\nplay(card);',
    source: '/src/motion/assembly.ts',
  },
  {
    id: 'cinematic',
    title: 'Cinematic Reveal',
    name: 'Formación · dos recorridos',
    api: 'WAAPI · recorte inferior, movimiento de imagen y panel',
    tokens:
      '--duration-cinematic, --motion-stagger-cinematic, --motion-radius-reveal',
    use: 'Recorte de 1050 ms, imagen de 1500 ms y panel de 780 ms a partir de 430 ms. El segundo card empieza 160 ms después.',
    note: 'Una entrada por viewport. La escala CSS de hover se compone con el transform de entrada.',
    code: '<ImmersiveCard {title} {eyebrow} {description} {value} />',
    source: '/src/components/site/ImmersiveCard.astro',
  },
  {
    id: 'sweep',
    title: 'Horizontal Sweep',
    name: 'Comunidad · encuentro destacado',
    api: 'WAAPI · máscara horizontal, imagen y cinco partes editoriales',
    tokens:
      '--duration-horizontal-sweep, --motion-ease-sweep, --motion-stagger-sweep-part, --motion-ease-media-hover',
    use: 'Recorte de 1150 ms, portada de 1250 ms y contenido desde 380 ms con 85 ms entre partes. Total de hasta 1410 ms.',
    note: 'El zoom hover trabaja en la imagen; la entrada mueve su marco. El foco asienta la escena.',
    code: '<CommunityEvent event={featured} featured />',
    source: '/src/components/site/CommunityEvent.astro',
  },
  {
    id: 'editorial',
    title: 'Editorial Stagger',
    name: 'Comunidad · encuentros anteriores',
    api: 'WAAPI · translateY y línea scaleX',
    tokens:
      '--duration-editorial-stagger, --motion-stagger-catalog, --editorial-row-hover',
    use: 'Entrada de 560 ms por fila, 100 ms entre filas visibles. La divisoria crece desde la izquierda durante 420 ms desde el instante 120.',
    note: 'El listado tiene activación propia; al cambiar filtros, se asientan las filas sin reproducir otra vez la entrada.',
    code: '<li data-scene="editorial"><CommunityEvent {event} inHistory /></li>',
    source: '/src/components/site/CommunityCalendar.astro',
  },
  {
    id: 'catalog',
    title: 'Catalog Lift',
    name: 'AI Labs e Investigación · cuadrícula y listado',
    api: 'WAAPI · variante de Deep Staggered Lift',
    tokens:
      '--duration-catalog-lift, --motion-stagger-catalog, --editorial-ease-out, --motion-ease-standard',
    use: '720 ms por tarjeta, 100 ms entre entradas simultáneas. Desplazamiento inicial de 60 px y asentamiento desde −2 px al 82%.',
    note: 'Una vez por navegación. Buscar, ordenar y alternar vistas no reinicia la entrada.',
    code: '<DirectoryResult {index}><ProductCard {product} /></DirectoryResult>',
    source: '/src/components/directory/DirectoryResult.astro',
  },
  {
    id: 'portrait',
    title: 'Portrait Reveal',
    name: 'Equipo · dirección y fichas horizontales',
    api: 'WAAPI · máscara direccional, escala de foto y datos',
    tokens:
      '--duration-portrait, --motion-stagger-portrait, --motion-stagger-catalog',
    use: 'Dirección: máscara ascendente y texto en Y (1170 ms, stagger 130 ms). Horizontal: máscara a la derecha y texto en X (870 ms, stagger 100 ms).',
    note: 'Cada grupo tiene activación independiente. El zoom hover se compone con la escala de entrada.',
    code: '<TeamGrid group="direction" />\n<TeamGrid group="organization" />',
    source: '/src/components/team/TeamCard.astro',
  },
  {
    id: 'horizon',
    title: 'Rising Horizon',
    name: 'Footer · paisaje, identidad y navegación',
    api: 'WAAPI · máscara ascendente de la imagen panorámica',
    tokens:
      '--duration-rising-horizon, --motion-stagger-editorial, --motion-stagger-horizon-nav, --editorial-ease-out',
    use: 'Paisaje de 1450 ms. Identidad desde 250 ms con escalones de 110 ms; navegación desde 450 ms con escalones de 100 ms.',
    note: 'Conserva la imagen original en una sola superficie; la escena no tiene loops.',
    code: '<SiteFooter />',
    source: '/src/components/site/SiteFooter.astro',
  },
  {
    id: 'geo',
    title: 'Landscape Assembly',
    name: 'Geo Editorial · paisajes compactos y suscripción',
    api: 'WAAPI · grupos SVG, desplazamiento cúbico y opacidad lineal',
    tokens: '--duration-geo, --motion-stagger-geo-layer, --motion-ease-geo',
    use: 'Planos de 900 ms, stagger de 155 ms; la nieve inicia a 160 ms. Duración total de 1365 o 1520 ms según el paisaje.',
    note: 'La opacidad se completa en los primeros 225 ms de cada plano. En la suscripción, el valle usa las mismas pistas que el hero de Comunidad y entra al alcanzar la sección.',
    code: '<CompactHero {id} {title} {description} variant="exploration" />',
    source: '/src/components/site/CompactHero.astro',
  },
] as const satisfies ReadonlyArray<{
  id: SequenceName;
  title: string;
  name: string;
  api: string;
  tokens: string;
  use: string;
  note: string;
  code: string;
  source: string;
}>;

export const approvedVariants: Partial<
  Record<SequenceName, Record<string, string>>
> = {
  lift: { verticals: 'Verticales', alliances: 'Alianzas' },
  convergence: {
    contact: 'Contacto · Empresas',
    waitlist: 'Lista de espera · Formación',
    'events-initial': 'Suscripción · validación local',
    'events-sending': 'Suscripción · enviando',
    'events-success': 'Suscripción · éxito (demo)',
    'events-partial': 'Suscripción · registro guardado (demo)',
    'events-error': 'Suscripción · error (demo)',
  },
  catalog: { grid: 'Cuadrícula · AI Labs', list: 'Listado · Investigación' },
  icon: { pillars: 'Capacidades', formats: 'Formatos' },
  'icon-hover': { pillars: 'Capacidades', formats: 'Formatos' },
  portrait: { vertical: 'Dirección', horizontal: 'Equipo' },
  geo: {
    construction: 'AI Labs · dunas del desierto',
    exploration: 'Investigación · cordillera nevada',
    convergence: 'Equipo · laguna altoandina',
    connection: 'Comunidad · islas y litoral',
    events: 'Comunidad · paisaje de suscripción',
  },
};
