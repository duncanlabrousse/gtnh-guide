// Construit public/textures/blocs.png et src/data/atlas.json à partir des textures des mods.
// N'y mettre que des mods dont la licence permet la reprise : la liste est sur la page « Sources et licences ».
// Thaumcraft, Witchery et Minecraft sont fermés : textures d'addons libres, sinon dessins de ce fichier.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';
import { modeleDe, texturesDuModele, parObjet } from '../src/data/textures-blocs.mjs';
import { schemas } from '../src/data/tout.mjs';
import { lireVue } from '../src/lib/vue.mjs';

const R = new URL('../', import.meta.url).pathname;
const AE = `${R}sources/2.9.3/Applied-Energistics-2-Unofficial/src/main/resources/assets/appliedenergistics2/textures/blocks/`;
const FC = `${R}sources/2.9.3/AE2FluidCraft-Rework/src/main/resources/assets/ae2fc/textures/blocks/`;
if (!existsSync(AE)) throw new Error('Sources absentes : lance d’abord bash setup-sources.sh');
const N = 64;

// noir et blanc : les deux séries de traits, d'après ColorUtils (AE2). eteint : choix du site, pour la lisibilité.
const couleurs = {
  Cyan: { noir: '#2f9ba5', blanc: '#e6fbff', bord: '#2f9ba5', eteint: '#1f5560' },
  Yellow: { noir: '#fff7aa', blanc: '#ffffe8', bord: '#d9a400', eteint: '#7a5a00' },
  Magenta: { noir: '#ff78ff', blanc: '#ffe8ff', bord: '#a03cb0', eteint: '#5c1f66' },
  Lime: { noir: '#7cff4a', blanc: '#e7f7d7', bord: '#3b9c2c', eteint: '#24591c' },
};

/** Première image d'une texture (les animées sont en bande verticale), agrandie à 64 px sans lissage. */
const lire = async (f) => {
  const m = await sharp(f).metadata();
  return sharp(f).extract({ left: 0, top: 0, width: m.width, height: Math.min(m.width, m.height) })
    .resize(N, N, { kernel: 'nearest' }).ensureAlpha().png().toBuffer();
};
const fond = (c) => sharp({ create: { width: N, height: N, channels: 4, background: c } }).png().toBuffer();
const empiler = async (base, ...sur) => sharp(base).composite(sur.map((input) => ({ input }))).png().toBuffer();
const dessin = (corps) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 16 16" shape-rendering="crispEdges">${corps}</svg>`)).ensureAlpha().png().toBuffer();
const r = (x, y, l, h, c) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}"/>`;
const ae = (n) => lire(`${AE}${n}.png`);

const t = {};
// Contrôleur alimenté : texture de base et lumières superposées.
t.controleur = await empiler(await fond('#15151c'), await ae('BlockControllerPowered'), await ae('BlockControllerLights'));
t['controleur-colonne'] = await empiler(await fond('#15151c'), await ae('BlockControllerColumnPowered'), await ae('BlockControllerColumnLights'));
t['controleur-coupe'] = await sharp(await ae('BlockControllerInsideA')).linear([1, 0.32, 0.28, 1], [0, 0, 0, 0]).png().toBuffer();
t['drive-haut'] = await ae('BlockDrive');
t['drive-bas'] = await ae('BlockDriveBottom');
t['drive-cote'] = await ae('BlockDriveSide');
const cellules = [2, 4, 6, 8, 10].flatMap((y) => [3, 9].map((x) => r(x, y + 1, 4, 1, '#6f8fa8') + r(x + 3, y + 1, 1, 1, '#6cff6c'))).join('');
t['drive-face'] = await empiler(await dessin(r(0, 0, 16, 16, '#17171b') + cellules), await ae('BlockDriveFront'));
t.interface = await ae('BlockInterface');
t['energy-acceptor'] = await ae('BlockEnergyAcceptor');
t['energy-cell'] = await ae('BlockEnergyCell7');
t['dense-energy-cell'] = await ae('BlockDenseEnergyCell7');
t.assembleur = await empiler(await ae('BlockMolecularAssembler'), await ae('BlockMolecularAssemblerLights'));
t['cpu-stockage'] = await ae('BlockCraftingStorage64k');
t['cpu-coprocesseur'] = await ae('BlockCraftingAccelerator');
t['cpu-moniteur'] = await ae('BlockCraftingMonitor');
t['cpu-unite'] = await ae('BlockCraftingUnit');
t['quantum-ring'] = await ae('BlockQuantumRing');
t['quantum-link'] = await empiler(await fond('#1b1b26'), await ae('BlockQuantumLinkChamber'));
t['wireless-connector'] = await empiler(await fond('#26262e'), await lire(`${AE}Wireless/BlockWirelessConnectorOnCyan.png`));
t['level-maintainer'] = await lire(`${FC}level_maintainer.png`);
t['level-maintainer-face'] = await empiler(await fond('#2a2a30'), await lire(`${FC}level_maintainerFront.png`));

