// Site servi sous un sous-dossier (GitHub Pages) : ajoute ce préfixe aux liens écrits « /page/ » dans les MDX.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const prefixerLiens = (html, base) => html.replace(/(\shref=")\/(?!\/)([^"]*)/g, (tout, debut, reste) =>
  `/${reste}/`.startsWith(`${base}/`) ? tout : `${debut}${base}/${reste}`);

export default (base) => ({
  name: 'prefixer-liens',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const dossier = fileURLToPath(dir);
      for (const f of readdirSync(dossier, { recursive: true }).filter((f) => f.endsWith('.html'))) {
        const chemin = join(dossier, f);
        writeFileSync(chemin, prefixerLiens(readFileSync(chemin, 'utf8'), base));
      }
    },
  },
});
