import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_PAR_RANG, placer } from '../src/lib/flux.mjs';
import { flux } from '../src/data/tout.mjs';

const controler = (f) => {
  const p = placer(f);
  assert.ok(Math.max(...p.rangs) <= MAX_PAR_RANG, 'trop de nœuds sur une rangée');
  for (const a of p.boites) {
    assert.ok(a.x >= 0 && a.x + a.l <= p.largeur && a.y + a.h <= p.hauteur, `${a.n} sort du cadre`);
    for (const b of p.boites) if (a.n < b.n) assert.ok(a.x + a.l <= b.x || b.x + b.l <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.n} et ${b.n} se recouvrent`);
  }
  return p;
};
for (const [id, f] of Object.entries(flux)) test(`diagramme ${id}`, () => { assert.ok(f.titre && f.alt); controler(f); });

test('un lien long et une boucle se placent sans recouvrement', () => {
  const p = controler({ noeuds: { a: { t: 'A' }, b: { t: 'B' }, c: { t: 'C' } }, liens: [['a', 'b'], ['b', 'c'], ['a', 'c'], ['c', 'a', 'recyclé', 'retour']] });
  assert.deepEqual(p.rangs, [1, 1, 1]);
});
test('une boucle non déclarée est refusée', () => {
  assert.throws(() => placer({ noeuds: { a: { t: 'A' }, b: { t: 'B' } }, liens: [['a', 'b'], ['b', 'a']] }), /boucle/);
});