// Pièces.
t['piece-cote'] = await ae('PartTunnelSides');
t['bus-cote'] = await ae('PartStorageSides');
t['bus-dos'] = await ae('PartStorageBack');
t['p2p-face'] = await empiler(await fond('#e8dfd6'), await ae('ItemPart.P2PTunnel2'), await ae('ItemPart.P2PTunnel'));
t.fibre = await dessin(r(0, 0, 16, 16, '#f4eee9') + [1, 5, 9, 13].map((x) => r(x, 0, 1, 16, '#d8c9c4')).join(''));
for (const [n, f] of [['storage-bus', 'StorageBus'], ['import-bus', 'ImportBus'], ['export-bus', 'ExportBus'], ['interface-plaque', 'Interface']]) t[n] = await ae(`ItemPart.${f}`);
t.terminal = await empiler(await dessin(r(0, 0, 16, 16, '#20303a') + [4, 6, 8, 10].map((y) => r(4, y, 8, 1, '#7fd4ea')).join('')), await ae('ItemPart.Terminal'));
t['emetteur-tige'] = await dessin(r(0, 0, 16, 16, '#9a9a9a'));
t['level-emitter'] = await empiler(await fond('#3a4148'), await ae('ItemPart.LevelEmitterOn'));
t['emetteur-tete'] = await dessin(r(0, 0, 16, 16, '#ff3b2f'));

// Câbles : profil d'AE2, puis un trait allumé par canal (ou par lot de 4 canaux en dense).
for (const [nom, c] of Object.entries(couleurs)) {
  const teinter = async (f, teinte) => {
    const { data, info } = await sharp(await ae(f)).raw().toBuffer({ resolveWithObject: true });
    const [tr, tv, tb] = [1, 3, 5].map((i) => parseInt(teinte.slice(i, i + 2), 16) / 255);
    for (let i = 0; i < data.length; i += 4) { data[i] *= tr; data[i + 1] *= tv; data[i + 2] *= tb; }
    return sharp(data, { raw: info }).png().toBuffer();
  };
  const smart = await ae(`MESmart_${nom}`);
  // Bande horizontale : la colonne de gauche de la texture, répétée le long du câble.
  const bande = await sharp(await sharp(smart).extract({ left: 0, top: 0, width: 4, height: N }).png().toBuffer()).resize(N, N, { fit: 'fill', kernel: 'nearest' }).png().toBuffer();
  const denseSrc = await ae(`MEDense_${nom}`);
  const bandeDense = await sharp(await sharp(denseSrc).extract({ left: 32, top: 0, width: 4, height: N }).png().toBuffer()).resize(N, N, { fit: 'fill', kernel: 'nearest' }).png().toBuffer();
  t[`coeur-smart-${nom}`] = await empiler(await fond(c.bord), await ae(`MECovered_${nom}`));
  t[`coeur-dense-${nom}`] = denseSrc;
  for (let n = 0; n <= 8; n++) {
    // Les lignes de la partie gauche de MECableSmart, étirées sur toute la longueur.
    const ligne = async (f, teinte) => sharp(await sharp(await teinter(f, teinte)).extract({ left: 0, top: 0, width: 4, height: N }).png().toBuffer()).resize(N, N, { fit: 'fill', kernel: 'nearest' }).png().toBuffer();
    const eteint = [await ligne('MECableSmart04', c.eteint), await ligne('MECableSmart14', c.eteint)];
    const allume = [];
    if (n) allume.push(await ligne(`MECableSmart0${Math.min(n, 4)}`, c.noir));
    if (n > 4) allume.push(await ligne(`MECableSmart1${n - 4}`, c.blanc));
    t[`smart-${nom}-${n}`] = await empiler(await fond(c.bord), bande, ...eteint, ...allume);
    t[`dense-${nom}-${n}`] = await empiler(bandeDense, ...eteint, ...allume);
  }
}

