import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';

test('el build de preview falla cerrado ante flags o credenciales inseguras', () => {
  const env = {
    PATH: process.env.PATH,
    WORKERS_CI: '1',
    WORKERS_CI_BRANCH: 'feat/test',
    PUBLIC_FORMS_EMPRESAS_ENABLED: 'false',
    PUBLIC_FORMS_ACADEMY_ENABLED: 'false',
    PUBLIC_FORMS_EVENTS_ENABLED: 'false',
  };
  const run = (extra) =>
    spawnSync(process.execPath, ['scripts/check-preview-isolation.mjs'], {
      env: { ...env, ...extra },
    }).status;
  assert.equal(run({}), 0);
  assert.notEqual(run({ PUBLIC_FORMS_EVENTS_ENABLED: 'true' }), 0);
  assert.notEqual(run({ RESEND_EMAIL_API_KEY: 'test' }), 0);
  assert.notEqual(run({ PUBLIC_TURNSTILE_SITE_KEY: 'test' }), 0);
  for (const key of [
    'PUBLIC_GA4_MEASUREMENT_ID',
    'PUBLIC_CLARITY_ENABLED',
    'PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN',
  ])
    assert.notEqual(run({ [key]: 'fixture' }), 0);
});
