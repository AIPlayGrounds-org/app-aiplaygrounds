# Analítica del website

Etapa 7: instrumentación disponible; recopilación opcional apagada. Los flags
son falsos por defecto y el sitio aún no emite decisiones de consentimiento.
Coste adicional: $0/mes. Los accesos administrativos y la recepción real se
verifican por separado de las pruebas con proveedores simulados.

## Arquitectura y configuración de build

`src/scripts/analytics.ts` valida los eventos, construye payloads nuevos y
entrega los eventos al adaptador suscrito. Sin suscriptor no hay cola ni
reproducción posterior. `analytics-client.ts` conecta el sitio estático al
controlador de consentimiento; `analytics-providers.ts` contiene las tres
integraciones, sin acoplar los componentes a APIs externas.

| Proveedor | Switch (por defecto `false`) | Variable de identificador y valor público | Medición |
| --- | --- | --- | --- |
| GA4, Google tag `gtag.js` | `PUBLIC_GA4_ENABLED` | `PUBLIC_GA4_MEASUREMENT_ID=G-W01SM32701` | Adquisición por origen de referencia, navegación, interacciones y conversiones |
| Microsoft Clarity | `PUBLIC_CLARITY_ENABLED` | `PUBLIC_CLARITY_PROJECT_ID=zlxwiib1sf` | Grabaciones, mapas de calor, scroll y problemas de interacción en páginas elegibles |
| Cloudflare Web Analytics | `PUBLIC_CLOUDFLARE_ANALYTICS_ENABLED` | `PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN=7db07a7a5c7f4fafaee797d4e5ed49e8` | Visitas, páginas, referencias, rendimiento real y Core Web Vitals disponibles |

Astro lee las variables al compilar. Un flag solo acepta el literal `true` y
requiere un identificador válido. Son configuración pública; las credenciales
administrativas no pertenecen al build. Web Analytics usa su beacon manual con
`spa: false`, independiente de los monitores y métricas operativas del Worker.

Los adaptadores solo pueden arrancar en un build de producción, con el origen
exacto `https://aiplaygrounds.org`, una ruta pública admitida y consentimiento.
El Design System, las rutas experimentales, localhost y los hosts de preview
están excluidos. La comprobación de Workers Builds también rechaza variables de
los proveedores en previews. Ninguna preferencia guardada en el navegador
habilita por sí sola los scripts.

Clarity se permite únicamente en Inicio y Academy, con URL inicial sin query ni
fragmento. Empresas, Equipo, Privacidad, Comunidad (invitación privada) y los
directorios y fichas (estado de búsqueda en la URL y recursos externos) quedan
fuera de grabación. Clarity y Cloudflare también se omiten cuando el navegador
expone un referente que no se limita al origen.

## Eventos y parámetros

Todos los eventos GA4 incluyen el identificador controlado `page`. En el
informe de páginas usar la dimensión estándar de ruta, basada en
`page_location` canónica; no registrar una dimensión personalizada `page`.

| Evento | Parámetros adicionales y regla |
| --- | --- |
| `page_view` | Una vez al activar GA4 en el documento actual; cambios de fragmento, filtros o historial del directorio no cuentan como una página nueva. `send_page_view: false` evita el envío automático inicial. |
| `cta_click` | `section`, `cta_id`, `destination`, `destination_type` (`page`, `section`, `external`), `inquiry_type` si aplica. Navegación y CTA instrumentados con un delegado que también admite clic medio. |
| `form_start` | `form_id`, `cta_origin`, `inquiry_type` o `academy_line` cuando se conocen. Una vez por formulario, en la primera interacción de foco relevante. |
| `form_error` | Mismo contexto del formulario; `reason`: `validation`, `verification` o `submission`. |
| `generate_lead` | Mismo contexto. Único evento clave: HTTP exitoso, `status: stored` e ID de respuesta coincidente con el intento. El ID no se envía a analítica. Un fallo posterior de Resend o de la escritura de estado no invalida el almacenamiento inicial. El estado terminal del formulario evita repetir la conversión. |
| `whatsapp_click` | `section`, `destination=whatsapp_community`. Intención de entrar, sin confirmar ingreso. |
| `event_click` | `section`, `event_id` público del calendario publicado, `destination=luma`. Intención, sin confirmar inscripción. |
| `product_view` / `research_view` | `product_id` / `research_id`: slug público estable de la ficha. Sin contenido publicado no se generan estos eventos. |
| `filter_use` | `filter_type`: `facet`, `sort`, `year`, `modality`, `clear`. Solo acciones aplicadas; no se envían etiquetas ni valores de filtros. |
| `search_use` | Solo `page`. Un evento por sesión de edición no vacía, sin términos, sin recuento y sin eventos por tecla o restauración del historial. |
| `outbound_click` | `section`, `destination`: `whatsapp_community`, `luma`, `professional_profile`, `product_resource` o `research_resource`. Solo enlaces de servicios o recursos autorizados. |

