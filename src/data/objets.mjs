// Catalogue des blocs et pièces dessinés dans les schémas.
// noeud : fait partie du réseau ME. canal : prend 1 canal. amas : le multibloc entier ne prend qu'un canal.
export const objets = {
  controleur: { nom: 'ME Controller', genre: 'controleur', noeud: true, controleur: true },
  'controleur-coupe': { nom: 'ME Controller désactivé', genre: 'erreur', noeud: true, controleur: true },
  dense: { nom: 'ME Dense Smart Cable', genre: 'cable', dense: true, noeud: true },
  smart: { nom: 'ME Smart Cable', genre: 'cable', noeud: true },
  'energy-acceptor': { nom: 'Energy Acceptor', genre: 'energie', eu: true, noeud: true },
  'energy-cell': { nom: 'Energy Cell', genre: 'energie', noeud: true },
  'dense-energy-cell': { nom: 'Dense Energy Cell', genre: 'energie', noeud: true },
  drive: { nom: 'ME Drive', genre: 'appareil', noeud: true, canal: true },
  interface: { nom: 'ME Interface', genre: 'appareil', noeud: true, canal: true },
  assembleur: { nom: 'Molecular Assembler', genre: 'appareil', noeud: true },
  'cpu-stockage': { nom: 'Crafting Storage', genre: 'cpu', noeud: true, canal: true, amas: 'cpu' },
  'cpu-coprocesseur': { nom: 'Crafting Co-Processing Unit', genre: 'cpu', noeud: true, canal: true, amas: 'cpu' },
  'cpu-moniteur': { nom: 'Crafting Monitor', genre: 'cpu', noeud: true, canal: true, amas: 'cpu' },
  'level-maintainer': { nom: 'ME Level Maintainer', genre: 'appareil', noeud: true, canal: true },
  'wireless-connector': { nom: 'Wireless Connector', genre: 'appareil', noeud: true, dense: true },
  'quantum-ring': { nom: 'ME Quantum Ring', genre: 'cpu', noeud: true, dense: true },
  'quantum-link': { nom: 'ME Quantum Link Chamber', genre: 'cpu', noeud: true, dense: true },
  machine: { nom: 'Machine GregTech', genre: 'machine', eu: true, fluide: true },
  casing: { nom: 'Casing du multibloc', genre: 'machine' },
  'controleur-multibloc': { nom: 'Contrôleur du multibloc', genre: 'machine' },
  'hatch-me-sortie': { nom: 'Output Bus (ME)', genre: 'hatch', noeud: true, canal: true },
  'hatch-me-fluide': { nom: 'Output Hatch (ME)', genre: 'hatch', noeud: true, canal: true },
  'hatch-me-entree': { nom: 'Stocking Input Bus (ME)', genre: 'hatch', noeud: true, canal: true },
  'hatch-me-craft': { nom: 'Crafting Input Bus (ME)', genre: 'hatch', noeud: true, canal: true },
  // Hors réseau ME. eu / fluide : ce que le bloc accepte d'un câble EU ou d'un tuyau.
  'cable-eu': { nom: 'Câble EU', genre: 'cable', conduit: 'eu' },
  tuyau: { nom: 'Fluid Pipe', genre: 'cable', conduit: 'fluide' },
  tank: { nom: 'Super Tank', genre: 'coffre', fluide: true },
  batterie: { nom: 'Battery Buffer', genre: 'machine', eu: true },
  transformateur: { nom: 'Transformer', genre: 'machine', eu: true },
  generateur: { nom: 'Générateur', genre: 'machine', eu: true, fluide: true },
  coil: { nom: 'Coil Block', genre: 'machine' },
  muffler: { nom: 'Muffler Hatch', genre: 'hatch' },
  maintenance: { nom: 'Maintenance Hatch', genre: 'hatch' },
  'hatch-energie': { nom: 'Energy Hatch', genre: 'hatch', eu: true },
  'hatch-entree-fluide': { nom: 'Input Hatch', genre: 'hatch', fluide: true },
  'hatch-sortie-fluide': { nom: 'Output Hatch', genre: 'hatch', fluide: true },
  'bus-entree': { nom: 'Input Bus', genre: 'hatch' },
  'bus-sortie': { nom: 'Output Bus', genre: 'hatch' },
  coffre: { nom: 'Super Chest', genre: 'coffre' },
  verre: { nom: 'Verre', genre: 'machine' },
  cadre: { nom: 'Frame Box', genre: 'machine' },
  pierre: { nom: 'Bloc de pierre taillée', genre: 'machine' },
};

// Pièces posées sur une face de câble.
export const pieces = {
  'p2p': { nom: 'P2P Tunnel', noeud: true, canal: true, joint: true },
  'fibre': { nom: 'Quartz Fiber', joint: true },
  'storage-bus': { nom: 'ME Storage Bus', noeud: true, canal: true },
  'storage-bus-fluide': { nom: 'ME Fluid Storage Bus', noeud: true, canal: true },
  'import-bus': { nom: 'ME Import Bus', noeud: true, canal: true },
  'export-bus': { nom: 'ME Export Bus', noeud: true, canal: true },
  'export-bus-fluide': { nom: 'ME Fluid Export Bus', noeud: true, canal: true },
  'interface': { nom: 'ME Interface (plaque)', noeud: true, canal: true },
  'terminal': { nom: 'ME Terminal', noeud: true, canal: true },
  'level-emitter': { nom: 'ME Level Emitter', noeud: true, canal: true },
};

// A : réseau principal. P : réseau porteur P2P. B : sous-réseau. Un réseau = une couleur de câble.
export const reseaux = {
  A: { nom: '', couleur: 'Cyan', css: 'principal' },
  P: { nom: ' du réseau porteur', couleur: 'Yellow', css: 'porteur' },
  B: { nom: ' du sous-réseau', couleur: 'Lime', css: 'sous-reseau' },
  // Second sous-réseau, puis conduits : câble EU et tuyau, sans lien avec AE2.
  R: { nom: ' du second sous-réseau', couleur: 'Magenta', css: 'second' },
  eu: { nom: '', couleur: 'Eu', css: 'eu', conduit: true },
  fluide: { nom: '', couleur: 'Fluide', css: 'fluide', conduit: true },
};

// Directions : o/e = colonnes, n/s = lignes, h/b = étages.
export const directions = {
  e: [1, 0, 0], o: [-1, 0, 0], h: [0, 1, 0], b: [0, -1, 0], s: [0, 0, 1], n: [0, 0, -1],
};

// Symboles communs. Un schéma peut en ajouter dans sa clé « symboles ».
// Écriture : objet[:direction][@réseau][+pièce:direction]…
export const symboles = {
  C: 'controleur', X: 'controleur-coupe', D: 'dense', S: 'smart',
  E: 'energy-acceptor', B: 'energy-cell', M: 'drive', I: 'interface', A: 'assembleur',
  p: 'smart@P', b: 'smart@B', r: 'smart@R', e: 'cable-eu', f: 'tuyau', T: 'tank', V: 'coffre', G: 'machine', '#': 'casing' };
export const VIDE = '.';

// Texture de face, pour la légende et le plan.
const faces = {
  drive: 'drive-face', machine: 'machine-face', 'controleur-multibloc': 'multibloc-face',
  'level-maintainer': 'level-maintainer-face', coffre: 'coffre-face' };
const facesPieces = { 'storage-bus-fluide': 'storage-bus', 'export-bus-fluide': 'export-bus', p2p: 'p2p-face', interface: 'interface-plaque' };
export const textureDe = (objet) => faces[objet] ?? objet;
export const texturePiece = (piece) => facesPieces[piece] ?? piece;
