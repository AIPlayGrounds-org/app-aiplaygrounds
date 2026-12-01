# Analítica del website

La etapa 7 incorporó el catálogo de eventos y los adaptadores. La etapa 10
conecta Vanilla CookieConsent con los adaptadores existentes. Los flags siguen
siendo falsos por defecto. Coste adicional de la integración: $0/mes.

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
`spa: false`, sujeto al mismo opt-in que GA4 y Clarity. La ausencia de cookies
no se toma como justificación para activar Web Analytics sin permiso. Los
monitores y métricas operativas del Worker son independientes.

Los adaptadores solo pueden arrancar en un build de producción, con el origen
exacto `https://aiplaygrounds.org`, una ruta pública admitida y consentimiento.
El Design System, las rutas experimentales, localhost y los hosts de preview
están excluidos. La comprobación de Workers Builds también rechaza variables de
los proveedores en previews. Ninguna preferencia guardada en el navegador
habilita por sí sola los scripts.

Clarity se permite únicamente en Inicio y Academy, con URL sin query ni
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

## Preferencias y activación

CookieConsent 3 guarda dos categorías: necesarias (fija) y analítica
(opt-in). La cookie `__Host-aipg_consent` es propia, tiene `Secure`,
`SameSite=Lax`, ruta `/` y caduca tras 180 días. Aumentar
`consentRevision` en `src/scripts/cookie-consent.ts` ante un cambio
sustancial de finalidades o proveedores. La biblioteca solicita una elección
nueva si la revisión cambia o vence la cookie. Las preferencias se pueden
reabrir desde el botón flotante o el footer. El aviso espera al final de la
apertura del hero durante un máximo de tres segundos. El gestor aplica
cualquier decisión guardada al iniciar y activa los adaptadores en cuanto se
concede el permiso. El catálogo tiene una cookie propia limitada a
`/design-system/` y su demo no conecta los adaptadores.

- GA4 Basic carga su etiqueta solo después del permiso. Los cuatro estados
  iniciales son `denied`. Solo `analytics_storage` cambia a `granted`.
- Clarity carga solo con permiso y en las páginas elegibles. Recibe
  `consentv2` con `analytics_Storage: 'granted'` y `ad_Storage: 'denied'`.
- Cloudflare Web Analytics carga un único beacon manual tras el permiso.
  Mantener `auto_install: false` para el host de producción.
- Al retirar el permiso, la librería guarda la decisión. El adaptador detiene
  los eventos propios, aplica la denegación a los SDK activos, elimina las
  cookies de analítica administrables en el dominio y la clave de sesión
  `_cltk` de Clarity, y recarga para descargar
  scripts y observadores. Las demás pestañas sincronizan la elección
  mediante avisos del navegador y al recuperar el foco. Las solicitudes
  que ya estaban en curso y las cookies de otros dominios están fuera del
  alcance de esa limpieza.

El comprobante se conserva únicamente en el navegador. Puede borrarse o
caducar y no permite acreditar el consentimiento desde un registro central.
El responsable debe evaluar si necesita otra evidencia, confirmar su
identificación legal, el canal de contacto, la conservación de los registros
de formularios y las condiciones aplicables a transferencias internacionales.

Los switches y valores de la tabla se configuran exclusivamente en **Workers
Builds → producción**. Las pruebas, previews y el catálogo permanecen
aislados. Confirmar en producción la recepción y el conteo con DebugView de
GA4 y la comprobación de metadatos de consentimiento de Clarity, además de
revisar las solicitudes y redacciones de los SDK reales. Las pruebas
interceptadas solo verifican el contrato del navegador con los adaptadores.

El [inventario compartido](../../src/data/cookie-inventory.ts) alimenta el
modal y la política. Distingue las tecnologías operativas, los SDK opcionales
y el almacenamiento que cada uno puede usar. El plazo de GA4 publicado es
el valor por defecto del proveedor, pendiente de verificar con el flujo real.
Turnstile usa un token de un solo uso válido durante cinco minutos. Las
cookies de desafío dependen de la configuración de seguridad y solo se
incorporan al inventario si se confirma su uso en el sitio. La cookie de
autenticación de Access pertenece al catálogo y a las previews privadas.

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
  Comprueba red y almacenamiento antes del consentimiento, aceptación y
  rechazo mediante la interfaz, persistencia, revocación, privacidad y
  conversiones. Las fichas vacías se
  comprueban en el contrato de rutas sin inventar inventario publicable.

## Configuración administrativa

**Realizado:** Cloudflare Web Analytics → sitio `aiplaygrounds.org` creado por
API y leído de vuelta con instalación manual `auto_install: false`. Mantener la
inyección automática desactivada. El beacon desplegado es código condicional;
no se ha verificado recepción real.

**Confirmado por el administrador** (no consultado independientemente mediante
API):

1. **GA4:** zona horaria Lima, moneda **PEN** y conservación de datos de
   usuarios y eventos de **14 meses**. Google Signals y la personalización
   publicitaria están desactivados y no hay vinculación con Google Ads.
2. **GA4**, flujo **AI PlayGrounds Website**, ID `16450454140`: medición
   mejorada desactivada y ocultación de correos electrónicos activada. La
   ocultación de parámetros de URL está **desactivada por decisión del
   administrador**; la sanitización desde el código es la protección principal.
   La etapa 10 debe comprobar con los SDK reales que no se transmiten URLs ni
   parámetros sensibles antes de activar la recopilación.
3. **GA4:** `generate_lead` está configurado como evento clave. Los clics y
   los intentos no son conversiones confirmadas.
4. **GA4:** las diez dimensiones personalizadas siguientes están creadas con
   alcance **Evento**:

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
5. **Clarity**, proyecto **AI PG**: enmascaramiento **Strict**, cookies
   desactivadas en la configuración administrativa para gestionar su
   consentimiento mediante Consent API v2, detección de bots activada y
   ninguna vinculación con GA4 ni Google Ads. Conservar la protección
   explícita de los formularios.

La configuración administrativa comunicada en la etapa 7 no acredita
recepción de eventos. Consultar el PR de la etapa 10 para conocer el resultado
de las verificaciones y el estado de activación.

Referencias: [Google Consent Mode Basic](https://developers.google.com/tag-platform/security/concepts/consent-mode),
[Clarity Consent API v2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2)
y [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/).
