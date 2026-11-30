# Monitorización y respuesta a incidentes

El deployment de Workers Builds del commit `56150a1` activó la configuración
versionada de Logs e Issues el 30 de noviembre de 2026. UptimeRobot comprueba
disponibilidad externa; GitHub Actions hace CI y Workers Builds hace CD. Ninguno
sustituye la verificación de las integraciones.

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

Issues agrupa 5xx, excepciones y errores registrados; es beta gratuita según la
[documentación](https://developers.cloudflare.com/workers/observability/issues/).
Existe la política de correo `AIPG — Incidencias Worker`, asociada a la
automatización `AIPG — primera incidencia de producción`, limitada al servicio
`aiplaygrounds-website` y con umbral de una ocurrencia por incidencia. No es una
ventana móvil de cinco minutos y no vuelve a avisar de cada ocurrencia posterior.
La automatización está **deshabilitada**: los tres 503 esperados de los
endpoints de preview se agruparon en una incidencia del mismo servicio y
dispararon la automatización. El historial indica que Cloudflare aceptó la
notificación; no confirma la entrega al buzón. La prueba directa de la política
devolvió HTTP 500. No reactivar sin una separación de previews verificada.
No provocar fallos reales.

### Monitores personalizados de Cloudflare

El 30 de noviembre de 2026 se consultaron las políticas efectivas: las tres
están habilitadas y envían a `aiplaygrounds.tech@proton.me` y
`contact.aiplaygrounds@gmail.com`. El intervalo de repetición configurado es
una hora. El administrador las configuró en **Alerts → Monitors**.

| Monitor | Umbral y ventana | Frecuencia de ejecución |
| --- | --- | --- |
| AIPG - HTTP 5xx | ≥ 1, ventana de 1 minuto | cada 5 minutos según la API |
| AIPG - Form Integration Errors | ≥ 1, ventana de 1 minuto | cada minuto |
| AIPG - Worker Exceptions | ≥ 1, ventana de 1 minuto | cada minuto |

El administrador indicó una ejecución cada minuto, pero la API devolvió
`execution_interval: 5m` en dos lecturas tras el cambio; la descripción textual
de la política también conserva el umbral anterior. Confirmar y corregir la
frecuencia en el dashboard como mantenimiento operativo. Mientras tanto, al
evaluar un minuto cada cinco puede dejar intervalos sin observar. Además usa
un dataset de tráfico adaptativamente muestreado y cuenta respuestas del host
público, no exclusivamente excepciones del Worker. Revisar la ventana si se
requiere el umbral original. El hostname excluye las previews en otros dominios;
los dos monitores de logs filtran `environment=production`. Estos filtros se
han leído de la configuración, pero su comportamiento frente a eventos reales
de producción y preview aún no se ha probado.

Consultas SQL guardadas, sin las cotas temporales que proporciona el monitor:

```sql
SELECT COUNT(*) AS value
FROM events.httpRequests
WHERE accountTag = '37c42b071ae4500354f183c1c5cefe7c'
  AND clientRequestHttpHost = 'aiplaygrounds.org'
  AND edgeResponseStatus >= 500
```

```sql
SELECT COUNT(*) AS value
FROM logs.workersLogs
WHERE accountTag = '37c42b071ae4500354f183c1c5cefe7c'
  AND scriptName = 'aiplaygrounds-website'
  AND attributes['event'] = 'form_integration_error'
  AND attributes['environment'] = 'production'
```

```sql
SELECT COUNT(*) AS value
FROM logs.workersLogs
WHERE accountTag = '37c42b071ae4500354f183c1c5cefe7c'
  AND scriptName = 'aiplaygrounds-website'
  AND attributes['event'] = 'worker_unexpected_error'
  AND attributes['environment'] = 'production'
```

La tercera consulta detecta el evento estructurado del manejador, no garantiza
detectar todos los tipos de excepción o fallo de plataforma. Las consultas
anteriores al ajuste, con una ventana explícita de cinco minutos añadida para
la comprobación manual, se ejecutaron sin error y devolvieron cero. Esto no
demuestra coincidencias positivas ni que las evaluaciones programadas hayan
disparado alertas.
La prueba nativa de notificación de la política HTTP 5xx devolvió HTTP 500 de
Cloudflare; la recepción por cualquiera de los dos destinatarios no está
confirmada. El historial consultado no muestra envíos de estos tres monitores.
No provocar errores reales para verificar detección o entrega. Consultar
manualmente Issues y Logs mientras permanezca pendiente la validación.
La consulta de Workers Logs no encontró eventos personalizados durante la
comprobación; la escritura de un error técnico real aún no está verificada.
UptimeRobot ofrece **Test notification** desde un monitor; el MCP disponible
no expone esa acción. El administrador confirmó la recepción de las pruebas UP
y DOWN. Para repetirla, abrir el monitor, elegir Test notification y el correo
configurado, y confirmar la llegada de ambas pruebas.

## Cuotas y métricas

UptimeRobot Free permite 50 monitores en esta cuenta. Hasta el 30 de noviembre
de 2026 Workers Free incluye 200.000 eventos diarios y tres días de retención.
[Desde el 1 de diciembre](https://developers.cloudflare.com/observability/pricing/)
Cloudflare indica 0,5 GB diarios compartidos y siete días de retención en Free;
al agotarse deja de ingerir hasta las 00:00 UTC. No hay ingesta adicional en
Free. Consultar siempre el plan efectivo y el consumo, pues los límites cambian.

El catálogo SQL de esta cuenta expone `events.workersInvocations` con
solicitudes, estado y 5xx, duración, CPU y memoria. Una consulta agregada real
de la última hora devolvió datos de solicitudes, CPU, duración y memoria y cero
5xx. El catálogo es adaptativo, por lo que los conteos son estimaciones. Revisar
Metrics y contrastar volumen y tendencias con límites en Workers y Billable
Usage; la consulta de facturación por MCP fue denegada por falta de permiso
`billing:read`, por lo que el consumo facturable y de observabilidad no se
comprobó. Sin invocaciones persistidas no usar Logs como contador completo.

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
   Las suscripciones oficiales de eventos de Builds requieren Queue y un
   consumidor para enviar notificaciones; no se han instalado. Revisar
   manualmente Builds y los checks de preview en el PR.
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
