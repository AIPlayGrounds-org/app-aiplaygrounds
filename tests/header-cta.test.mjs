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
    ['/formacion', 'Regístrate', '#F7'],
    ['/comunidad/', 'Únete', '#C6'],
    ['/comunidad', 'Únete', '#C6'],
    ['/equipo/', 'Conecta', '#E4'],
    ['/equipo', 'Conecta', '#E4'],
    ['/ai-labs/', 'Explora', '#B3'],
    ['/investigacion', 'Explora', '#DI2'],
    ['/ai-labs/producto/', 'Explora', '/ai-labs/#B3'],
    ['/investigacion/articulo', 'Explora', '/investigacion/#DI2'],
  ]) {
    assert.equal(resolveHeaderCTA(path)?.label, label, path);
    assert.equal(resolveHeaderCTA(path)?.href, href, path);
  }
  for (const path of ['/desconocida/', '/ai-labs/a/b/'])
    assert.equal(resolveHeaderCTA(path), undefined, path);
});

test('la validación de invitaciones conserva parámetros sin afectar al CTA', () => {
  const url = 'https://chat.whatsapp.com/Abc123?s=cl&p=a';
  assert.equal(
    communityInvitation('https://otro.example/invitacion'),
    undefined,
  );
  assert.equal(communityInvitation(url), url);
  assert.equal(resolveHeaderCTA('/comunidad')?.href, '#C6');
});
