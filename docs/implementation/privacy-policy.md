# Política de privacidad: control interno

Estado: **versión 1.0 publicada**, según el texto proporcionado.
La copia histórica está en `docs/implementation/privacy-versions/1.0.md`.
La fecha de vigencia y la revisión legal siguen pendientes de confirmación.
El administrador autorizó el lanzamiento técnico y la activación de los
formularios el 30 de noviembre de 2026, aun estando pendiente la identificación
completa y el domicilio del responsable. Deben incorporarse posteriormente a la
política. Esta decisión no acredita cumplimiento legal ni resuelve los demás
pendientes enumerados abajo. El estado de despliegue se documenta en
[deployment](../deployment/README.md).

El administrador gestiona los asuntos legales independientemente del roadmap
técnico; no condicionan el release. Esta decisión no acredita cumplimiento legal.

## Pendientes legales y operativos

- Confirmar razón social, RUC y domicilio del responsable, y su relación con AI PlayGrounds.
- Confirmar un canal atendido para derechos y revocaciones, el procedimiento y los plazos aplicables.
- Definir plazos y criterios de conservación, eliminación y gestión de copias.
- Determinar los bancos de datos, su identificación y la necesidad y estado de registro.
- Verificar destinatarios, roles, contratos, países de tratamiento y transferencias internacionales de cada proveedor; documentar las bases y salvaguardas aplicables.
- Validar las bases legales, la información previa y los textos de cada formulario con asesoría legal peruana; verificar que la baja y la revocación funcionen de extremo a extremo.
- Auditar cookies, encabezados y servicios efectivos en producción, incluidas configuraciones externas al repositorio y Turnstile; actualizar el texto según los resultados.
- Confirmar la fecha de vigencia y verificar que el aviso y la evidencia coincidan en cada entorno antes de habilitar los formularios.

## Inventario observado en el repositorio

- `worker/forms.ts`: Workers, verificación de Turnstile, límites, evidencia de consentimiento y escritura en Sheets; `worker/resend.ts`: contactos, segmentos, temas, supresiones y correo. La evidencia por fila incluye fecha, finalidad, mecanismo, decisión, versión y ruta. No acredita por sí sola la aprobación ni el contenido de la versión.
- `src/scripts/analytics.ts` emite eventos `site:analytics` en memoria; no se encontró un adaptador de analítica externo en el código revisado. Esto no certifica la configuración de infraestructura ni que no existan cookies de proveedores.
- Fuentes alojadas localmente. Eventos enlazan a Luma; revisar cualquier recurso remoto y tratamiento al seguir enlaces. `scripts/sync-luma-events.mjs` es una sincronización de contenido de desarrollo, no un formulario de este sitio.
- La configuración y los resultados de verificación de los tres formularios están documentados en `docs/implementation/website-forms.md`. El administrador confirma que los formularios ya fueron validados y que no se requieren nuevas pruebas para el release.

## Archivo de versiones

La versión 1.0 proporcionada está archivada en `privacy-versions/1.0.md`.
Registrar la fecha de vigencia y constancia de aprobación cuando se confirmen.
No modificar una versión archivada: cualquier cambio requiere otra versión y
una copia independiente.
Mantener también los textos de consentimiento de cada formulario asociados a
la versión; las filas guardan `version` y `politica` en `Consentimiento`.

## Fuentes oficiales consultadas

- [Ley N.º 29733, versión vigente publicada por la SMV](https://www.smv.gob.pe/Uploads/Ley_29733_vigente_2025.pdf), en particular artículos 13–15 y 18–24.
- [Decreto Supremo N.º 016-2024-JUS y reglamento, ANPD](https://www.gob.pe/institucion/anpd/normas-legales/6554453-16-2024-jus), en particular artículos 1–7 y 26.
- [Entrada en vigencia del reglamento, ANPD](https://www.gob.pe/institucion/anpd/campa%C3%B1as/128319-nuevo-reglamento-de-proteccion-de-datos-personales).

La revisión de estas fuentes no sustituye asesoría legal ni acredita cumplimiento.
