import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

test('CRM: conservar cuatro copias propias y no tocar archivos ajenos', () => {
  const trashed = [];
  const files = Array.from({ length: 5 }, (_, i) => ({
    getName: () => `CRM-auto-test-${i}`,
    getDescription: () => 'AIPlayGrounds CRM backup v1',
    getMimeType: () => 'sheet',
    getDateCreated: () => new Date(2026, 0, i + 1),
    getId: () => `old-${i}`,
    setTrashed: () => trashed.push(`old-${i}`),
  }));
  files.push({
    getName: () => 'CRM-auto-other',
    getDescription: () => 'other',
    getMimeType: () => 'sheet',
    getDateCreated: () => new Date(2020, 0, 1),
    getId: () => 'foreign',
    setTrashed: () => trashed.push('foreign'),
  });
  const copy = {
    getId: () => 'new',
    getName: () => 'CRM-auto-new',
    getDescription: () => 'AIPlayGrounds CRM backup v1',
    getMimeType: () => 'sheet',
    getDateCreated: () => new Date(2027, 0, 1),
    setDescription: () => {},
    setTrashed: () => trashed.push('new'),
  };
  const sheet = {
    getName: () => 'Test',
    getMaxRows: () => 1,
    getMaxColumns: () => 1,
    getFrozenRows: () => 0,
    getFrozenColumns: () => 0,
    getLastRow: () => 1,
    getLastColumn: () => 1,
    getRange: () => ({
      getValues: () => [['test']],
      getFormulas: () => [['']],
    }),
  };
  const ctx = {
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (key) => key }),
    },
    DriveApp: {
      getFileById: () => ({ makeCopy: () => copy }),
      getFolderById: () => ({
        getFiles: () => {
          const all = [...files, copy];
          return { hasNext: () => all.length > 0, next: () => all.shift() };
        },
      }),
    },
    SpreadsheetApp: { openById: () => ({ getSheets: () => [sheet] }) },
    Utilities: { formatDate: () => 'test', getUuid: () => 'test' },
    MimeType: { GOOGLE_SHEETS: 'sheet' },
    console: { log() {}, error() {} },
  };
  vm.runInNewContext(
    `${readFileSync('scripts/crm-backup.gs', 'utf8')}\nbackupCrm();`,
    ctx,
  );
  assert.deepEqual(trashed.sort(), ['old-0', 'old-1']);
});
