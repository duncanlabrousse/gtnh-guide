// Réunit src/data/sources/*.json et src/data/schemas/*.json, un fichier par page. Un identifiant en double est une erreur.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function reunir(nom) {
  const dossier = join(process.cwd(), 'src/data', nom);
  const tout = {};
  for (const f of readdirSync(dossier).filter((f) => f.endsWith('.json')).sort()) {
    for (const [id, v] of Object.entries(JSON.parse(readFileSync(join(dossier, f), 'utf8')))) {
      if (tout[id]) throw new Error(`${nom} : « ${id} » est défini deux fois (dernier : ${f})`);
      tout[id] = v;
    }
  }
  return tout;
}
export const sources = reunir('sources');
export const schemas = reunir('schemas');
