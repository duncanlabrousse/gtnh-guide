// Overclock et nombre de machines. Reprend OverclockCalculator et ParallelHelper de GT5-Unofficial 2.9.3.
export const TIERS = ['ULV', 'LV', 'MV', 'HV', 'EV', 'IV', 'LuV', 'ZPM', 'UV', 'UHV', 'UEV', 'UIV', 'UMV'];
export const tension = (tier) => 8 * 4 ** tier;
export const COILS = [
  ['Cupronickel', 1801], ['Kanthal', 2701], ['Nichrome', 3601], ['TPV-Alloy', 4501], ['HSS-G', 5401], ['HSS-S', 6301],
  ['Naquadah', 7201], ['Naquadah Alloy', 8101], ['Trinium', 9001], ['Electrum Flux', 9901], ['Awakened Draconium', 10801],
];
/** Energy Hatches d'un multibloc : ampères comptés, et nombre de hatches ordinaires pour la chaleur du four. */
export const HATCHES = { un: { amperes: 1, nombre: 1 }, deux: { amperes: 4, nombre: 2 }, a4: { amperes: 4, nombre: 1 }, a16: { amperes: 16, nombre: 1 } };

const tierDe = (eu) => { let t = 0; while (tension(t) < eu) t++; return t; };
const log4bas = (x) => { let n = 0; while (4 ** (n + 1) <= x) n++; return n; };
const positif = (x, defaut) => (Number.isFinite(x) && x > 0 ? x : defaut);

/**
 * genre : simple, multibloc, parfait ou four. eut et secondes : la recette dans NEI. quantite : produits par recette.
 * voulu : produits par heure. Rend { erreur } si la recette ne peut pas partir.
 */
export function machines({ genre, eut, secondes, quantite, voulu, tier, hatches = 'un', paralleles = 1, vitesse = 1, chaleur = 0, coil = 0 }) {
  eut = Math.ceil(positif(eut, 1));
  const base = Math.max(1, Math.round(positif(secondes, 1) * 20));
  quantite = positif(quantite, 1);
  voulu = positif(voulu, 0);
  const simple = genre === 'simple';
  const four = genre === 'four';
  const h = simple ? { amperes: 1, nombre: 1 } : HATCHES[hatches];
  const v = tension(tier);
  const puissance = v * h.amperes;
  // Machine simple : la recette tient dans sa tension. Multibloc : un tier de plus, si la puissance suffit.
  if (eut > (simple ? v : v * 4)) return { erreur: 'tension' };

  let surplus = 0;
  if (four) {
    const four_K = COILS[coil][1] + 100 * (tierDe(v * h.nombre) - 2);
    if (four_K < chaleur) return { erreur: 'chaleur', chaleurFour: four_K };
    surplus = four_K - positif(chaleur, 0);
  }
  const remise = four ? 0.95 ** Math.floor(surplus / 900) : 1;
  const parRecette = Math.ceil(eut * remise);
  if (parRecette > puissance) return { erreur: 'puissance' };

  const lots = simple ? 1 : Math.min(Math.max(1, Math.floor(positif(paralleles, 1))), Math.floor(puissance / parRecette));
  const demande = eut * lots * remise;
  let overclocks = puissance < demande ? 0 : log4bas(puissance / Math.max(demande, 32));
  if (simple) overclocks = Math.max(0, Math.min(overclocks, tier - Math.max(1, tierDe(eut))));
  const parfaits = genre === 'parfait' ? overclocks : four ? Math.min(Math.floor(surplus / 1800), overclocks) : 0;
  const brute = (base * (simple ? 1 : 1 / positif(vitesse, 1))) / 4 ** parfaits / 2 ** (overclocks - parfaits);
  const ticks = Math.max(1, Math.floor(brute));
  const eutMachine = Math.ceil(demande * 4 ** overclocks);
  const parHeure = (lots * quantite * 72000) / ticks;
  const nombre = Math.max(1, Math.ceil(voulu / parHeure - 1e-9));
  return {
    overclocks, parfaits, lots, ticks, eutMachine, parHeure, nombre,
    eutTotal: nombre * eutMachine,
    amperes: (nombre * eutMachine) / v,
    euParProduit: (eutMachine * ticks) / (lots * quantite),
    // Sous un tick, un multibloc gagne des parallèles : ce calcul ne les compte pas.
    sousUnTick: brute < 1,
  };
}
