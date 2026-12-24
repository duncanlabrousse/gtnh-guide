import test from 'node:test';
import assert from 'node:assert/strict';
import { machines } from '../src/lib/machines.mjs';

const plomb = { eut: 96, secondes: 93.15, quantite: 1, voulu: 288 };
test('machines simples : l’exemple des plaques denses de Lead', () => {
  const r = [2, 3, 4].map((tier) => machines({ genre: 'simple', tier, ...plomb }));
  assert.deepEqual(r.map((x) => x.nombre), [8, 4, 2]);
  assert.deepEqual(r.map((x) => x.eutMachine), [96, 384, 1536]);
  assert.deepEqual(r.map((x) => x.ticks), [1863, 931, 465]);
});
test('une recette ULV compte comme LV', () => {
  const r = machines({ genre: 'simple', tier: 2, eut: 7, secondes: 10, quantite: 1, voulu: 1 });
  assert.deepEqual([r.overclocks, r.eutMachine], [1, 28]);
});
test('multibloc : parallèles limités par la puissance, puis overclock', () => {
  const m = (hatches, paralleles) => machines({ genre: 'multibloc', tier: 4, hatches, paralleles, vitesse: 6, ...plomb });
  assert.deepEqual([m('un', 24).lots, m('un', 24).eutMachine, m('un', 24).ticks], [21, 2016, 310]);
  assert.deepEqual([m('deux', 30).lots, m('deux', 30).eutMachine, m('deux', 30).overclocks], [30, 2880, 0]);
});
test('overclock parfait : même énergie par produit', () => {
  const e = (genre, tier) => machines({ genre, tier, eut: 480, secondes: 20, quantite: 1, voulu: 1 }).euParProduit;
  assert.equal(e('parfait', 4), 480 * 400);
  assert.equal(e('multibloc', 4), 480 * 400 * 2);
});
test('four : chaleur, remise et overclock parfait', () => {
  // Tungstensteel : 1 920 EU/t, 4 000 K. Nichrome refusé, TPV accepté.
  const f = (coil, plus = {}) => machines({ genre: 'four', tier: 4, hatches: 'un', eut: 1920, secondes: 125, quantite: 1, voulu: 1, chaleur: 4000, coil, ...plus });
  assert.deepEqual(f(2), { erreur: 'chaleur', chaleurFour: 3801 });
  assert.deepEqual([f(3).ticks, f(3).eutMachine], [2500, 1920]);
  // 5 601 K pour 1 700 K : 4 remises de 5 % et 2 overclocks parfaits possibles.
  const r = f(4, { eut: 120, chaleur: 1700, secondes: 100 });
  assert.deepEqual([r.overclocks, r.parfaits, r.ticks], [2, 2, 125]);
});
test('refus : tension et puissance', () => {
  assert.equal(machines({ genre: 'simple', tier: 3, eut: 1920, secondes: 1 }).erreur, 'tension');
  assert.equal(machines({ genre: 'multibloc', tier: 3, hatches: 'un', eut: 1920, secondes: 1 }).erreur, 'puissance');
  assert.equal(machines({ genre: 'multibloc', tier: 3, hatches: 'deux', eut: 1920, secondes: 1 }).erreur, undefined);
});
test('saisies vides', () => assert.equal(machines({ genre: 'simple', tier: 1, eut: NaN, secondes: NaN, quantite: NaN, voulu: NaN }).nombre, 1));
