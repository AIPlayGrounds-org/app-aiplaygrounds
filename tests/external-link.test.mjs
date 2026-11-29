import test from 'node:test';
import assert from 'node:assert/strict';
import { isExternalWebLink } from '../src/utils/external-link.mjs';

test('solo los destinos web fuera del origen abren otra pestaña', () => {
  const page = new URL('https://example.org/comunidad/');
  for (const href of [
    '/equipo/',
    '#contacto',
    'https://example.org/ai-labs/',
    'mailto:hola@example.org',
    'tel:+51123456',
    undefined,
  ]) {
    assert.equal(isExternalWebLink(href, page), false, String(href));
  }
  for (const href of [
    'https://chat.whatsapp.com/invitacion?s=cl',
    'https://luma.com/event',
    '//otro.example.org/recurso',
    'http://example.org/',
  ]) {
    assert.equal(isExternalWebLink(href, page), true, href);
  }
});
