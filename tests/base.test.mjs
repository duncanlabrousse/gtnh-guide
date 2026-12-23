import test from 'node:test';
import assert from 'node:assert/strict';
import { prefixerLiens } from '../scripts/base.mjs';

test('le préfixe de GitHub Pages est ajouté une seule fois, aux liens internes seulement', () => {
  const p = (h) => prefixerLiens(`<a href="${h}">`, '/gtnh-guide').slice(9, -2);
  assert.equal(p('/ae2/stockage/#a'), '/gtnh-guide/ae2/stockage/#a');
  assert.equal(p('/'), '/gtnh-guide/');
  assert.equal(p('/gtnh-guide/ae2/'), '/gtnh-guide/ae2/');
  assert.equal(p('/gtnh-guide'), '/gtnh-guide');
  for (const h of ['https://x.fr/', '//x.fr/', '#a']) assert.equal(p(h), h);
});
