// Géométrie des blocs, en seizièmes de bloc, d'après les boîtes de rendu d'AE2
// (PartCableSmart, PartDenseCable, PartP2PTunnel, PartStorageBus…).
import atlas from '../data/atlas.json' with { type: 'json' };
import { modeleDe } from '../data/textures-blocs.mjs';

const FACES = [
  { d: 'e', n: [1, 0, 0], lum: 0.68 }, { d: 'o', n: [-1, 0, 0], lum: 0.68 },
  { d: 'h', n: [0, 1, 0], lum: 1 }, { d: 'b', n: [0, -1, 0], lum: 0.5 },
  { d: 's', n: [0, 0, 1], lum: 0.86 }, { d: 'n', n: [0, 0, -1], lum: 0.86 },
];
const AXE = { e: 0, o: 0, h: 1, b: 1, s: 2, n: 2 };
const SENS = { e: 1, h: 1, s: 1, o: -1, b: -1, n: -1 };

export class Maillage {
  pos = []; uv = []; col = []; ind = [];

  /** Boîte [x0,y0,z0,x1,y1,z1] ; tuile(d) donne la texture de chaque face ; axe : texture étirée le long du câble. */
  boite(o, b, tuile, axe = null) {
    for (const f of FACES) {
      const nom = tuile(f.d);
      if (nom) this.face(o, b, f, nom, axe);
    }
  }

  face(o, b, f, nom, axe) {
    const a = AXE[f.d];
    const [u, v] = a === 0 ? [2, 1] : a === 1 ? [0, 2] : [0, 1];
    const fixe = f.n[a] > 0 ? b[a + 3] : b[a];
    const coins = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => {
      const p = [];
      p[a] = fixe; p[u] = i ? b[u + 3] : b[u]; p[v] = j ? b[v + 3] : b[v];
      return p;
    });
    const i0 = this.pos.length / 3;
    const k = atlas.cases[nom];
    if (k === undefined) throw new Error(`texture absente : ${nom}`);
    const cx = k % atlas.colonnes;
    const cy = Math.floor(k / atlas.colonnes);
    for (const p of coins) {
      this.pos.push(o[0] + p[0] / 16, o[1] + p[1] / 16, o[2] + p[2] / 16);
      let s, t;
      if (axe !== null && a !== axe) {
        s = p[axe]; t = p[3 - axe - a];
      } else {
        // Convention Minecraft : l'image est droite vue de l'extérieur.
        s = f.d === 'e' || f.d === 'n' ? 16 - p[u] : p[u];
        t = a === 1 ? p[2] : 16 - p[1];
      }
      const e = 0.02;
      s = Math.min(16 - e, Math.max(e, s)); t = Math.min(16 - e, Math.max(e, t));
      this.uv.push((cx + s / 16) / atlas.colonnes, 1 - (cy + t / 16) / atlas.lignes);
      this.col.push(f.lum, f.lum, f.lum);
    }
    // Orientation : u × v pointe vers +a sauf pour l'axe X et Y (repère direct).
    const direct = a === 2 ? f.n[a] > 0 : f.n[a] < 0;
    this.ind.push(...(direct ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((n) => n + i0));
  }
}

/** Tourne une boîte décrite face au sud vers une autre direction. */
function tourner(b, d) {
  const a = AXE[d];
  const [u, v] = [0, 1, 2].filter((i) => i !== a);
  const r = [];
  r[u] = b[0]; r[u + 3] = b[3]; r[v] = b[1]; r[v + 3] = b[4];
  [r[a], r[a + 3]] = SENS[d] > 0 ? [b[2], b[5]] : [16 - b[5], 16 - b[2]];
  return r;
}
const oppose = { e: 'o', o: 'e', h: 'b', b: 'h', s: 'n', n: 's' };
const PLEIN = [0, 0, 0, 16, 16, 16];