// Câble EU et tuyau : dessins, car leur forme dépend de la matière.
for (const [n, a, b, c] of [['Eu', '#1c1c20', '#3a3a42', '#c8452f'], ['Fluide', '#8a5a2b', '#c08a4a', '#e6b878']]) {
  t[`smart-${n}-0`] = await dessin(r(0, 0, 16, 16, a) + r(0, 6, 16, 4, b) + r(0, 7, 16, 1, c));
  t[`coeur-smart-${n}`] = await dessin(r(0, 0, 16, 16, a) + r(6, 6, 4, 4, c));
}


// Dessins de ce site, pour ce qui n'a pas de texture libre. Bruit fixe : le résultat est le même à chaque passage.
const grain = (couleurs, graine, taille = 1) => {
  let n = graine;
  const tirer = () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };
  let s = '';
  for (let y = 0; y < 16; y += taille) for (let x = 0; x < 16; x += taille) s += r(x, y, taille, taille, couleurs[Math.floor(tirer() * couleurs.length)]);
  return s;
};
const cadre = (c, e = 1) => r(0, 0, 16, e, c) + r(0, 16 - e, 16, e, c) + r(0, 0, e, 16, c) + r(16 - e, 0, e, 16, c);
const lignesBrique = (c) => [3, 7, 11, 15].map((y, i) => r(0, y, 16, 1, c) + r(i % 2 ? 3 : 7, y - 3, 1, 3, c) + r(i % 2 ? 11 : 15, y - 3, 1, 3, c)).join('');
const terre = grain(['#7d5a3c', '#8a6544', '#6d4d32', '#93704e'], 7);
const herbe = grain(['#5f9a3e', '#6dab48', '#548a36', '#78b553'], 21);
const pierre = grain(['#7f7f7f', '#868686', '#777777', '#8c8c8c'], 5);
const planches = grain(['#b08a55', '#a98350', '#b7915c'], 11, 1) + [3, 7, 11, 15].map((y) => r(0, y, 16, 1, '#7d5f38')).join('') + r(4, 0, 1, 3, '#7d5f38') + r(11, 4, 1, 3, '#7d5f38') + r(6, 8, 1, 3, '#7d5f38') + r(13, 12, 1, 3, '#7d5f38');
const fonte = grain(['#2f3136', '#34373c', '#2b2d31'], 9) + cadre('#494d54') + [[2, 2], [13, 2], [2, 13], [13, 13]].map(([x, y]) => r(x, y, 1, 1, '#6c717a')).join('');
const dessins = {
  terre, herbe, pierre, planches, fonte,
  'herbe-cote': terre + herbe.match(/<rect[^>]*>/g).slice(0, 48).join('') + [1, 4, 5, 9, 12, 14].map((x) => r(x, 3, 1, 2, '#5f9a3e')).join(''),
  labour: grain(['#5b3f28', '#664830', '#523823'], 13) + [2, 6, 10, 14].map((x) => r(x, 0, 1, 16, '#3f2b1b')).join(''),
  'sable-ames': grain(['#54402f', '#5f4a38', '#483627', '#6a5442'], 17) + r(3, 4, 2, 2, '#33261b') + r(9, 3, 2, 2, '#33261b') + r(5, 9, 4, 2, '#33261b') + r(12, 10, 2, 3, '#33261b'),
  'pierre-lumineuse': grain(['#c79a4b', '#f3d489', '#a87c38', '#ffeeb4', '#dcb264'], 19),
  ecorce: grain(['#6a5233', '#5d472c', '#755c3b'], 23) + [2, 5, 9, 13].map((x) => r(x, 0, 1, 16, '#47351f')).join(''),
  cernes: r(0, 0, 16, 16, '#5d472c') + r(1, 1, 14, 14, '#b7915c') + r(3, 3, 10, 10, '#8f6d40') + r(4, 4, 8, 8, '#b7915c') + r(6, 6, 4, 4, '#8f6d40') + r(7, 7, 2, 2, '#b7915c'),
  'briques-pierre': pierre + lignesBrique('#5c5c5c'),
  brique: grain(['#9a5b49', '#a26350', '#8f5342'], 29) + lignesBrique('#b9a79a'),
  eau: grain(['#2f62c4', '#3a70d2', '#3469cb'], 31, 2) + r(2, 3, 5, 1, '#79a4ec') + r(9, 8, 5, 1, '#79a4ec') + r(4, 12, 4, 1, '#79a4ec'),
  'os-noir': grain(['#2b2b2d', '#333336', '#242426'], 37),
  'crane-noir': grain(['#2b2b2d', '#333336', '#242426'], 37) + r(5, 10, 2, 2, '#0a0a0a') + r(9, 10, 2, 2, '#0a0a0a') + r(7, 12, 2, 1, '#0a0a0a') + r(5, 14, 6, 1, '#0a0a0a'),
  balise: r(2, 13, 12, 3, '#1d1530') + r(4, 4, 8, 8, '#7fe8e0') + r(5, 5, 6, 6, '#c8fff9') + cadre('#bfe6ea'),
  pique: r(0, 0, 16, 16, '#8fe5df') + [1, 5, 9, 13].map((x) => r(x, 0, 1, 16, '#d5fffb') + r(x + 2, 0, 1, 16, '#4fb7b0')).join(''),
  porte: r(0, 0, 16, 16, '#6e757c') + cadre('#9aa3ab') + r(3, 3, 10, 5, '#2a333a') + r(3, 10, 10, 1, '#4d545a') + r(12, 11, 2, 2, '#d9b34a'),
  cage: cadre('#3a5560', 2) + [5, 10].map((x) => r(x, 0, 1, 16, '#3a5560') + r(0, x, 16, 1, '#3a5560')).join('') + r(7, 7, 2, 2, '#e0662d'),
  ecran: r(0, 0, 16, 16, '#3a3d42') + r(1, 1, 14, 14, '#0c1210') + [3, 5, 7, 9].map((y, i) => r(3, y, [8, 5, 9, 4][i], 1, '#5fe08a')).join('') + r(3, 11, 1, 1, '#d8ffe5'),
  'plaque-terra': r(0, 0, 16, 16, '#3c5a9a') + r(1, 1, 14, 14, '#5f86cf') + r(4, 4, 8, 8, '#3fae5a') + r(6, 6, 4, 4, '#9be8a4'),
  'verre-warded': cadre('#8a7bb0') + r(2, 2, 3, 1, '#d9cdf5') + r(2, 2, 1, 3, '#d9cdf5') + r(11, 13, 3, 1, '#b9a8e0') + r(13, 11, 1, 3, '#b9a8e0') + r(7, 7, 2, 2, '#b9a8e0'),
  bocal: r(3, 2, 10, 14, '#b4d3e6') + r(4, 4, 8, 11, '#cfe5f1'),
  griffe: r(3, 3, 10, 10, '#241c33') + r(5, 5, 6, 6, '#7e4fc0') + r(7, 7, 2, 2, '#efdcff') + r(4, 4, 2, 2, '#c9a24a') + r(10, 4, 2, 2, '#c9a24a') + r(4, 10, 2, 2, '#c9a24a') + r(10, 10, 2, 2, '#c9a24a'),
  foyer: r(3, 6, 10, 8, '#0f0d0e') + r(3, 5, 10, 1, '#8a7f73') + r(4, 11, 2, 3, '#e8792b') + r(6, 9, 2, 5, '#f6b03a') + r(8, 10, 2, 4, '#e8792b') + r(10, 12, 2, 2, '#f6b03a'),
  alambic: grain(['#a87f3a', '#b58a42', '#9b7433'], 41) + r(0, 2, 16, 1, '#6d4f1f') + r(0, 12, 16, 1, '#6d4f1f') + r(6, 5, 4, 5, '#4a2f6e') + r(7, 6, 2, 3, '#a56be0'),
  tampon: grain(['#8f6c33', '#9a763b', '#85632d'], 43) + cadre('#5b431c', 2) + r(5, 5, 6, 6, '#3a2559') + r(6, 6, 4, 4, '#9b6ad6'),
  noeud: r(0, 0, 16, 16, '#b98cf0') + r(3, 3, 10, 10, '#dcc4ff') + r(6, 6, 4, 4, '#ffffff'),
  cire: grain(['#efe3c4', '#e6d8b5', '#f5ecd4'], 47),
  'autel-cote': pierre + r(0, 0, 16, 2, '#6b4a2c') + r(0, 14, 16, 2, '#5a5a5a') + r(3, 5, 1, 6, '#4b7a3a') + r(7, 4, 2, 8, '#4b7a3a') + r(12, 5, 1, 6, '#4b7a3a'),
  'autel-haut': planches + r(2, 2, 12, 12, '#3d2a52') + r(3, 3, 10, 10, '#553a73') + r(7, 4, 2, 8, '#d8c07a') + r(4, 7, 8, 2, '#d8c07a'),
};

