// Construit public/textures/ae2.png et src/data/atlas.json à partir des textures d'AE2 (CC BY-NC-SA 3.0).
// Les machines GregTech, les casings et les coffres sont dessinés ici : aucune texture GregTech n'est reprise.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';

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

// Dessins originaux pour ce qui n'est pas AE2.
const acier = r(0, 0, 16, 16, '#8b9299') + r(0, 0, 16, 1, '#aab1b7') + r(0, 0, 1, 16, '#aab1b7') + r(0, 15, 16, 1, '#5d646a') + r(15, 0, 1, 16, '#5d646a');
const vis = [[2, 2], [13, 2], [2, 13], [13, 13]].map(([x, y]) => r(x, y, 1, 1, '#4d5358')).join('');
t['machine-cote'] = await dessin(acier + vis);
t['machine-face'] = await dessin(acier + vis + r(4, 4, 8, 6, '#1d2a30') + r(5, 5, 6, 4, '#4fb3cf') + r(5, 11, 2, 2, '#6fbf73') + r(9, 11, 2, 2, '#e0b341'));
const plaque = r(0, 0, 16, 16, '#6c7780') + r(0, 0, 16, 1, '#87939c') + r(0, 0, 1, 16, '#87939c') + r(0, 15, 16, 1, '#48515a') + r(15, 0, 1, 16, '#48515a') + r(3, 3, 10, 10, '#5f6a73');
t.casing = await dessin(plaque + vis);
t['multibloc-face'] = await dessin(plaque + r(3, 3, 10, 7, '#14191d') + r(4, 4, 8, 5, '#d0763b') + r(4, 11, 8, 2, '#6fbf73'));
const hatch = (c) => plaque + r(3, 3, 10, 10, '#23292e') + r(5, 5, 6, 6, c) + r(7, 7, 2, 2, '#ffffff');
t['hatch-me-sortie'] = await dessin(hatch('#b56bff'));
t['hatch-me-fluide'] = await dessin(hatch('#4a8dff'));
t['hatch-me-entree'] = await dessin(hatch('#58c26a'));
t['hatch-me-craft'] = await dessin(hatch('#e0b341'));
t['coffre-cote'] = await dessin(r(0, 0, 16, 16, '#5b6b78') + r(1, 1, 14, 14, '#74889a') + r(1, 7, 14, 1, '#465460'));
t['coffre-face'] = await dessin(r(0, 0, 16, 16, '#5b6b78') + r(1, 1, 14, 14, '#74889a') + r(3, 3, 10, 10, '#1d2a30') + r(5, 5, 6, 5, '#c79a5b') + r(5, 11, 6, 1, '#6fbf73'));

t.tank = await dessin(r(0, 0, 16, 16, '#5b6b78') + r(1, 1, 14, 14, '#74889a') + r(3, 2, 10, 12, '#1d2a30') + r(4, 6, 8, 7, '#3f8fd6') + r(4, 6, 8, 1, '#8cc4f2'));
t.coil = await dessin(r(0, 0, 16, 16, '#6b4a35') + [1, 5, 9, 13].map((y) => r(0, y, 16, 2, '#d98a4e') + r(0, y + 2, 16, 1, '#a8602f')).join(''));
const eclair = r(8, 3, 2, 3, '#ffe14d') + r(6, 6, 4, 2, '#ffe14d') + r(6, 8, 2, 4, '#ffe14d');
t.batterie = await dessin(acier + vis + r(4, 3, 8, 10, '#1d2a30') + [4, 6, 8, 10].map((y) => r(5, y, 6, 1, '#6fbf73')).join(''));
t.transformateur = await dessin(acier + vis + r(3, 3, 4, 10, '#b5603a') + r(9, 5, 4, 6, '#e0b341') + r(7, 7, 2, 2, '#4d5358'));
t.generateur = await dessin(acier + vis + r(4, 2, 8, 11, '#1d2a30') + eclair);
t.muffler = await dessin(plaque + r(3, 3, 10, 10, '#14191d') + [4, 7, 10].map((y) => r(4, y, 8, 1, '#8b9299')).join(''));
t.maintenance = await dessin(plaque + r(3, 3, 10, 10, '#23292e') + r(7, 4, 2, 8, '#e5786d') + r(5, 4, 6, 2, '#e5786d'));
t['hatch-energie'] = await dessin(plaque + r(3, 2, 10, 11, '#23292e') + eclair);
t['hatch-entree-fluide'] = await dessin(hatch('#3f8fd6') + r(7, 5, 2, 6, '#23292e'));
t['hatch-sortie-fluide'] = await dessin(hatch('#3f8fd6') + r(5, 7, 6, 2, '#23292e'));
t['bus-entree'] = await dessin(hatch('#c79a5b') + r(7, 5, 2, 6, '#23292e'));
t['bus-sortie'] = await dessin(hatch('#c79a5b') + r(5, 7, 6, 2, '#23292e'));
for (const [n, a, b, c] of [['Eu', '#1c1c20', '#3a3a42', '#c8452f'], ['Fluide', '#8a5a2b', '#c08a4a', '#e6b878']]) {
  t[`smart-${n}-0`] = await dessin(r(0, 0, 16, 16, a) + r(0, 6, 16, 4, b) + r(0, 7, 16, 1, c));
  t[`coeur-smart-${n}`] = await dessin(r(0, 0, 16, 16, a) + r(6, 6, 4, 4, c));
}

const vitre = r(0, 0, 16, 16, '#a9d3df') + r(1, 1, 14, 14, '#c9e8f0') + [[3, 8], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3], [8, 12], [9, 11], [10, 10], [11, 9], [12, 8]].map(([x, y]) => r(x, y, 2, 1, '#f4fcff')).join('');
t.verre = await dessin(vitre + r(0, 0, 16, 1, '#7fa9b6') + r(0, 15, 16, 1, '#7fa9b6') + r(0, 0, 1, 16, '#7fa9b6') + r(15, 0, 1, 16, '#7fa9b6'));
const diagonales = Array.from({ length: 12 }, (_, i) => r(i + 2, i + 2, 2, 1, '#9aa5ad') + r(12 - i, i + 2, 2, 1, '#9aa5ad')).join('');
t.cadre = await dessin(r(0, 0, 16, 16, '#1b2126') + diagonales + r(0, 0, 16, 2, '#9aa5ad') + r(0, 14, 16, 2, '#7b868e') + r(0, 0, 2, 16, '#9aa5ad') + r(14, 0, 2, 16, '#7b868e'));
t.pierre = await dessin(r(0, 0, 16, 16, '#77736c') + r(1, 1, 14, 14, '#8d8980') + r(3, 3, 10, 10, '#a09b90') + r(6, 6, 4, 4, '#6b665d'));

const noms = Object.keys(t);
const cote = Math.ceil(Math.sqrt(noms.length));
mkdirSync(`${R}public/textures`, { recursive: true });
await sharp({ create: { width: cote * N, height: Math.ceil(noms.length / cote) * N, channels: 4, background: '#00000000' } })
  .composite(noms.map((n, i) => ({ input: t[n], left: (i % cote) * N, top: Math.floor(i / cote) * N })))
  .png({ palette: true }).toFile(`${R}public/textures/ae2.png`);
writeFileSync(`${R}src/data/atlas.json`, JSON.stringify({ colonnes: cote, lignes: Math.ceil(noms.length / cote), cases: Object.fromEntries(noms.map((n, i) => [n, i])) }) + '\n');
console.log(`${noms.length} textures, atlas ${cote * N} px`);
