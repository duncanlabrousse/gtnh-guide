// Contrôle une seule page, sans compiler le site. Usage : npm run verifier -- lignes/rutile
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { nomDonnees } from './noms.mjs';
import { compile } from '@mdx-js/mdx';
import { MAX_PAR_RANG, placer } from '../src/lib/flux.mjs';

const page = process.argv[2];
const lire = (p) => readFileSync(p, 'utf8');
const mdx = `src/content/docs/${page}.mdx`;
const nom = nomDonnees(page);
const erreurs = [];
const texte = lire(mdx);
try {
  await compile(texte.replace(/^---[\s\S]*?\n---\n/, ''));
} catch (e) {
  erreurs.push(`MDX : ${e.message}`);
}

const reunir = (d) => {
  const tout = new Map();
  if (!existsSync(`src/data/${d}`)) return tout;
  for (const f of readdirSync(`src/data/${d}`).filter((f) => f.endsWith('.json'))) {
    let contenu = {};
    try { contenu = JSON.parse(lire(`src/data/${d}/${f}`)); } catch { if (f === `${nom}.json`) erreurs.push(`${d}/${f} : JSON invalide`); }
    for (const id of Object.keys(contenu)) {
      if (tout.has(id) && (f === `${nom}.json` || tout.get(id) === `${nom}.json`)) erreurs.push(`${d} : ${id} déjà pris dans ${tout.get(id)} ou ${f}`);
      tout.set(id, f);
    }
  }
  return tout;
};
const sources = reunir('sources');
const schemas = reunir('schemas');
const appels = [...texte.matchAll(/<Ref id="([^"]+)"/g)].flatMap((m) => m[1].split(' '));
for (const id of appels) if (!sources.has(id)) erreurs.push(`source inconnue : ${id}`);
for (const [id, f] of sources) if (f === `${nom}.json` && !appels.includes(id)) erreurs.push(`source jamais appelée : ${id}`);
for (const [, id] of texte.matchAll(/<Schema id="([^"]+)"/g)) if (!schemas.has(id)) erreurs.push(`schéma inconnu : ${id}`);
const flux = reunir('flux');
for (const [, id] of texte.matchAll(/<Flux id="([^"]+)"/g)) if (!flux.has(id)) erreurs.push(`diagramme inconnu : ${id}`);
if (existsSync(`src/data/flux/${nom}.json`)) {
  for (const [id, f] of Object.entries(JSON.parse(lire(`src/data/flux/${nom}.json`)))) {
    if (!f.titre || !f.alt) erreurs.push(`diagramme ${id} : titre et alt attendus`);
    try {
      const { rangs } = placer(f);
      if (Math.max(...rangs) > MAX_PAR_RANG) erreurs.push(`diagramme ${id} : ${Math.max(...rangs)} nœuds sur une rangée, ${MAX_PAR_RANG} au plus`);
    } catch (e) { erreurs.push(`diagramme ${id} : ${e.message}`); }
  }
}
if (appels.length && !texte.includes('<Sources />')) erreurs.push('<Sources /> manquant');

const connues = new Set([...lire('astro.config.mjs').matchAll(/'([a-z0-9-]+\/[a-z0-9-]+)'/g)].map((m) => m[1]));
for (const [, lien] of texte.matchAll(/(?:\]\(|href=")(\/[^)"#]*)/g)) {
  const cible = lien.replace(/^\/|\/$/g, '');
  if (cible && cible !== 'sources-et-licences' && !connues.has(cible)) erreurs.push(`lien vers une page inconnue : ${lien}`);
  if (!lien.endsWith('/')) erreurs.push(`lien sans / final : ${lien}`);
}

if (existsSync(`src/data/sources/${nom}.json`)) {
  const r = spawnSync('node', ['scripts/lignes-sources.mjs', `${nom}.json`], { encoding: 'utf8' });
  if (r.status) erreurs.push(r.stderr);
  else console.log(r.stderr + r.stdout);
}
if (existsSync(`src/data/schemas/${nom}.json`)) {
  const r = spawnSync('node', ['--test', '--test-reporter=dot', 'tests/schemas.test.mjs'], { encoding: 'utf8', env: { ...process.env, PAGE: nom } });
  if (r.status) erreurs.push(r.stdout + r.stderr);
}
console.log(erreurs.length ? erreurs.join('\n') : `${page} : rien à signaler (${new Set(appels).size} sources)`);
process.exit(erreurs.length ? 1 : 0);