// Dossiers des mods. Une texture s'écrit « source:chemin ».
const S2 = `${R}sources/2.9.3/`;
const GT = `${S2}GT5-Unofficial/src/main/resources/assets/`;
const mod = (depot, id) => `${S2}${depot}/src/main/resources/assets/${id}/textures/blocks/`;
const dossiers = {
  gt: `${GT}gregtech/textures/blocks/iconsets/`, ic: `${GT}gregtech/textures/blocks/icons/`, bm: `${GT}gregtech/textures/blocks/basicmachines/`,
  mi: `${GT}gregtech/textures/blocks/materialicons/`, pp: `${GT}miscutils/textures/blocks/TileEntities/`, pf: `${GT}miscutils/textures/blocks/iconsets/controllerFaces/`,
  gg: `${GT}goodgenerator/textures/blocks/`, bw: `${GT}bartworks/textures/blocks/`, kk: `${GT}kekztech/textures/blocks/`,
  fo: mod('ForestryMC', 'forestry'), cr: mod('CropsNH', 'cropsnh'), oc: mod('OpenComputers', 'opencomputers'), vm: mod('VendingMachine', 'vendingmachine'),
  bm2: mod('BloodMagic', 'alchemicalwizardry'), nc: mod('NewHorizonsCoreMod', 'dreamcraft'), en: mod('ThaumicEnergistics', 'thaumicenergistics'),
  ar: mod('ThaumicBoots', 'thaumicboots'), ga: mod('Gadomancy', 'gadomancy'),
  la: `${GT}gtnhlanth/textures/blocks/`, ae: AE,
  ch: `${R}sources/textures/Chisel/src/main/resources/assets/chisel/textures/blocks/`,
};
async function couche(ecrit) {
  const [, source, fichier, teinte] = /^(\w+):([^*]+)(?:\*#(\w{6}))?$/.exec(ecrit);
  if (source === 'd') {
    if (!dessins[fichier]) throw new Error(`dessin absent : ${fichier}`);
    return dessin(dessins[fichier]);
  }
  const f = `${dossiers[source]}${fichier}.png`;
  if (!existsSync(f)) throw new Error(`texture absente : ${f}`);
  const image = await lire(f);
  if (!teinte) return image;
  const k = [0, 2, 4].map((i) => parseInt(teinte.slice(i, i + 2), 16) / 255);
  return sharp(image).linear([...k, 1], [0, 0, 0, 0]).png().toBuffer();
}

const modeles = new Set(Object.keys(parObjet).map((o) => modeleDe('', o)));
for (const schema of Object.values(schemas)) for (const vue of schema.vues) {
  for (const c of lireVue(schema, vue).values()) if (modeleDe(c.def.nom, c.objet)) modeles.add(modeleDe(c.def.nom, c.objet));
}
for (const pile of new Set([...modeles].flatMap(texturesDuModele))) {
  const [bas, ...sur] = await Promise.all(pile.split('+').map(couche));
  t[pile] = await empiler(bas, ...sur);
}

const noms = Object.keys(t);
const cote = Math.ceil(Math.sqrt(noms.length));
mkdirSync(`${R}public/textures`, { recursive: true });
await sharp({ create: { width: cote * N, height: Math.ceil(noms.length / cote) * N, channels: 4, background: '#00000000' } })
  .composite(noms.map((n, i) => ({ input: t[n], left: (i % cote) * N, top: Math.floor(i / cote) * N })))
  .png({ compressionLevel: 9 }).toFile(`${R}public/textures/blocs.png`);
writeFileSync(`${R}src/data/atlas.json`, JSON.stringify({ colonnes: cote, lignes: Math.ceil(noms.length / cote), cases: Object.fromEntries(noms.map((n, i) => [n, i])) }) + '\n');
console.log(`${noms.length} textures, atlas ${cote * N} px`);
