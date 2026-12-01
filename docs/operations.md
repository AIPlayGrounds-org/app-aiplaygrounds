# Operaciones y recuperación

El respaldo del CRM está configurado y probado manualmente. Comprueba los
resultados de las ejecuciones programadas en Apps Script y GitHub Actions.
El CRM y los respaldos pertenecen a una cuenta personal; documentar su
recuperación fuera de este repositorio.

## Servicios

| Servicio | Función y recuperación |
| --- | --- |
| GitHub | Código, PR, CI y Dependabot; `main` alimenta Workers Builds. |
| Cloudflare | DNS, Worker, Builds, Access y Turnstile; ver [deployment](deployment/README.md), [Access](deployment/access.md) y [variables](deployment/variables.md). |
| Google Sheets | CRM y formularios; la cuenta de servicio del Worker accede al documento. Ver [formularios](implementation/website-forms.md). |
| Resend | Sincronización de contactos y confirmaciones de formularios. |
| UptimeRobot | Disponibilidad externa; ver [monitorización](deployment/monitoring.md). |
| Google Analytics y Microsoft Clarity | Medición preparada, sujeta a consentimiento y activación autorizada; ver [analítica](implementation/website-analytics.md). |

## Respaldos

El destino es `AI PlayGrounds — Backups`, en la unidad de la cuenta propietaria
del CRM, con `01. Repository`, `02. CRM` y `03. Infrastructure`. La carpeta raíz
se verificó con acceso general restringido y solo su propietario; mantener el
acceso a CRM limitado por los datos personales.

- Repositorio: el workflow comprueba el primer día de cada mes y admite
  ejecución manual y por release oficial. El programa
  compara ramas y etiquetas, comprueba el bundle y su descarga, y conserva tres
  archivos verificados de su propiedad. Se probó localmente una copia en
  `01. Repository/Repository — automatización`, su descarga y restauración,
  y una segunda ejecución sin cambios. La copia manual anterior se conserva
  aparte y no entra en la retención automática. Revisar el resultado de Actions
  y ensayar la restauración periódicamente. Git Bundle no incluye issues, PR,
  logs, secretos ni objetos Git LFS.
- CRM: un Apps Script independiente crea una copia nativa semanal los lunes
  entre medianoche y 1:00 en Lima y conserva las últimas cuatro copias marcadas
  por esa automatización; las copias manuales y de restauración quedan aparte.
  La cuenta propietaria ejecuta el activador y recibe el resumen diario nativo
  de fallos. Se verificaron datos no calculados, fórmulas, pestañas y una
  restauración aislada. La primera ejecución programada aún debe comprobarse.
  Una copia de Sheets no restaura integraciones, permisos ni activadores.
- DNS: existe una exportación manual fechada el 1 de diciembre en
  `03. Infrastructure`; actualizarla tras cambios relevantes. El formato de zona DNS no
  conserva necesariamente toda la configuración específica de Cloudflare ni
  los registros administrados por Workers.

### Migración futura a una cuenta institucional

Antes de cambiar de cuenta, comprobar su recuperación, espacio y permisos.
Copiar los respaldos a una carpeta privada de la nueva cuenta y verificar
propiedad, restricciones e integridad mediante restauraciones aisladas. Crear
nuevas credenciales y activadores bajo la nueva identidad, cambiar el destino
de las automatizaciones y comprobar una ejecución completa. Solo después
retirar los activadores y credenciales antiguos; conservar las copias anteriores
hasta confirmar la política de retención. No cambiar el ID del CRM productivo
ni sus integraciones como parte de esta migración sin un plan autorizado.

### Autorización de Drive

El cliente OAuth de escritorio utiliza `drive.file` y guarda en GitHub Actions
Secrets las credenciales y la carpeta administrada por la aplicación. Si la
autorización se revoca, el workflow fallará sin borrar copias: un administrador
debe autorizar de nuevo el cliente con el mismo alcance, actualizar el secreto
de GitHub, y comprobar ejecución y restauración. No guardar tokens en este
documento. Una carpeta creada manualmente no es necesariamente visible para
`drive.file`; la carpeta de automatización fue creada por el cliente y movida
posteriormente al destino privado.

Para un backup manual del repositorio, ejecutar `Repository backup` con
`workflow_dispatch` en GitHub Actions y comprobar el resultado. Para el CRM,
ejecutar `backupCrm` desde el editor del proyecto independiente de Apps Script.

### Recuperación del repositorio

Cuando exista un bundle comprobado, trabajar en un directorio aislado:

```bash
git clone --mirror /ruta/al/respaldo.bundle repositorio.git
git -C repositorio.git bundle verify /ruta/al/respaldo.bundle
git -C repositorio.git fsck --full
git -C repositorio.git show-ref
```

Comparar ramas, etiquetas e historial con el inventario del respaldo; no
sobrescribir el remoto existente. Recuperar recursos externos y secretos desde
sus proveedores mediante los procedimientos autorizados.

### Recuperación del CRM

Para un ensayo, ejecutar `testCrmRestore` en el proyecto independiente de
Apps Script; crea una copia adicional aislada y compara datos y fórmulas.
Para recuperación real, crear una copia adicional aislada y
comparar pestañas, estructura, datos y fórmulas sin publicar información
personal. Revisar Apps Script, activadores, permisos y conexiones externas antes
de abrir o ejecutar procesos: una copia no debe enviar mensajes ni modificar
producción. La sustitución del CRM o el cambio del ID del Worker requiere un
plan y autorización explícita; no sobrescribir el original para probar.

### Worker y DNS

Para rollback durante un incidente, seguir [recuperación del deployment](deployment/README.md#recuperación);
no realizar un rollback real como prueba. El rollback no restaura DNS ni datos
de servicios externos.

Para actualizar DNS, un administrador exporta la zona desde Cloudflare
Dashboard → DNS → Records → Export, verifica el archivo y lo guarda fechado en
`03. Infrastructure`. Revisar por separado
proxy, reglas y ajustes específicos de Cloudflare. No incluir credenciales.

## Mantenimiento

Mensualmente:

- Comprobar existencia, fecha y resultado de los respaldos y ensayar
  periódicamente una restauración aislada; mientras estén pendientes, escalarlo.
- Revisar fallos de Actions, Builds, Apps Script y alertas de disponibilidad.
- Revisar los PR de Dependabot mediante revisión y CI, sin merge automático.
- Revisar cuotas de Drive, Apps Script, Cloudflare, Sheets y Resend.
- Revisar formularios con mocks y observabilidad; las pruebas reales requieren
  autorización expresa, datos propios y el procedimiento seguro de
  [formularios](implementation/website-forms.md), sin envíos sintéticos periódicos.
- Registrar cambios relevantes de infraestructura y actualizar el backup DNS.

Anualmente, comprobar la renovación del dominio y el medio de pago existente.
Revisar responsables, segundo factor y recuperación de cuentas de GitHub,
Cloudflare, Google, Resend, UptimeRobot y analítica; no guardar contraseñas,
tokens ni códigos de recuperación en el repositorio. El estado de MFA y
recuperación no se ha verificado para todos los servicios. La cuenta Google
utilizada muestra verificación en dos pasos y opciones de recuperación; GitHub
confirmó acceso administrativo, pero la API no reveló su estado MFA.