`form_id` es `empresas`, `academy` o `events`; `cta_origin` es `direct` o
el identificador de un CTA permitido de Empresas. `inquiry_type` admite
`institutional` y `commercial`; `academy_line`, `ai-engineering` y
`software-with-ai`. Los enlaces internos se reducen a rutas y secciones
reconocidas. Los enlaces externos agrupados conservan su categoría, nunca
la URL, el perfil individual ni un código de invitación. Un clic a Luma o
WhatsApp puede producir `outbound_click` y su evento específico, y también
`cta_click` si es un CTA marcado. Son clasificaciones del mismo clic: no se
suman entre sí para obtener un total de interacciones.

### Cobertura por página

| Página (`page`) | Medición deliberada |
| --- | --- |
| Inicio (`home`) | Vista, CTA, navegación, interés en iniciativas a través de sus enlaces. Las verticales informativas sin controles no generan clics artificiales. |
| Empresas (`business`) | Vista, CTA institucional/comercial, inicio, errores y almacenamiento confirmado. Sin Clarity. |
| AI Academy (`academy`) | Vista, CTA hacia líneas e historial, e interés por línea a través del formulario. Las tarjetas de modalidad son informativas. |
| AI Labs (`labs`) | Vista de directorio o ficha, búsqueda y filtros cuando se renderizan, acceso externo al producto. |
| Investigación (`research`) | Vista de directorio o ficha, búsqueda y filtros cuando se renderizan, enlaces de recursos y fuentes. |
| Equipo (`team`) | Vista, CTA y clics en enlaces profesionales públicos agrupados. |
| Comunidad (`community`) | Vista, CTA, intención de eventos y WhatsApp, filtros y búsqueda del calendario, y almacenamiento confirmado de registro para eventos. Un registro almacenado puede tener la suscripción de correo todavía pendiente. |
| Privacidad (`privacy`) | Solo vista. |

### Privacidad de la transmisión

- El payload de GA4 se construye por evento: no incluye nombres, correos,
  teléfonos, mensajes, búsquedas, payloads, valores libres, credenciales,
  tokens, identificadores de sesión de la aplicación ni identificadores de
  solicitudes. No se usa User-ID ni Clarity Identify.
- GA4 usa la ruta pública canónica sin query ni fragmento y solo el origen del
  referente. No se reenvían UTM ni otros parámetros libres. Google Signals,
  personalización y todas las señales publicitarias se mantienen desactivadas
  en el adaptador; mantener también la configuración administrativa de abajo.
- `strict-origin` limita el referente emitido por cada página. Los scripts
  se insertan después de consentimiento desde orígenes exactos, sin
  `preconnect`. No se relajan encabezados ni se añaden excepciones CSP.
  Si se introduce CSP, revisar las directivas con tráfico interceptado:
  Google tag `www.googletagmanager.com` y los endpoints GA4 de colección;
  Clarity `www.clarity.ms` y sus endpoints de colección; Cloudflare
  `static.cloudflareinsights.com`, `/cdn-cgi/rum` y el endpoint de Web Analytics
  `cloudflareinsights.com` para instalación manual. No permitir comodines
  amplios por defecto.
- Los tres formularios tienen `data-clarity-mask="true"` en el contenedor que
  incluye campos, validaciones, estados y mensajes. Mantener Strict en el
  proyecto. Los SDK de terceros leen su propio contexto; en la etapa 10
  revisar sus solicitudes, referentes, cookies y redacciones con los SDK reales
  antes de habilitar los flags para visitantes.

## Contrato para la etapa 10

Sin decisión, todo está denegado. Tras cargar el módulo de página, el gestor
debe aplicar una instantánea de booleanos explícitos:

```ts
window.dispatchEvent(new CustomEvent('site:analytics-consent', {
  detail: { analytics: true, behavior: false },
}));
```

- `analytics` habilita GA4 y Cloudflare según sus switches independientes.
  GA4 Basic carga la etiqueta solo después de la autorización; inicializa
  `analytics_storage`, `ad_storage`, `ad_user_data` y `ad_personalization` en
  `denied` y actualiza solo `analytics_storage` a `granted`. No envía pings
  sin cookies antes de consentir.
- `behavior` habilita Clarity por separado, con `consentv2`,
  `analytics_Storage: 'granted'`, `ad_Storage: 'denied'`, solo donde está
  permitido. No se carga un modo cookieless antes del consentimiento.
- Para revocar, el gestor debe **persistir la decisión primero** y luego enviar
  la instantánea nueva. Se bloquean los eventos GA4, se aplica el opt-out,
  se actualizan señales a denegado y se intentan borrar `_ga` y `_ga_*`.
  Clarity recibe `consentv2` denegado si ya cargó y se eliminan `_clck` y
  `_clsk` de primera parte. Se retira la configuración activa del beacon. Se
  recarga para descargar SDK y observadores; no reactivar las categorías
  revocadas al iniciar el documento nuevo. Esto no cancela solicitudes en
  vuelo ni borra cookies de otros dominios desde el sitio. El gestor de la
  etapa 10 debe reaplicar cambios entre pestañas y verificar el
  almacenamiento real por proveedor. No se borra almacenamiento ajeno.

