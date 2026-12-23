// Chaque page française a sa page anglaise, ligne pour ligne, avec les mêmes sources et les mêmes chiffres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('la version anglaise suit la version française', () => {
  const r = spawnSync(process.execPath, ['scripts/anglais.mjs'], { encoding: 'utf8', maxBuffer: 1e8 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
