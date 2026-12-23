import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { depots } from '../src/data/depots.mjs';
import { sources, schemas } from '../src/data/tout.mjs';

const racine = new URL('../', import.meta.url);

test('chaque extrait cité existe à la ligne indiquée dans sources/', (t) => {
  if (!existsSync(new URL('sources/', racine))) return t.skip('lancer setup-sources.sh');
  for (const [id, s] of Object.entries(sources)) {
    if (s.url) {
      assert.match(id, /^W/, `${id} : une page web prend le préfixe W`);
      assert.ok(s.url.startsWith('https://') && s.fait && s.titre && /^\d{4}-\d\d-\d\d$/.test(s.consulte), `${id} : url, titre, fait et consulte attendus`);
      continue;
    }
    const lignes = readFileSync(new URL(`sources/${depots[s.depot].dossier}/${s.fichier}`, racine), 'utf8').split('\n');
    assert.ok(lignes[s.ligne - 1]?.includes(s.extrait), `${id} : extrait absent de ${s.fichier}:${s.ligne}`);
  }
});

test('les pages appellent des sources connues et affichent leur liste', () => {
  const dossier = new URL('src/content/docs/', racine);
  for (const f of readdirSync(dossier, { recursive: true }).filter((f) => f.endsWith('.mdx'))) {
    const texte = readFileSync(new URL(f, dossier), 'utf8');
    const ids = [...texte.matchAll(/<Ref id="([^"]+)"/g)].flatMap((m) => m[1].split(' '));
    for (const id of ids) assert.ok(sources[id], `${f} : source inconnue ${id}`);
    for (const [, id] of texte.matchAll(/<Schema id="([^"]+)"/g)) assert.ok(schemas[id], `${f} : schéma inconnu ${id}`);
    if (ids.length) assert.match(texte, /<Sources \/>/, `${f} : <Sources /> manquant`);
  }
});
