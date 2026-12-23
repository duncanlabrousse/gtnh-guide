// Calcul du câblage à partir du nombre d'appareils. Mêmes limites que src/lib/vue.mjs.
export const PAR_CABLE = 8;
export const PAR_DENSE = 32;
export const HAUTEUR_MAX = 7;
const facesColonne = (n) => 4 * n + 2;

/** appareils : canaux demandés ; reservees : faces gardées pour l'énergie ou plus tard ; distance : blocs de dorsale par face. */
export function calculer({ appareils, reservees = 1, distance = 0 }) {
  const n = Math.max(0, Math.floor(appareils) || 0);
  const r = Math.max(0, Math.floor(reservees) || 0);
  const d = Math.max(0, Math.floor(distance) || 0);
  const branches = Math.ceil(n / PAR_CABLE);
  const dorsales = Math.ceil(n / PAR_DENSE);
  const faces = dorsales + r;
  const hauteur = Math.max(1, Math.ceil((faces - 2) / 4));
  const possible = hauteur <= HAUTEUR_MAX;
  return {
    appareils: n, branches, dorsales, faces, hauteur, possible,
    facesLibres: possible ? facesColonne(hauteur) - faces : 0,
    sansControleur: n <= PAR_CABLE,
    // P2P : une entrée et une sortie par dorsale, un canal chacune sur le porteur.
    extremitesP2P: dorsales * 2,
    porteurs: Math.ceil((dorsales * 2) / PAR_CABLE),
    // Un canal compte dans le bloc et dans sa connexion : 2 / 128 AE/t, multiplié par 10 dans le pack.
    transit: (n * d * 2 * 10) / 128,
    controleur: hauteur * 30,
  };
}
