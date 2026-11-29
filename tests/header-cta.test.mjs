import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  resolveHeaderCTA,
  communityInvitation,
} from '../src/data/header-cta.ts';

test('CTA contextual resuelve páginas y fichas con o sin barra final', () => {
  for (const [path, label, href] of [
    ['/', 'Participa', '/comunidad/'],
    ['/empresas/', 'Conversemos', '#EM6'],
    ['/formacion', 'Explora', '#F4'],
    ['/ai-labs/', 'Explora', '#B3'],
    ['/investigacion', 'Explora', '#DI2'],
    ['/ai-labs/producto/', 'Explora', '/ai-labs/#B3'],
    ['/investigacion/articulo', 'Explora', '/investigacion/#DI2'],
  ]) {
    assert.equal(resolveHeaderCTA(path)?.label, label, path);
    assert.equal(resolveHeaderCTA(path)?.href, href, path);
  }
  for (const path of ['/equipo/', '/desconocida/', '/ai-labs/a/b/'])
    assert.equal(resolveHeaderCTA(path), undefined, path);
});

test('CTA de Comunidad exige una invitación válida y conserva parámetros', () => {
  const url = 'https://chat.whatsapp.com/Abc123?s=cl&p=a';
  assert.equal(resolveHeaderCTA('/comunidad/'), undefined);
  assert.equal(
    communityInvitation('https://otro.example/invitacion'),
    undefined,
  );
  assert.equal(resolveHeaderCTA('/comunidad', url)?.href, url);
});
