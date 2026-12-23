// Correspondance entre un dépôt cité, son dossier dans sources/ et son URL au tag exact.
const GH = 'https://github.com/GTNewHorizons';
export const depots = {
  ae2: {
    nom: 'AE2',
    tag: 'rv3-beta-1104-GTNH',
    dossier: '2.9.3/Applied-Energistics-2-Unofficial',
    url: `${GH}/Applied-Energistics-2-Unofficial/blob/rv3-beta-1104-GTNH`,
  },
  ae2fc: {
    nom: 'AE2FluidCraft',
    tag: '1.6.3-gtnh',
    dossier: '2.9.3/AE2FluidCraft-Rework',
    url: `${GH}/AE2FluidCraft-Rework/blob/1.6.3-gtnh`,
  },
  gt5u: {
    nom: 'GT5-Unofficial',
    tag: '5.09.54.279',
    dossier: '2.9.3/GT5-Unofficial',
    url: `${GH}/GT5-Unofficial/blob/5.09.54.279`,
  },
  coremod: {
    nom: 'NewHorizonsCoreMod',
    tag: '2.9.108',
    dossier: '2.9.3/NewHorizonsCoreMod',
    url: `${GH}/NewHorizonsCoreMod/blob/2.9.108`,
  },
  cropsnh: {
    nom: 'CropsNH',
    tag: '2.0.143',
    dossier: '2.9.3/CropsNH',
    url: `${GH}/CropsNH/blob/2.0.143`,
  },
  pack: {
    nom: 'Modpack',
    tag: '2.9.3',
    dossier: '2.9.3/modpack',
    url: `${GH}/GT-New-Horizons-Modpack/blob/2.9.3`,
  },
  guide: {
    nom: 'Guide AE2 en jeu (GTNH-Translations)',
    tag: 'master',
    dossier: 'GTNH-Translations',
    url: `${GH}/GTNH-Translations/blob/master`,
  },
};