La etapa 10 debe implementar el banner/centro de preferencias, su
persistencia, la retirada de consentimiento y la actualización de privacidad.
Después de completar las verificaciones de abajo, activar solo los switches
aprobados en Workers Builds **de producción**, conservar los de preview fuera
del build, y comprobar la secuencia antes/después de cada elección en un
navegador limpio. Usar DebugView en una prueba administrativa autorizada para
validar recepción y conteo; no confundirla con la prueba simulada de etapa 7.

## Validación sin datos reales

- `npm run ci:check` con Node 24.22.2 incluye pruebas de payloads, rutas,
  aislamiento y contratos del Worker (incluidos reintentos y fallos parciales).
- Para `tests/analytics-browser.js`, compilar en una copia aislada, sin
  `.env` local, con los tres flags de analítica en `true` y los identificadores
  ficticios `G-FIXTURE`, `fixture` y `00000000000000000000000000000000`.
  Habilitar los tres flags públicos de formularios con
  `PUBLIC_TURNSTILE_SITE_KEY=fixture-local-only`, `PUBLIC_FORMS_POLICY_VERSION=1.0`
  y `PUBLIC_FORMS_PRIVACY_URL=/privacidad/`. Tras `npm run build`, servir `dist`
  en `127.0.0.1:4397` y ejecutar, en una sesión nueva de Playwright CLI:

  ```sh
  playwright-cli -s=analytics open --browser=firefox
  playwright-cli -s=analytics run-code --filename=tests/analytics-browser.js
  ```

  El test intercepta todas las solicitudes, sirve los orígenes simulados desde
  el build local y reemplaza GA4, Clarity, beacon, Turnstile y APIs de formulario.
  Comprueba red y almacenamiento antes del consentimiento, activación por
  categoría, revocación, privacidad y conversiones. Las fichas vacías se
  comprueban en el contrato de rutas sin inventar inventario publicable.

## Configuración administrativa

**Realizado:** Cloudflare Web Analytics → sitio `aiplaygrounds.org` creado por
API y leído de vuelta con instalación manual `auto_install: false`. Mantener la
inyección automática desactivada. El beacon desplegado es código condicional;
no se ha verificado recepción real.

**Pendiente de administrador (no verificado):**

1. **GA4** → Administrar → Configuración de la propiedad: zona horaria **Perú,
   Lima (`America/Lima`)**, moneda **PEN**. En Recogida y modificación de datos
   → Conservación de datos: eventos **14 meses**. En Recogida de datos:
   **Google Signals desactivado**, **personalización publicitaria desactivada**
   en todas las regiones y no habilitar recogida de datos proporcionados por
   usuarios. En Vinculaciones con productos → Google Ads: **ninguna**.
2. **GA4** → Flujos de datos → **AI PlayGrounds Website**, ID `16450454140`:
   medición mejorada **desactivada**, incluido seguimiento por historial y
   medición de formularios y búsquedas. En Redactar datos: redacción de correo
   **activada**; añadir a la redacción de parámetros de URL al menos `q`,
   `from`, `email`, `name`, `phone`, `message`, `token`, `session`, `session_id`,
   `submissionId` y `requestId`. Revisar que Google tag no tenga destinos
   adicionales, User-ID, recopilación automática de datos proporcionados por
   usuarios ni etiquetas de publicidad/remarketing.
3. **GA4** → Eventos clave: marcar `generate_lead`, método de recuento **una vez
   por evento** y sin valor monetario predeterminado. No marcar clics ni
   intentos como conversiones.
4. **GA4** → Definiciones personalizadas → Crear dimensión, alcance **Evento**,
   sin modificaciones en el nombre de parámetro:

   | Nombre visible | Parámetro |
   | --- | --- |
   | Sección | `section` |
   | CTA | `cta_id` |
   | Origen de CTA | `cta_origin` |
   | Destino normalizado | `destination` |
   | Formulario | `form_id` |
   | Tipo de consulta | `inquiry_type` |
   | Línea de Academy | `academy_line` |
   | Motivo de error | `reason` |
   | Tipo de filtro | `filter_type` |
   | Evento de calendario | `event_id` |

   Para fichas, usar ruta de página; no duplicarla con dimensiones de slug.
5. **Clarity** → proyecto **AI PG** → Settings → Masking: **Strict**; conservar
   la protección explícita en los formularios. En Settings → Setup configurar
   Consent Mode / requerir consentimiento para cookies y comprobar que el
   proyecto no está vinculado con GA4 ni con destinos publicitarios.

Referencias: [Google Consent Mode Basic](https://developers.google.com/tag-platform/security/concepts/consent-mode),
[Clarity Consent API v2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2)
y [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/).
