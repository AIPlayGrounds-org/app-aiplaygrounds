import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { hasAccess, isDesignSystemPath } from '../worker/access.ts';
import worker from '../worker/index.ts';

test('Access valida firma, issuer, audiencia y caducidad', async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const jwk = await exportJWK(publicKey);
  jwk.kid = 'test';
  const keys = createLocalJWKSet({ keys: [jwk] });
  const issuer = 'https://rapid-boat-4149.cloudflareaccess.com';
  const sign = (iss, aud, exp) =>
    new SignJWT({})
      .setProtectedHeader({ alg: 'RS256', kid: 'test' })
      .setIssuer(iss)
      .setAudience(aud)
      .setExpirationTime(exp)
      .sign(privateKey);
  const valid = await sign(issuer, 'catalog', '1h');
  assert.equal(await hasAccess(valid, 'catalog', keys), true);
  assert.equal(await hasAccess(valid, undefined, keys), false);
  assert.equal(await hasAccess(valid, 'other', keys), false);
  assert.equal(
    await hasAccess(
      await sign('https://other.test', 'catalog', '1h'),
      'catalog',
      keys,
    ),
    false,
  );
  assert.equal(
    await hasAccess(await sign(issuer, 'catalog', 1), 'catalog', keys),
    false,
  );
  const other = await generateKeyPair('RS256');
  const forged = await new SignJWT({})
    .setProtectedHeader({ alg: 'RS256', kid: 'test' })
    .setIssuer(issuer)
    .setAudience('catalog')
    .setExpirationTime('1h')
    .sign(other.privateKey);
  assert.equal(await hasAccess(forged, 'catalog', keys), false);
});

test('rutas protegidas deniegan antes de consultar assets', async () => {
  let called = false;
  const env = {
    ASSETS: {
      fetch: async () => {
        called = true;
        return new Response('asset');
      },
    },
  };
  for (const path of [
    '/design-system',
    '/design-system/',
    '/design-system/index.html',
    '/design-system/_astro/gallery.js',
    '/%64esign-system/x',
    '//design-system/',
    '/other%2F..%2Fdesign-system/index.html',
    '/design-system.html',
  ]) {
    assert.equal(isDesignSystemPath(path), true);
    assert.equal(
      (await worker.fetch(new Request(`https://example.test${path}`), env))
        .status,
      403,
    );
  }
  assert.equal(called, false);
});
