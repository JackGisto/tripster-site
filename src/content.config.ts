import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Collezione "racconti": ogni file .md dentro src/content/racconti/
 * diventa automaticamente una pagina del sito.
 *
 * I campi qui sotto sono quelli che scrivi in cima a ogni file markdown,
 * fra le due righe di tre trattini (---). Si chiama "frontmatter".
 *
 * Se un campo obbligatorio manca, la build si ferma con un errore chiaro:
 * è voluto, serve a non pubblicare pagine rotte.
 */
const racconti = defineCollection({
  loader: glob({ base: './src/content/racconti', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      /** Titolo del racconto (obbligatorio) */
      titolo: z.string(),
      /** Data in formato AAAA-MM-GG (obbligatorio) */
      data: z.coerce.date(),
      /** Riassunto di 1-2 frasi, usato nell'elenco e su Google (obbligatorio) */
      sommario: z.string(),
      /** Luogo della tappa, es. "Lisbona, Portogallo" (obbligatorio) */
      luogo: z.string(),
      /** Numero progressivo della tappa, se vuoi numerarle */
      tappa: z.number().optional(),
      /**
       * Foto di copertina. Metti il file in src/immagini/
       * e scrivi: copertina: ../../immagini/nome-file.jpg
       */
      copertina: image().optional(),
      /** Testo alternativo della copertina, per accessibilità e SEO */
      copertinaAlt: z.string().default(''),
      /** Etichette libere, es. ["montagna", "bici"] */
      tag: z.array(z.string()).default([]),
      /** Metti true per tenerlo nascosto dal sito pubblicato */
      bozza: z.boolean().default(false),
    }),
});

export const collections = { racconti };
