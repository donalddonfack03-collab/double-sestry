// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Adresse du site. Option B (actuelle) : GitHub Pages, dans le sous-dossier /double-sestry.
  // Pour passer à un nom de domaine (option A) : site: 'https://doublesestry.ru' et supprimer `base`.
  site: 'https://donalddonfack03-collab.github.io',
  base: '/double-sestry',
  // Les feuilles de style (≈ 17 Ko) sont intégrées dans chaque page : aucune requête CSS ne bloque l'affichage
  // sur mobile (Lighthouse mobile ≥ 90, brief de refonte).
  build: { inlineStylesheets: 'always' },
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'ru'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: true },
  },
  integrations: [
    sitemap({
      // Le guide de style et la page de redirection racine ne vont pas dans le plan du site.
      // La variante immersive de l'accueil (/immersif/, en cours de validation) n'y va pas non plus.
      filter: (page) => !page.includes('/styleguide') && !page.includes('/immersif') && /\/(fr|ru)\//.test(page),
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', ru: 'ru-RU' } },
    }),
  ],
});
