# Tripster Tales

Sito del progetto di viaggio **Tripster Tales** — [tripster-tales.com](https://tripster-tales.com)

Sito statico costruito con [Astro](https://astro.build), racconti in Markdown,
pubblicato su Cloudflare Pages.

---

## Partire in trenta secondi

```bash
npm install
npm run dev
```

Poi apri **http://localhost:4321**.

---

## Documentazione

| Documento | Serve a |
|---|---|
| **[docs/MANUTENZIONE.md](./docs/MANUTENZIONE.md)** | Aggiungere racconti, modificare testi e foto, cambiare colori. **Comincia da qui.** |
| **[docs/PUBBLICAZIONE.md](./docs/PUBBLICAZIONE.md)** | Collegare GitHub, Cloudflare Pages e il dominio. Configurazione iniziale. |

---

## Le due cartelle che userai

```
src/content/racconti/   un file .md per ogni racconto
src/immagini/           le foto dei racconti (ottimizzate automaticamente)
src/data/sito.ts        nome, contatti, menu, link social e donazioni
```

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Anteprima locale, si aggiorna da sola |
| `npm run build` | Genera il sito in `dist/` |
| `npm run preview` | Mostra il sito generato |
| `npm run check` | Controlla che non ci siano errori |

## Pubblicare

```bash
git add .
git commit -m "descrizione della modifica"
git push
```

Cloudflare Pages ricostruisce e pubblica da solo in 1-2 minuti.

---

## Cosa c'è già

- Pagine: home, il progetto, racconti (elenco e singolo), dove siamo, chi siamo, sostienici, 404
- Racconti in Markdown con copertina, tappe, etichette e bozze
- Itinerario nella pagina "Dove siamo", costruito da solo dai racconti pubblicati
- Tema chiaro e scuro automatici
- Menu che passa da riga orizzontale a pulsante quando serve, senza punti di rottura fissi
- Immagini convertite in WebP e ridimensionate per ogni schermo
- Feed RSS, sitemap, `robots.txt`, meta tag per le anteprime social
- Navigazione da tastiera, link "salta al contenuto", supporto al contrasto forzato
