// Recalcule la ligne de chaque source à partir de son extrait. Usage : npm run sources [-- fichier.json]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { depots } from '../src/data/depots.mjs';

const dossier = new URL('../src/data/sources/', import.meta.url);
const choix = process.argv[2];
let total = 0;
let erreurs = 0;
for (const f of readdirSync(dossier).filter((f) => f.endsWith('.json') && (!choix || f === choix))) {
  const sources = JSON.parse(readFileSync(new URL(f, dossier), 'utf8'));
  for (const [id, s] of Object.entries(sources)) {
    total++;
    if (s.url) continue;
    try {
      const lignes = readFileSync(new URL(`../sources/${depots[s.depot].dossier}/${s.fichier}`, import.meta.url), 'utf8').split('\n');
      const trouvees = lignes.flatMap((l, i) => (l.includes(s.extrait) ? [i + 1] : []));
      if (!trouvees.length) throw new Error(`extrait introuvable : ${s.extrait}`);
      if (trouvees.length > 1 && !trouvees.includes(s.ligne)) console.warn(`${id} : ${trouvees.length} lignes possibles (${trouvees.slice(0, 5)}), première gardée`);
      if (!trouvees.includes(s.ligne)) s.ligne = trouvees[0];
    } catch (e) {
      erreurs++;
      console.error(`${f} ${id} : ${e.message}`);
    }
  }
  writeFileSync(new URL(f, dossier), JSON.stringify(sources, null, 2) + '\n');
}
console.log(`${total} sources, ${erreurs} erreur(s)`);
process.exit(erreurs ? 1 : 0);
