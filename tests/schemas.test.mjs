// Vérifie les schémas avec les règles de PathingCalculation, TileController et PathGridCache (AE2 rv3-beta-1104).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { lireVue, bilan, voisin, oppose, pieces, objets, reseaux as listeReseaux } from '../src/lib/vue.mjs';
import { modeleDe } from '../src/data/textures-blocs.mjs';
import { construire } from '../src/scripts/geometrie.js';

const lireJson = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
// PAGE=rutile : ne contrôle que les schémas de cette page.
const schemas = process.env.PAGE ? lireJson(`../src/data/schemas/${process.env.PAGE}.json`) : (await import('../src/data/tout.mjs')).schemas;
const AXES = [['e', 'o'], ['h', 'b'], ['s', 'n']];

for (const [id, schema] of Object.entries(schemas)) {
  for (const vue of schema.vues) {
    const nom = `${id} / ${vue.titre}`;
    const cases = lireVue(schema, vue);
    const reseaux = bilan(cases);

    test(`${nom} : étages de même taille`, () => {
      assert.equal(new Set(vue.etages.flatMap((g) => [`h${g.length}`])).size, 1);
      assert.equal(new Set(vue.etages.flat().map((l) => l.length)).size, 1);
    });

    test(`${nom} : contrôleurs valides, sauf ceux marqués ✕`, () => {
      const ctrl = [...cases.values()].filter((c) => c.def.controleur);
      for (const c of ctrl) {
        const encadre = AXES.filter((a) => a.every((d) => voisin(cases, c, d)?.def.controleur)).length;
        assert.equal(encadre <= 1, c.objet !== 'controleur-coupe', `bloc (${c.x},${c.y},${c.z})`);
      }
      for (const k of ['x', 'y', 'z']) {
        const v = ctrl.map((c) => c[k]);
        if (v.length) assert.ok(Math.max(...v) - Math.min(...v) < 7, 'plus de 7 blocs');
      }
    });

    test(`${nom} : deux réseaux ne se touchent que par une pièce`, () => {
      for (const c of cases.values()) {
        for (const d of Object.keys(oppose)) {
          const v = voisin(cases, c, d);
          if (!v?.reseau || !c.reseau || v.reseau === c.reseau || c.def.conduit || v.def.conduit) continue;
          const separe = c.pieces.some((p) => p.dir === d) || v.pieces.some((p) => p.dir === oppose[d]);
          // Deux câbles de couleurs différentes ne se connectent pas.
          const deuxCables = c.def.genre === 'cable' && v.def.genre === 'cable';
          assert.ok(separe || deuxCables, `contact imprévu (${c.x},${c.y},${c.z}) / (${v.x},${v.y},${v.z})`);
        }
      }
    });

    test(`${nom} : pièces permises et posées sur du câble normal`, () => {
      for (const c of cases.values()) if (c.pieces.length) assert.ok(!c.def.dense, 'pièce sur câble dense');
    });

    for (const [r, b] of Object.entries(reseaux)) {
      if (b.controleur) {
        // « panne » : la première vue montre volontairement un appareil sans canal.
        const manque = schema.panne && vue === schema.vues[0] ? 1 : 0;
        test(`${nom} : réseau ${r}, ${b.demandes} canaux demandés, ${b.demandes - manque} servis`, () => assert.equal(b.servis, b.demandes - manque));
      } else {
        test(`${nom} : réseau ${r} sans contrôleur, 8 canaux au plus`, () => assert.ok(b.demandes <= 8, `${b.demandes} canaux`));
      }
    }
    if (schema.canaux) test(`${nom} : ${schema.canaux} appareils`, () => assert.equal(reseaux.A.demandes, schema.canaux));

    test(`${nom} : la vue 3D se construit`, () => {
      const liste = [...cases.values()].map((c) => ({ ...c, modele: modeleDe(c.def.nom, c.objet), cable: c.def.genre === 'cable', dense: Boolean(c.def.dense), couleur: listeReseaux[c.reseau]?.couleur }));
      const m = construire(liste);
      assert.ok(m.ind.length > 0);
      assert.ok(m.pos.every(Number.isFinite) && m.uv.every((n) => n >= 0 && n <= 1));
    });
  }
}

const vueSimple = (etages) => lireVue({}, { etages });
test('le simulateur refuse bien le 9e appareil d’un câble normal', () => {
  const b = bilan(vueSimple([['.IIIII', 'CSSSSS', '.IIII.']])).A;
  assert.deepEqual([b.demandes, b.servis], [9, 8]);
});
test('un Crafting CPU ne prend qu’un canal', () => {
  const b = bilan(lireVue({ symboles: { P: 'cpu-stockage' } }, { etages: [['CSPP', '..PP']] })).A;
  assert.deepEqual([b.demandes, b.servis], [1, 1]);
});
test('chaque objet et chaque pièce a sa texture', () => {
  const atlas = lireJson('../src/data/atlas.json');
  assert.ok(existsSync(new URL('../public/textures/blocs.png', import.meta.url)));
  assert.ok(Object.keys(atlas.cases).length <= atlas.colonnes * atlas.lignes);
  const c = (o) => ({ x: 0, y: 0, z: 0, dir: 's', bras: [], pieces: [], charge: 0, couleur: 'Cyan', ...o });
  for (const [objet, d] of Object.entries(objets)) construire([c({ objet, cable: d.genre === 'cable', dense: Boolean(d.dense), couleur: listeReseaux[d.conduit ?? 'A'].couleur })]);
  for (const piece of Object.keys(pieces)) construire([c({ objet: 'smart', cable: true, pieces: [{ piece, dir: 'h' }] })]);
});
