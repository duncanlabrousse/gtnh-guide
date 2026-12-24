import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import prefixerLiens from './scripts/base.mjs';

// Sous-dossier du site, par exemple BASE=/gtnh-guide sur GitHub Pages. Vide : le site est à la racine.
const base = process.env.BASE;

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:8087',
  base,
  // Anciennes adresses.
  redirects: Object.fromEntries(['', '/en'].map((l) => [`${l}/montages/ligne-titane`, `${base ?? ''}${l}/lignes/titane/`])),
  integrations: [
    // Listes à cocher mémorisées, sur toutes les pages.
    { name: 'coches', hooks: { 'astro:config:setup': ({ injectScript }) => injectScript('page', "import '/src/scripts/coches.js';") } },
    starlight({
      title: { fr: 'Guide GTNH', en: 'GTNH Guide' },
      logo: { src: './src/assets/logo.svg' },
      description: 'Tutoriels en français pour GregTech: New Horizons 2.9. Site non officiel.',
      locales: { root: { label: 'Français', lang: 'fr' }, en: { label: 'English', lang: 'en' } },
      customCss: ['./src/styles/guide.css'],
      // Thème sombre à la première visite ; le sélecteur de Starlight reste disponible.
      head: [
        {
          tag: 'script',
          content:
            "try{localStorage.getItem('starlight-theme')??localStorage.setItem('starlight-theme','dark')}catch{}",
        },
      ],
      // Les liens se vérifient sur la version sans préfixe.
      plugins: base ? [] : [starlightLinksValidator()],
      sidebar: [
        { label: 'Accueil', translations: { en: 'Home' }, link: '/' },
        {
          label: 'Méthode et bonnes pratiques',
          translations: { en: 'Method and good practice' },
          collapsed: true,
          items: [
            'methode/feuille-de-route',
            'methode/bonnes-pratiques',
            'methode/nei-et-quetes',
            'methode/organiser-sa-base',
            'methode/multiblocs',
            'methode/construire-vite',
            'methode/covers-et-redstone',
            'methode/automatiser',
            'methode/glossaire',
          ],
        },
        {
          label: 'Progression par phase', translations: { en: 'Progression by tier' },
          items: [
            'progression/age-de-pierre',
            'progression/steam',
            'progression/lv',
            'progression/mv',
            'progression/hv',
            'progression/ev',
            'progression/iv',
            'progression/luv',
            'progression/zpm',
            'progression/uv',
            'progression/apres-uv',
            'progression/uhv',
            'progression/uev',
            'progression/uiv',
            'progression/umv',
            'progression/espace',
          ],
        },
        {
          label: 'Énergie', translations: { en: 'Power' },
          collapsed: true,
          items: ['energie/comprendre', 'energie/choisir', 'energie/stocker-et-transporter', 'energie/gaz-et-turbines', 'energie/nucleaire-et-fusion', 'energie/combien-de-machines'],
        },
        {
          label: 'Applied Energistics 2',
          collapsed: true,
          items: [
            'ae2/comprendre',
            'ae2/premier-reseau',
            'ae2/controleur-et-cablage',
            'ae2/stockage',
            'ae2/autocraft-bases',
            'ae2/autocraft-gregtech', 'ae2/agrandir-un-atelier',
            'ae2/fluides',
            'ae2/multiblocs',
            'ae2/sous-reseaux',
            'ae2/stocks-minimum',
            'ae2/relier-des-bases',
            'ae2/bonnes-pratiques',
            'ae2/depannage',
            'ae2/calculateur',
          ],
        },
        {
          label: 'Montages complets', translations: { en: 'Complete builds' },
          collapsed: true,
          items: [
            'montages/base-complete',
            'montages/alimentation',
            'montages/stockage-principal',
            'montages/reserves-de-liquides',
            'montages/gaz',
            'montages/grosses-constructions',
          ],
        },
        {
          label: 'Lignes de production', translations: { en: 'Production lines' },
          collapsed: true,
          items: [
            'lignes/integrer-au-reseau',
            'lignes/miner-en-grand',
            'lignes/minerais',
            'lignes/petrole',
            'lignes/rutile',
            'lignes/titane',
            'lignes/chrome-et-inox',
            'lignes/tungstene',
            'lignes/platine',
            'lignes/plastiques',
            'lignes/circuits-et-cleanroom',
          ],
        },
        {
          label: 'Chantiers IV et au-delà', translations: { en: 'IV projects and beyond' },
          collapsed: true,
          items: [
            'avance/multiblocs-iv',
            'avance/assembly-line',
            'avance/circuits-avances',
            'avance/terres-rares',
            'avance/polymeres-avances',
            'avance/biologie',
            'avance/supraconducteurs',
            'avance/naquadah',
            'avance/fusion',
            'avance/purification-eau',
            'avance/beamline',
            'avance/tectech-et-lasers',
            'avance/ae2-fin-de-partie',
          ],
        },
        {
          label: 'Cultures (CropsNH)', translations: { en: 'Crops (CropsNH)' },
          collapsed: true,
          items: ['cultures/bases', 'cultures/graines', 'cultures/automatiser'],
        },
        {
          label: 'Abeilles',
          translations: { en: 'Bees' },
          collapsed: true,
          items: ['abeilles/debuter', 'abeilles/croisements', 'abeilles/lesquelles', 'abeilles/industrialiser'],
        },
        {
          label: 'Thaumcraft',
          collapsed: true,
          items: ['thaumcraft/debuter', 'thaumcraft/essentia-et-infusion', 'thaumcraft/foci-et-equipement', 'thaumcraft/automatiser', 'thaumcraft/fin-de-partie'],
        },
        {
          label: 'Autres mods utiles',
          translations: { en: 'Other useful mods' },
          collapsed: true,
          items: [
            'mods/lesquels',
            'mods/logistique',
            'mods/outils-et-armures',
            'mods/survie-et-nourriture',
            'mods/forestry',
            'mods/ordinateurs',
            'mods/blood-magic',
            'mods/botania',
            'mods/witchery',
            'mods/dimensions-et-boss',
          ],
        },
        { label: 'Sources et licences', slug: 'sources-et-licences' },
      ],
    }),
    ...(base ? [prefixerLiens(base)] : []),
  ],
});
