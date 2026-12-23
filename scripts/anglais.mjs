// Traduction anglaise d'une page. La page anglaise suit la française ligne à ligne.
//   npm run anglais -- preparer lignes/rutile   crée src/data/en/rutile.json, à remplir (garde ce qui est déjà traduit)
//   npm run anglais -- lignes/rutile            contrôle la page anglaise
//   npm run anglais                             contrôle toutes les pages
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { nomDonnees } from './noms.mjs';
import { compile } from '@mdx-js/mdx';
import { textesDe } from '../src/i18n.mjs';
import { textesFlux } from '../src/lib/flux.mjs';

const json = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {});
const preparer = process.argv[2] === 'preparer';
const choix = process.argv[preparer ? 3 : 2];
const chiffres = (s) => [...s.replace(/\b(I{1,3}|IV|VI{0,3}|IX|X)\b/g, '')].filter((c) => /\d/.test(c)).sort().join('');
const liste = (s, re) => [...s.matchAll(re)].map((m) => m[1]).sort().join(' ');

function attendu(nom) {
  const faits = Object.fromEntries(Object.entries(json(`src/data/sources/${nom}.json`)).map(([id, s]) => [id, s.fait]));
  const textes = [...Object.values(json(`src/data/schemas/${nom}.json`)).flatMap(textesDe), ...Object.values(json(`src/data/flux/${nom}.json`)).flatMap(textesFlux)];
  return { faits, textes: Object.fromEntries(textes.map((t) => [t, t])) };
}

function donnees(nom) {
  const erreurs = [];
  const a = attendu(nom);
  const en = json(`src/data/en/${nom}.json`);
  for (const genre of ['faits', 'textes']) {
    for (const [cle, fr] of Object.entries(a[genre])) {
      const t = en[genre]?.[cle];
      if (!t) erreurs.push(`${genre} : « ${cle} » à traduire`);
      else if (chiffres(t) !== chiffres(fr)) erreurs.push(`${genre} ${cle} : chiffres différents\n    fr ${fr}\n    en ${t}`);
      else if (/—/.test(t)) erreurs.push(`${genre} ${cle} : tiret cadratin`);
    }
    for (const cle of Object.keys(en[genre] ?? {})) if (!(cle in a[genre])) erreurs.push(`${genre} : « ${cle} » n'existe plus en français`);
  }
  return erreurs;
}

async function page(chemin) {
  const erreurs = [];
  const fEn = `src/content/docs/en/${chemin}.mdx`;
  if (!existsSync(fEn)) return [`${fEn} manque`];
  const [fr, en] = [`src/content/docs/${chemin}.mdx`, fEn].map((f) => readFileSync(f, 'utf8'));
  try { await compile(en.replace(/^---[\s\S]*?\n---\n/, '')); } catch (e) { erreurs.push(`MDX : ${e.message}`); }
  const [lf, le] = [fr, en].map((t) => t.trimEnd().split('\n'));
  if (lf.length !== le.length) erreurs.push(`${lf.length} lignes en français, ${le.length} en anglais : garde une ligne pour une ligne`);
  let decalage = false;
  lf.forEach((f, i) => {
    const e = le[i] ?? '';
    if (decalage || /^import /.test(f)) return;
    const dire = (m) => erreurs.push(`ligne ${i + 1} : ${m}\n    fr ${f.slice(0, 160)}\n    en ${e.slice(0, 160)}`);
    const debut = (s) => /^\s*(#+|\||[-*] |\d+\. |:::|<\/?\w+|---)?/.exec(s)[0].trim();
    if (!f.trim() !== !e.trim() || debut(f) !== debut(e)) { decalage = true; return dire('structure différente, la suite n’est pas contrôlée'); }
    if (liste(f, /<Ref id="([^"]+)"/g) !== liste(e, /<Ref id="([^"]+)"/g)) dire('sources différentes');
    if (liste(f, /<(?:Schema|Flux) id="([^"]+)"/g) !== liste(e, /<(?:Schema|Flux) id="([^"]+)"/g)) dire('schéma différent');
    if ((f.match(/<Conseil \/>/g) ?? []).length !== (e.match(/<Conseil \/>/g) ?? []).length) dire('<Conseil /> différent');
    if ((f.match(/(?<!\\)\|/g) ?? []).length !== (e.match(/(?<!\\)\|/g) ?? []).length) dire('nombre de colonnes différent');
    const liens = (s) => liste(s, /(?:\]\(|href=")([^)"#]*)/g);
    const versAnglais = f.replace(/(\]\(|href=")\/(?!\/|textures\/)/g, '$1/en/');
    if (liens(versAnglais) !== liens(e)) dire('liens différents (préfixe /en/ attendu)');
    const nu = (s) => s.replace(/<Ref[^>]*>/g, '').replace(/(\]\(|href=")[^)"]*/g, '');
    if (chiffres(nu(f)) !== chiffres(nu(e))) dire('chiffres différents');
    if (/—/.test(e)) dire('tiret cadratin');
    if (/\d,\d{1,2}(?!\d)/.test(nu(e).replace(/\d,\d(?=[ ,]\d)/g, ''))) dire('virgule décimale à la française');
    if (/\d[   ]\d{3}(?!\d)/.test(nu(e))) dire('milliers à écrire avec une virgule');
    if (/(^|[ («])(le|les|des|une|est|dans|avec|pour|sur|tu|ton|ta)(?= )/i.test(nu(e).replace(/\*\*|`[^`]*`/g, ''))) dire('français restant ?');
  });
  return erreurs;
}

const nomsPages = readdirSync('src/content/docs', { recursive: true }).filter((f) => f.endsWith('.mdx') && !f.startsWith('en/')).map((f) => f.slice(0, -4));
if (preparer) {
  const nom = nomDonnees(choix);
  const a = attendu(nom);
  const deja = json(`src/data/en/${nom}.json`);
  const sortie = {};
  for (const g of ['faits', 'textes']) sortie[g] = Object.fromEntries(Object.keys(a[g]).map((k) => [k, deja[g]?.[k] ?? '']));
  writeFileSync(`src/data/en/${nom}.json`, JSON.stringify(sortie, null, 2) + '\n');
  console.log(`src/data/en/${nom}.json : ${Object.keys(sortie.faits).length} faits, ${Object.keys(sortie.textes).length} textes`);
} else {
  let total = 0;
  const noms = new Set([...nomsPages.map((p) => nomDonnees(p)), ...['sources', 'schemas'].flatMap((d) => readdirSync(`src/data/${d}`)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))]);
  for (const p of choix ? [choix].filter((c) => nomsPages.includes(c)) : nomsPages) {
    const e = await page(p);
    total += e.length;
    if (e.length) console.log(`${p}\n  ${e.join('\n  ')}`);
  }
  for (const n of choix ? [nomDonnees(choix)] : noms) {
    const e = donnees(n);
    total += e.length;
    if (e.length) console.log(`src/data/en/${n}.json\n  ${e.join('\n  ')}`);
  }
  console.log(total ? `${total} point(s) à reprendre` : `${choix ?? 'Toutes les pages'} : traduction complète`);
  process.exit(total ? 1 : 0);
}
