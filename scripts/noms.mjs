// Nom des fichiers de données d'une page : son nom court, ou groupe-page si une autre page porte déjà ce nom.
import { basename } from 'node:path';
const homonymes = new Set([
  'energie/comprendre', 'thaumcraft/debuter', 'thaumcraft/automatiser',
  'methode/automatiser', 'methode/multiblocs', 'methode/bonnes-pratiques',
]);
export const nomDonnees = (page) => (homonymes.has(page) ? page.replace('/', '-') : basename(page));
