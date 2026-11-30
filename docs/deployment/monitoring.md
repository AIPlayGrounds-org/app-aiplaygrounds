# Monitorización y respuesta a incidentes

Estado de implantación: la configuración versionada de Logs e Issues requiere
pasar por PR y deployment de Workers Builds. No presupone que ya esté activa.
UptimeRobot comprueba disponibilidad externa; GitHub Actions hace CI y Workers
Builds hace CD. Ninguno sustituye la verificación de las integraciones.

## Accesos y monitores

- [UptimeRobot](https://dashboard.uptimerobot.com/) → Monitors.
- [Cloudflare Workers](https://dash.cloudflare.com/?to=/:account/workers-and-pages)
  → `aiplaygrounds-website` → Observability, Metrics, Issues y Builds.
- [GitHub Actions](https://github.com/AIPlayGrounds-org/website/actions) y
  [pull requests](https://github.com/AIPlayGrounds-org/website/pulls).
- Cloudflare → Billing → Billable Usage para consumo y límites.

Inventario de producción, intervalo 300 segundos, HTTP GET, sin seguir
redirecciones y con éxito 2xx; correo de caída y recuperación:
`aiplaygrounds.tech@proton.me`. Inicio reutiliza el monitor existente.

| Monitor `AIPG —` | Ruta |
| --- | --- |
| Inicio | `/` |
| Empresas | `/empresas/` |
| AI Academy | `/formacion/` |
| AI Labs | `/ai-labs/` |
| Investigación | `/investigacion/` |
| Equipo | `/equipo/` |
| Comunidad | `/comunidad/` |
| Política de privacidad | `/privacidad/` |
| Formulario Empresas | `/api/contact/availability` |
| Formulario Academy | `/api/academy-waitlist/availability` |
| Formulario Comunidad | `/api/events-subscription/availability` |
| Sitemap | `/sitemap-index.xml` |
| Robots | `/robots.txt` |

No existe una URL canónica independiente «Sobre nosotros» en el proyecto ni
en el sitemap: no se crea un decimocuarto monitor duplicado. Los endpoints de
disponibilidad comprueban configuración, no comunicación real con Sheets,
Turnstile ni Resend. No hacer envíos sintéticos a producción.

## Logs, Issues y alertas

Wrangler declara Logs con muestreo 100 %, sin trazas ni exportación y con Issues
activado. Se desactivan los registros automáticos de invocación y se redactan
las query strings para reducir exposición accidental. Las excepciones inesperadas
se vuelven a lanzar con mensaje genérico; los eventos no incluyen payload,
identificadores de solicitud, credenciales ni mensajes del proveedor. No se
puede garantizar que otros metadatos automáticos no contengan datos personales:
revisar acceso y contenido del dashboard antes de compartir registros.
Previews tienen `DEPLOYMENT_ENV=preview`; producción declara `production`.

Eventos `console.error`: `form_integration_error` con `form`, `provider`,
`operation`, `error_code`, `environment` y `level`. Operaciones:
`form_config`, `siteverify`, `rate_limit`, `store_submission`, `sync_contact`,
`send_confirmation`, `update_status`. `worker_unexpected_error` identifica una
excepción inesperada sin copiar el error original. Un fallo de sincronización,
correo o actualización puede acompañar una respuesta HTTP 200: revisar eventos,
no solo 5xx. Rechazos normales, consentimiento y límites alcanzados no producen
estos eventos.

Issues agrupa 5xx, excepciones y errores registrados, pero la agrupación y
recepción en esta instalación aún deben comprobarse con tráfico real, sin
provocar incidentes. Es beta gratuita según la
[documentación](https://developers.cloudflare.com/workers/observability/issues/).
No hay alertas Cloudflare de los tres umbrales solicitados configuradas ni
verificadas: hay que validar el dataset, los filtros de producción y el formato
de monitor antes de habilitarlas. Revisar manualmente Issues y Logs; UptimeRobot
solo alerta de indisponibilidad HTTP. No confundir una política genérica de
Issues con un umbral de cinco minutos ni activar alertas que incluyan previews.
La recepción de correo UptimeRobot tampoco se ha probado mediante una caída.

## Cuotas y métricas

UptimeRobot Free permite 50 monitores en esta cuenta. Hasta el 30 de noviembre
de 2026 Workers Free incluye 200.000 eventos diarios y tres días de retención.
[Desde el 1 de diciembre](https://developers.cloudflare.com/observability/pricing/)
Cloudflare indica 0,5 GB diarios compartidos y siete días de retención en Free;
al agotarse deja de ingerir hasta las 00:00 UTC. No hay ingesta adicional en
Free. Consultar siempre el plan efectivo y el consumo, pues los límites cambian.

En Metrics revisar solicitudes, errores y 5xx, latencia y CPU; contrastar
volumen y tendencias con límites en Workers y Billable Usage. Las métricas y
consumo concretos disponibles en esta cuenta todavía requieren verificación
en dashboard. Sin invocaciones persistidas no usar Logs como contador completo
de solicitudes o 5xx.

## Diagnóstico

1. **Página caída:** comparar UptimeRobot con respuesta HTTP directa sin seguir
   redirecciones; revisar estado de Cloudflare y último deployment.
2. **Formulario no disponible:** consultar su endpoint y flags/configuración
   de producción sin revelar secretos; revisar `form_config` en Logs.
3. **Google Sheets:** filtrar `provider=google_sheets`, distinguir
   `store_submission` de `update_status`; revisar permisos y estado de Sheets.
   Un almacenamiento no confirmado puede haber ocurrido; verificar antes de
   reintentar para no duplicar.
4. **Resend:** filtrar `provider=resend` por operación y código; revisar cuotas,
   configuración y estado del proveedor. No reenviar automáticamente.
5. **Turnstile:** filtrar `siteverify`, revisar estado del proveedor y configuración;
   rechazos esperados de visitantes no son incidentes técnicos.
6. **Excepción:** consultar Issues y Logs por Worker, entorno y hora; contrastar
   deployment y métricas. El mensaje genérico evita filtrar datos del proveedor.
7. **CI:** abrir el PR y Actions → Checks → job `quality`, revisar el paso
   fallido y corregir mediante un commit; Actions no despliega.
8. **Deployment:** abrir Worker → Builds, revisar commit, build y deployment;
   comparar con historial de deployments y seguir [recuperación](README.md).
   No se ha verificado una notificación nativa directa de fallos de Builds.
9. **Consumo:** revisar solicitudes, CPU y Billable Usage; investigar cambios
   de tráfico, errores y muestreo. No subir de plan automáticamente.

El administrador mantiene destinatarios, revisa Issues y Builds y vigila cuotas.
GitHub: en https://github.com/settings/notifications activar Actions y elegir
notificación por ejecuciones fallidas; verificar también que se está siguiendo
el repositorio. Son preferencias personales: solo cubren las cuentas suscritas
y sus preferencias, no aseguran cobertura del equipo ni fallos de Workers Builds.
Al añadir una ruta pública, verificar sitemap y respuesta 2xx directa, comprobar
que no existe monitor, crear uno HTTP de cinco minutos con el contacto activo y
actualizar esta tabla. No monitorizar previews ni el catálogo privado.
