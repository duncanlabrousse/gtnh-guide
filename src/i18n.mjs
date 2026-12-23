// Textes des composants et traductions des données. Le français est la langue d'origine.
// src/data/en/<page>.json : { "faits": { "C01": "…" }, "textes": { "texte français d'un schéma": "…" } }
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dossier = join(process.cwd(), 'src/data/en');
export const anglais = { faits: {}, textes: {} };
for (const f of existsSync(dossier) ? readdirSync(dossier).filter((f) => f.endsWith('.json')).sort() : []) {
  const j = JSON.parse(readFileSync(join(dossier, f), 'utf8'));
  Object.assign(anglais.faits, j.faits);
  // Une même phrase peut venir de plusieurs schémas : la clé reste propre à son fichier.
  for (const [fr, en] of Object.entries(j.textes ?? {})) anglais.textes[`${f}|${fr}`] = en;
}

/** Fait d'une source dans la langue de la page. Sans traduction, le français. */
export const fait = (lang, id, source) => (lang === 'en' && anglais.faits[id]) || source.fait;
/** Copie d'un schéma avec ses textes traduits. */
export function traduireSchema(lang, schema, fichier) {
  if (lang !== 'en') return schema;
  const t = (s) => anglais.textes[`${fichier}|${s}`] || s;
  return {
    ...schema,
    alt: t(schema.alt),
    noms: schema.noms && Object.fromEntries(Object.entries(schema.noms).map(([k, v]) => [k, t(v)])),
    vues: schema.vues.map((v) => ({ ...v, titre: t(v.titre), etiquettes: v.etiquettes?.map((e) => ({ ...e, texte: t(e.texte) })) })),
  };
}
export function traduireFlux(lang, f, fichier) {
  if (lang !== 'en') return f;
  const t = (s) => s && (anglais.textes[`${fichier}|${s}`] || s);
  return {
    ...f, titre: t(f.titre), alt: t(f.alt),
    noeuds: Object.fromEntries(Object.entries(f.noeuds).map(([k, n]) => [k, { ...n, t: t(n.t), s: t(n.s) }])),
    liens: f.liens.map(([a, b, x, g]) => [a, b, t(x), g]),
  };
}
/** Textes d'un schéma à traduire. */
export const textesDe = (schema) => [...new Set([
  schema.alt, ...Object.values(schema.noms ?? {}), ...schema.vues.flatMap((v) => [v.titre, ...(v.etiquettes ?? []).map((e) => e.texte)]),
].filter(Boolean))];

const mots = {
  fr: {
    conseil: 'conseil', avisJoueur: 'Avis de joueur, pas un fait vérifié dans le code', recommande: 'Recommandé', aEviter: 'À éviter',
    aide: 'Glisse pour tourner. Vise un bloc pour voir son nom.', vue3d: 'Vue 3D : flèches du clavier pour tourner.',
    agrandir: 'Agrandir', reduire: 'Réduire', dessus: 'Dessus', recentrer: 'Recentrer', etages: 'Étages', tous: 'Tous', plan: 'Plan par étage',
    etage: (n) => `Étage ${n}`, jusqua: (n) => `1 à ${n}`, canaux: (n, max) => ` : ${n} canaux sur ${max}`,
    code: 'Code et configuration', quetes: 'Livre de quêtes', guide: 'Guide AE2 en jeu', web: 'Tutoriels et wiki, à recouper',
    ligne: (f, n) => `${f}, ligne ${n}`, consulte: (d) => `consulté le ${d}`,
  },
  en: {
    conseil: 'tip', avisJoueur: 'A player’s opinion, not a fact checked in the code', recommande: 'Recommended', aEviter: 'Avoid',
    aide: 'Drag to rotate. Point at a block to see its name.', vue3d: '3D view: use the arrow keys to rotate.',
    agrandir: 'Zoom in', reduire: 'Zoom out', dessus: 'Top', recentrer: 'Reset', etages: 'Layers', tous: 'All', plan: 'Layer by layer',
    etage: (n) => `Layer ${n}`, jusqua: (n) => `1 to ${n}`, canaux: (n, max) => `: ${n} of ${max} channels`,
    code: 'Code and configuration', quetes: 'Quest book', guide: 'In-game AE2 guide', web: 'Tutorials and wiki, to cross-check',
    ligne: (f, n) => `${f}, line ${n}`, consulte: (d) => `accessed ${d}`,
  },
};
export const textes = (lang) => mots[lang === 'en' ? 'en' : 'fr'];

// Noms du catalogue (objets.mjs) qui ne sont pas déjà en anglais.
const catalogue = {
  'ME Controller désactivé': 'Disabled ME Controller', 'Machine GregTech': 'GregTech machine', 'Casing du multibloc': 'Multiblock casing',
  'Contrôleur du multibloc': 'Multiblock controller', 'Câble EU': 'EU cable', 'Générateur': 'Generator', 'Verre': 'Glass', 'Bloc de pierre taillée': 'Cut stone block', 'ME Interface (plaque)': 'ME Interface (panel)',
  ' du réseau porteur': ' (carrier network)', ' du sous-réseau': ' (subnet)', ' du second sous-réseau': ' (second subnet)',
};
export const nomAnglais = (lang, nom) => {
  if (lang !== 'en') return nom;
  for (const [fr, en] of Object.entries(catalogue)) if (nom === fr) return en;
  const fin = [' du réseau porteur', ' du second sous-réseau', ' du sous-réseau'].find((s) => nom.endsWith(s));
  return fin ? nomAnglais(lang, nom.slice(0, -fin.length)) + catalogue[fin] : nom;
};