const PIECES = {
  p2p: [[[2, 2, 14, 14, 14, 16], 'p2p-face', 'piece-cote'], [[3, 3, 13, 13, 13, 14], null, 'piece-cote'], [[5, 5, 11, 11, 11, 13], null, 'piece-cote']],
  'storage-bus': [[[3, 3, 15, 13, 13, 16], 'storage-bus', 'bus-cote'], [[2, 2, 14, 14, 14, 15], 'storage-bus', 'bus-cote'], [[5, 5, 11, 11, 11, 14], null, 'bus-cote']],
  'storage-bus-fluide': [[[3, 3, 15, 13, 13, 16], 'storage-bus', 'bus-cote'], [[2, 2, 14, 14, 14, 15], 'storage-bus', 'bus-cote'], [[5, 5, 11, 11, 11, 14], null, 'bus-cote']],
  'import-bus': [[[4, 4, 14, 12, 12, 16], 'import-bus', 'bus-cote'], [[5, 5, 11, 11, 11, 14], null, 'bus-cote']],
  'export-bus': [[[6, 6, 15, 10, 10, 16], 'export-bus', 'bus-cote'], [[5, 5, 14, 11, 11, 15], 'export-bus', 'bus-cote'], [[4, 4, 11, 12, 12, 14], 'export-bus', 'bus-cote']],
  'export-bus-fluide': [[[6, 6, 15, 10, 10, 16], 'export-bus', 'bus-cote'], [[5, 5, 14, 11, 11, 15], 'export-bus', 'bus-cote'], [[4, 4, 11, 12, 12, 14], 'export-bus', 'bus-cote']],
  interface: [[[2, 2, 14, 14, 14, 16], 'interface-plaque', 'bus-cote'], [[5, 5, 11, 11, 11, 14], null, 'bus-cote']],
  terminal: [[[2, 2, 14, 14, 14, 16], 'terminal', 'bus-cote'], [[4, 4, 11, 12, 12, 14], null, 'bus-cote']],
  'level-emitter': [[[7, 7, 11, 9, 9, 14], null, 'emetteur-tige'], [[7, 7, 14, 9, 9, 16], 'emetteur-tete', 'emetteur-tete']],
  fibre: [[[6, 6, 8, 10, 10, 16], 'fibre', 'fibre']],
};

const BLOCS = {
  drive: (d) => (f) => (f === d ? 'drive-face' : f === 'h' ? 'drive-haut' : f === 'b' ? 'drive-bas' : 'drive-cote'),
  'level-maintainer': (d) => (f) => (f === d ? 'level-maintainer-face' : 'level-maintainer'),
};

// Blocs qui ne remplissent pas leur case. « croix » : deux plans croisés pour une plante.
const FORMES = {
  bocal: [[3, 0, 3, 13, 12, 13], [5, 12, 5, 11, 14, 11]],
  piedestal: [[0, 0, 0, 16, 4, 16], [4, 4, 4, 12, 12, 12], [0, 12, 0, 16, 16, 16]],
  dalle: [[0, 0, 0, 16, 8, 16]],
  plaque: [[0, 0, 0, 16, 3, 16]],
  eau: [[0, 0, 0, 16, 14, 16]],
  autel: [[0, 0, 0, 16, 12, 16]],
  crane: [[4, 0, 4, 12, 8, 12]],
  bougie: [[6, 0, 6, 10, 8, 10]],
  alambic: [[2, 0, 2, 14, 12, 14], [6, 12, 6, 10, 15, 10]],
  noeud: [[5, 5, 5, 11, 11, 11]],
  pylone: [[5, 0, 5, 11, 3, 11], [4, 3, 4, 12, 13, 12], [6, 13, 6, 10, 16, 10]],
  cheminee: [[1, 0, 1, 15, 6, 15], [4, 6, 4, 12, 16, 12]],
  porte: [[0, 0, 6, 16, 16, 9]],
  piques: [2, 7, 12].flatMap((x) => [2, 7, 12].map((z) => [x, 0, z, x + 2, 11, z + 2])),
  batons: [[3, 0, 3, 4, 14, 4], [12, 0, 3, 13, 14, 4], [3, 0, 12, 4, 14, 13], [12, 0, 12, 13, 14, 13], [1, 10, 3, 15, 11, 4], [1, 10, 12, 15, 11, 13]],
  plante: [],
};
FORMES.culture = FORMES.batons;

const pleins = (c) => c && !c.cable && c.objet !== 'assembleur' && !modele(c)?.ajoure;
const modele = (c) => (c.modele === undefined ? modeleDe('', c.objet) : c.modele);
const faceDe = (mod, d) => (f) => (f === d && mod.face ? mod.face : f === 'h' ? mod.haut ?? mod.cote : f === 'b' ? mod.bas ?? mod.cote : mod.cote);

function bloc(m, c, o, v, mod, autour) {
  let habit = mod;
  if (mod.sur) {
    // Comme en jeu, un hatch prend la texture du casing du multibloc où il est posé.
    // On regarde d'abord les six faces, puis les coins.
    const casings = (l) => l.filter((w) => w && !w.cable).map(modele).filter((n) => n?.casing);
    let voisins = casings(FACES.map((f) => v(c, f.d)));
    if (!voisins.length) voisins = casings(autour(c));
    const nombre = (n) => voisins.filter((w) => w.cote === n.cote).length;
    const pris = voisins.sort((a, b) => nombre(b) - nombre(a))[0];
    if (pris) habit = { cote: pris.cote, haut: pris.haut, bas: pris.bas };
  }
  const tuile = faceDe(habit, c.dir);
  if (mod.forme) for (const b of FORMES[mod.forme]) m.boite(o, b, tuile);
  // Entre deux blocs ajourés identiques, la face commune ne se voit pas en jeu.
  else m.boite(o, PLEIN, (f) => (pleins(v(c, f)) || (mod.ajoure && v(c, f) && !v(c, f).cable && modele(v(c, f))?.cote === mod.cote) ? null : tuile(f)));
  if (mod.sur && !pleins(v(c, c.dir))) m.boite(o, [-0.05, -0.05, -0.05, 16.05, 16.05, 16.05], (f) => (f === c.dir ? mod.sur : null));
  const plante = mod.plante ?? (mod.forme === 'plante' && mod.cote);
  if (plante) {
    m.boite(o, [0, 0, 8, 16, 16, 8], (f) => (f === 's' ? plante : null));
    m.boite(o, [8, 0, 0, 8, 16, 16], (f) => (f === 'e' ? plante : null));
  }
}

