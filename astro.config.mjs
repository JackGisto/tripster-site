// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Configurazione del sito.
// `site` serve a generare URL assoluti corretti (sitemap, RSS, meta tag social).
// Se un giorno cambi dominio, modifica SOLO questa riga e `src/data/sito.ts`.
export default defineConfig({
  site: 'https://tripster-tales.com',
  integrations: [sitemap()],
  build: {
    // Genera /chi-siamo/index.html -> URL puliti senza ".html"
    format: 'directory',
  },
  image: {
    // Formati moderni generati automaticamente dalle foto in src/immagini
    responsiveStyles: true,
  },
});
