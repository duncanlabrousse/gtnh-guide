import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';

export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:8087',
  integrations: [
    starlight({
      title: 'Guide GTNH',
      description: 'Tutoriels en français pour GregTech: New Horizons 2.9. Site non officiel.',
      locales: { root: { label: 'Français', lang: 'fr' } },
      customCss: ['./src/styles/guide.css'],
      // Thème sombre à la première visite ; le sélecteur de Starlight reste disponible.
      head: [
        {
          tag: 'script',
          content:
            "try{localStorage.getItem('starlight-theme')??localStorage.setItem('starlight-theme','dark')}catch{}",
        },
      ],
      plugins: [starlightLinksValidator()],
      sidebar: [
        { label: 'Accueil', link: '/' },
        {
          label: 'Applied Energistics 2',
          items: [
            'ae2/comprendre',
            'ae2/premier-reseau',
            'ae2/controleur-et-cablage',
            'ae2/stockage',
            'ae2/autocraft-bases',
            'ae2/autocraft-gregtech',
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
          label: 'Montages complets',
          items: [
            'montages/base-complete',
            'montages/alimentation',
            'montages/stockage-principal',
            'montages/reserves-de-liquides',
            'montages/ligne-titane',
          ],
        },
        { label: 'Sources et licences', slug: 'sources-et-licences' },
      ],
    }),
  ],
});
