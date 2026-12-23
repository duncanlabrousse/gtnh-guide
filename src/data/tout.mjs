// Réunit src/data/sources/*.json et src/data/schemas/*.json, un fichier par page. Un identifiant en double est une erreur.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const fichiers = {};
function reunir(nom) {
  const dossier = join(process.cwd(), 'src/data', nom);
  const tout = {};
  if (!existsSync(dossier)) return tout;
  for (const f of readdirSync(dossier).filter((f) => f.endsWith('.json')).sort()) {
    for (const [id, v] of Object.entries(JSON.parse(readFileSync(join(dossier, f), 'utf8')))) {
      if (tout[id]) throw new Error(`${nom} : « ${id} » est défini deux fois (dernier : ${f})`);
      tout[id] = v;
      (fichiers[nom] ??= {})[id] = f;
    }
  }
  return tout;
}
export const sources = reunir('sources');
export const schemas = reunir('schemas');
/** Fichier d'origine de chaque schéma et de chaque source. */
export const fichierSchema = fichiers.schemas;
export const flux = reunir('flux');
export const fichierFlux = fichiers.flux ?? {};
export const fichierSource = fichiers.sources;
