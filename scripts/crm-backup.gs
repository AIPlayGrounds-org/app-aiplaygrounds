// Proyecto independiente: definir CRM_SOURCE_ID y CRM_BACKUP_FOLDER_ID como
// propiedades del script. No instalar este código en el CRM original.
const CRM_BACKUP_MARKER = 'AIPlayGrounds CRM backup v1';
const CRM_BACKUP_PREFIX = 'CRM-auto-';

function backupCrm() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const sourceId = props.getProperty('CRM_SOURCE_ID');
    const folderId = props.getProperty('CRM_BACKUP_FOLDER_ID');
    if (!sourceId || !folderId)
      throw new Error('Faltan propiedades del backup.');
    const sourceFile = DriveApp.getFileById(sourceId);
    const folder = DriveApp.getFolderById(folderId);
    const stamp = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd-HHmmss');
    const copy = sourceFile.makeCopy(
      CRM_BACKUP_PREFIX + stamp + '-' + Utilities.getUuid(),
      folder,
    );
    // No marcar como elegible para retención hasta comprobar la copia.
    const source = SpreadsheetApp.openById(sourceId);
    const restored = SpreadsheetApp.openById(copy.getId());
    verifyCrmCopy_(source, restored);
    copy.setDescription(CRM_BACKUP_MARKER);
    const owned = [];
    const files = folder.getFiles();
    while (files.hasNext()) {
      const file = files.next();
      if (
        file.getName().startsWith(CRM_BACKUP_PREFIX) &&
        file.getDescription() === CRM_BACKUP_MARKER &&
        file.getMimeType() === MimeType.GOOGLE_SHEETS
      ) {
        owned.push(file);
      }
    }
    owned.sort(
      (a, b) =>
        b.getDateCreated().getTime() - a.getDateCreated().getTime() ||
        b.getId().localeCompare(a.getId()),
    );
    if (!owned.some((file) => file.getId() === copy.getId())) {
      throw new Error('No se pudo confirmar la copia; no se aplica retención.');
    }
    owned.slice(4).forEach((file) => file.setTrashed(true));
    console.log('Copia CRM verificada; retención aplicada.');
  } catch (error) {
    console.error('Falló la copia CRM; revisar permisos, cuota y ejecución.');
    throw new Error('Falló la copia CRM. Revisar la ejecución.');
  } finally {
    lock.releaseLock();
  }
}

function verifyCrmCopy_(source, copy) {
  const originalSheets = source.getSheets();
  const copiedSheets = copy.getSheets();
  if (originalSheets.length !== copiedSheets.length)
    throw new Error('Pestañas distintas.');
  originalSheets.forEach((sheet, index) => {
    const target = copiedSheets[index];
    if (
      sheet.getName() !== target.getName() ||
      sheet.getMaxRows() !== target.getMaxRows() ||
      sheet.getMaxColumns() !== target.getMaxColumns() ||
      sheet.getFrozenRows() !== target.getFrozenRows() ||
      sheet.getFrozenColumns() !== target.getFrozenColumns() ||
      sheet.getLastRow() !== target.getLastRow() ||
      sheet.getLastColumn() !== target.getLastColumn()
    ) {
      throw new Error('Estructura de pestañas distinta.');
    }
    const rows = Math.max(sheet.getLastRow(), 1);
    const cols = Math.max(sheet.getLastColumn(), 1);
    const a = sheet.getRange(1, 1, rows, cols);
    const b = target.getRange(1, 1, rows, cols);
    const af = a.getFormulas();
    const bf = b.getFormulas();
    const av = a.getValues();
    const bv = b.getValues();
    if (JSON.stringify(af) !== JSON.stringify(bf))
      throw new Error('Fórmulas distintas.');
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        // Los resultados de fórmulas volátiles pueden cambiar entre lecturas.
        if (
          !af[row][col] &&
          JSON.stringify(av[row][col]) !== JSON.stringify(bv[row][col])
        ) {
          throw new Error('Datos distintos.');
        }
      }
    }
  });
}

// Ensayo manual aislado: nunca cambia el ID ni las integraciones de producción.
function testCrmRestore() {
  const folderId = PropertiesService.getScriptProperties().getProperty(
    'CRM_BACKUP_FOLDER_ID',
  );
  if (!folderId) throw new Error('Falta carpeta de backups.');
  const folder = DriveApp.getFolderById(folderId);
  const candidates = [];
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (
      file.getName().startsWith(CRM_BACKUP_PREFIX) &&
      file.getDescription() === CRM_BACKUP_MARKER &&
      file.getMimeType() === MimeType.GOOGLE_SHEETS
    )
      candidates.push(file);
  }
  candidates.sort(
    (a, b) => b.getDateCreated().getTime() - a.getDateCreated().getTime(),
  );
  if (!candidates.length)
    throw new Error('No hay copia verificada para restaurar.');
  const restored = candidates[0].makeCopy(
    'CRM-restauracion-aislada-' + Utilities.getUuid(),
    folder,
  );
  verifyCrmCopy_(
    SpreadsheetApp.openById(candidates[0].getId()),
    SpreadsheetApp.openById(restored.getId()),
  );
  console.log('Restauración aislada verificada.');
}
