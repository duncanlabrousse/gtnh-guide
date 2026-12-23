import test from 'node:test';
import assert from 'node:assert/strict';
import { calculer } from '../src/lib/calcul.mjs';

const c = (appareils, reservees = 1, distance = 0) => calculer({ appareils, reservees, distance });

test('seuils de 8 et de 32', () => {
  assert.deepEqual([c(8).branches, c(9).branches, c(32).dorsales, c(33).dorsales], [1, 2, 1, 2]);
  assert.deepEqual([c(8).sansControleur, c(9).sansControleur], [true, false]);
});
test('hauteur de colonne : 4N + 2 faces', () => {
  // 5 dorsales + 1 face d'énergie = 6 faces : un seul bloc. Une de plus en demande deux.
  assert.deepEqual([c(160).hauteur, c(160).facesLibres, c(161).hauteur], [1, 0, 2]);
  assert.deepEqual([c(928).hauteur, c(928).possible, c(929).possible], [7, true, false]);
});
test('P2P : 4 liaisons par câble porteur', () => {
  assert.deepEqual([c(128).extremitesP2P, c(128).porteurs, c(129).porteurs], [8, 1, 2]);
});
test('transit : 5 AE/t par bloc de dorsale pleine', () => assert.equal(c(32, 1, 100).transit, 500));
test('saisies vides ou négatives', () => assert.equal(c(NaN, -3, -1).dorsales, 0));