/** Construit le maillage des cases visibles. cases : tableau sérialisé par Schema.astro. */
export function construire(cases) {
  const m = new Maillage();
  const ici = new Map(cases.map((c) => [`${c.x},${c.y},${c.z}`, c]));
  const v = (c, d) => {
    const f = FACES.find((g) => g.d === d).n;
    return ici.get(`${c.x + f[0]},${c.y + f[1]},${c.z + f[2]}`);
  };
  const autour = (c) => [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => ici.get(`${c.x + x},${c.y + y},${c.z + z}`))));
  for (const c of cases) {
    const o = [c.x, c.y, c.z];
    if (c.cable) cable(m, c, o, v);
    else {
      const mod = modele(c);
      if (mod) { bloc(m, c, o, v, mod, autour); continue; }
      let tuile;
      if (c.objet === 'controleur') {
        const ctrl = (d) => v(c, d)?.objet.startsWith('controleur') && !modele(v(c, d));
        const axes = [['e', 'o'], ['h', 'b'], ['s', 'n']].map(([a, b]) => ctrl(a) && ctrl(b));
        const axe = axes.indexOf(true);
        if (axe >= 0) {
          // Colonne : la texture suit l'axe, comme dans RenderBlockController.
          const t = (f) => (!pleins(v(c, f)) ? 'controleur-colonne' : null);
          m.boite(o, PLEIN, t, axe === 1 ? null : axe);
          continue;
        }
        tuile = () => 'controleur';
      } else tuile = BLOCS[c.objet]?.(c.dir) ?? (() => c.objet);
      m.boite(o, PLEIN, (f) => (pleins(v(c, f)) ? null : tuile(f)));
    }
  }
  return m;
}

function cable(m, c, o, v) {
  const e = c.dense ? 3 : 5;
  const traits = c.dense ? Math.floor(Math.min(c.charge, 32) / 4) : Math.min(c.charge, 8);
  const bande = (dense, n) => `${dense ? 'dense' : 'smart'}-${c.couleur}-${n}`;
  const bras = [...c.bras, ...c.pieces.map((p) => p.dir)];
  const droit = bras.length === 2 && oppose[bras[0]] === bras[1];
  if (droit) {
    const b = [e, e, e, 16 - e, 16 - e, 16 - e];
    b[AXE[bras[0]]] = e; b[AXE[bras[0]] + 3] = 16 - e;
    m.boite(o, b, (f) => (bras.includes(f) ? null : bande(c.dense, traits)), AXE[bras[0]]);
  } else {
    m.boite(o, [e, e, e, 16 - e, 16 - e, 16 - e], () => `coeur-${c.dense ? 'dense' : 'smart'}-${c.couleur}`);
  }
  for (const d of c.bras) {
    const w = v(c, d);
    const gros = c.dense && (!w || w.dense || w.objet === 'controleur');
    const k = gros ? 3 : 5;
    // Le trait affiché est celui de la liaison : le plus petit des deux côtés, sauf vers un appareil.
    const n = gros || !c.dense ? (w?.cable ? Math.min(traits, w.dense ? Math.min(c.dense ? Math.floor(w.charge / 4) : w.charge, 8) : Math.min(w.charge, 8)) : w?.objet === 'controleur' ? traits : Math.min(traits, Math.max(w?.charge ?? 0, 0))) : Math.min(w?.charge ?? 0, 8);
    m.boite(o, tourner([k, k, 16 - e, 16 - k, 16 - k, 16], d), (f) => (f === d && (w?.cable || pleins(w)) ? null : f === oppose[d] ? null : bande(gros, n)), AXE[d]);
  }
  for (const p of c.pieces) {
    if (p.piece !== 'fibre') m.boite(o, tourner([5, 5, 16 - e, 11, 11, 13], p.dir), (f) => bande(false, p.piece === 'fibre' ? 0 : Math.min(1, traits)), AXE[p.dir]);
    for (const [b, face, cote] of PIECES[p.piece]) m.boite(o, tourner(b, p.dir), (f) => (f === p.dir ? face ?? cote : f === oppose[p.dir] ? 'bus-dos' : cote));
  }
}
