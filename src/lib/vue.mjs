// Lecture des schémas et calcul de canaux, partagés par le site et les tests.
import { objets, pieces, reseaux, directions, symboles, VIDE } from '../data/objets.mjs';

export const oppose = { e: 'o', o: 'e', h: 'b', b: 'h', s: 'n', n: 's' };
const cle = (x, y, z) => `${x},${y},${z}`;

export function lireSymbole(code) {
  const [tete, ...suite] = code.split('+');
  const m = /^([a-z-]+)(?::([eohbsn]))?(?:@([A-Z]))?$/.exec(tete);
  if (!m || !objets[m[1]] || (m[3] && !reseaux[m[3]])) throw new Error(`objet inconnu « ${tete} »`);
  const def = objets[m[1]];
  return {
    objet: m[1], dir: m[2] ?? 's', reseau: def.conduit ?? (def.noeud ? (m[3] ?? 'A') : null),
    pieces: suite.map((p) => {
      const [nom, dir] = p.split(':');
      if (!pieces[nom] || !directions[dir]) throw new Error(`pièce inconnue « ${p} »`);
      if (def.genre !== 'cable') throw new Error(`une pièce se pose sur un câble, pas sur « ${m[1]} »`);
      return { piece: nom, dir };
    }),
  };
}

/** Transforme une vue (étages du bas vers le haut) en liste de cases avec leurs connexions et leurs canaux. */
export function lireVue(schema, vue) {
  const table = { ...symboles, ...schema.symboles };
  const cases = new Map();
  const poser = (x, y, z, s) => {
    if (s === VIDE) return;
    if (!table[s]) throw new Error(`symbole inconnu « ${s} »`);
    const c = { x, y, z, ...lireSymbole(table[s]) };
    const def = objets[c.objet];
    cases.set(cle(x, y, z), { ...c, symbole: s, def: { ...def, nom: schema.noms?.[s] ?? def.nom }, charge: 0, servis: 0 });
  };
  vue.etages.forEach((grille, y) => grille.forEach((l, z) => [...l].forEach((s, x) => poser(x, y, z, s))));
  for (const a of vue.ajouts ?? []) poser(a.x, a.y, a.z, a.s);

  for (const c of cases.values()) {
    c.bras = Object.keys(directions).filter((d) => relie(cases, c, d));
  }
  calculerCanaux(cases);
  return cases;
}

export const voisin = (cases, c, d) => {
  const [dx, dy, dz] = directions[d];
  return cases.get(cle(c.x + dx, c.y + dy, c.z + dz));
};
const pieceVers = (c, d) => c.pieces.find((p) => p.dir === d);

/** Vrai si deux cases se touchent sur le même réseau, sans pièce entre elles. */
function connecte(cases, c, d) {
  const v = voisin(cases, c, d);
  return Boolean(v && c.reseau && v.reseau === c.reseau && !pieceVers(c, d) && !pieceVers(v, oppose[d]));
}
/** Pour le dessin : le câble rejoint aussi la pièce P2P ou Quartz Fiber posée en face. */
function relie(cases, c, d) {
  if (c.def.genre !== 'cable') return false;
  if (connecte(cases, c, d)) return !(c.def.controleur);
  const v = voisin(cases, c, d);
  // Un câble EU ou un tuyau rejoint les machines qui l'acceptent.
  if (c.def.conduit) return Boolean(v?.def[c.def.conduit]);
  const p = v && pieceVers(v, oppose[d]);
  return Boolean(p && pieces[p.piece].joint && !pieceVers(c, d));
}

/**
 * Version simplifiée de PathingCalculation (AE2 rv3-beta-1104) : parcours en largeur, câbles denses,
 * puis câbles normaux, puis appareils. 32 canaux par face de contrôleur, 32 par dense, 8 ailleurs.
 */
export function calculerCanaux(cases) {
  const capacite = (n) => (n.def.dense ? 32 : 8);
  const rang = (n) => (n.def.dense ? 0 : n.def.genre === 'cable' ? 1 : 2);
  const files = [[], [], []];
  const vus = new Set();
  const amasServis = new Set();
  const amas = grouperAmas(cases);

  const servir = (porteur, face, demande) => {
    if (!face || face.libre <= 0) return false;
    const chemin = [];
    for (let n = porteur; n; n = n.parent) chemin.push(n);
    if (!chemin.every((n) => n.charge < capacite(n))) return false;
    for (const n of chemin) n.charge++;
    face.libre--;
    demande.servis++;
    return true;
  };
  const visiter = (c, parent, face, file) => {
    vus.add(c);
    c.parent = parent;
    c.face = face;
    files[Math.max(rang(c), file)].push(c);
    if (c.def.canal) {
      const groupe = amas.get(c);
      if (!groupe) servir(c, face, c);
      else if (!amasServis.has(groupe) && servir(c, face, c)) amasServis.add(groupe);
    }
  };
  const etendre = (c, parent, faceDe, file) => {
    for (const d of Object.keys(directions)) {
      const v = voisin(cases, c, d);
      if (v && !v.def.controleur && !vus.has(v) && connecte(cases, c, d)) visiter(v, parent, faceDe(), file);
    }
  };

  for (const c of cases.values()) if (c.def.controleur && c.objet !== 'controleur-coupe') etendre(c, null, () => ({ libre: 32 }), 0);
  const cables = [];
  files.forEach((file, i) => {
    while (file.length) {
      const c = file.shift();
      if (c.def.genre === 'cable') cables.push(c);
      etendre(c, c, () => c.face, i);
    }
    // Les pièces sont des appareils : elles passent après les câbles.
    if (i === 1) for (const c of cables.splice(0)) for (const p of c.pieces) if (pieces[p.piece].canal) servir(c, c.face, c);
  });
  for (const c of cables) for (const p of c.pieces) if (pieces[p.piece].canal) servir(c, c.face, c);
}

function grouperAmas(cases) {
  const groupe = new Map();
  for (const c of cases.values()) {
    if (!c.def.amas || groupe.has(c)) continue;
    const id = {};
    const pile = [c];
    while (pile.length) {
      const n = pile.pop();
      if (groupe.has(n)) continue;
      groupe.set(n, id);
      for (const d of Object.keys(directions)) {
        const v = voisin(cases, n, d);
        if (v?.def.amas === c.def.amas) pile.push(v);
      }
    }
  }
  return groupe;
}

/** Nombre de canaux demandés et servis, réseau par réseau. */
export function bilan(cases) {
  const parReseau = {};
  const groupes = grouperAmas(cases);
  const comptes = new Set();
  for (const c of cases.values()) {
    if (!c.reseau || c.def.conduit) continue;
    const r = (parReseau[c.reseau] ??= { demandes: 0, servis: 0, controleur: false });
    r.servis += c.servis;
    r.controleur ||= Boolean(c.def.controleur);
    r.demandes += c.pieces.filter((p) => pieces[p.piece].canal).length;
    if (c.def.canal) {
      const g = groupes.get(c) ?? c;
      if (!comptes.has(g)) { comptes.add(g); r.demandes++; }
    }
  }
  return parReseau;
}

export const nomCase = (c) => c.def.nom + (c.def.genre === 'cable' ? reseaux[c.reseau].nom : '');
export { objets, pieces, reseaux, directions };
export { textureDe, texturePiece } from '../data/objets.mjs';
