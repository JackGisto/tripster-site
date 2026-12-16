# Istruzioni per Claude — progetto Tripster Tales

## Contesto

Sito statico del progetto di viaggio Tripster Tales.
Dominio: `tripster-tales.com` (registrato su Hostinger, DNS su Cloudflare).
Hosting: Cloudflare Pages, collegato a questo repository GitHub, build automatica da `main`.

Il proprietario **non è uno sviluppatore**. Ogni modifica deve restare leggibile e
modificabile da chi non programma.

## Stack

- Astro 5, output statico, nessun framework UI
- Contenuti: Markdown in `src/content/racconti/`, schema in `src/content.config.ts`
- CSS puro con token in `src/styles/global.css`, stili di componente in `<style>` scoped
- Nessuna dipendenza da CDN esterne: niente font remoti, niente script di terze parti

## Regole

1. **L'italiano è la lingua del progetto.** Nomi di file, classi CSS, variabili, commenti
   e testo: tutto in italiano. Serve a rendere il codice leggibile al proprietario.
2. **Niente testo scritto a mano nei componenti.** I testi modificabili stanno in cima
   ai file `.astro`, in costanti marcate con `/* ✏️ MODIFICA QUI: ... */`.
3. **Configurazione centralizzata.** Nome, contatti, menu, social e donazioni stanno solo
   in `src/data/sito.ts`. Non duplicarli altrove.
4. **I campi vuoti si nascondono.** Un link social o un canale di donazione con stringa
   vuota non deve comparire nella pagina.
5. **Non aggiungere dipendenze** senza un motivo forte. Il sito deve restare costruibile
   con un `npm install` e nulla più.
6. **Niente analytics, cookie o tracciatori** senza richiesta esplicita: comporterebbero
   obblighi GDPR che oggi il sito non ha.
7. **Accessibilità:** contrasto minimo 4.5:1 sul testo, `alt` su ogni immagine informativa,
   stato della pagina corrente non indicato dal solo colore, focus sempre visibile.
8. **Dopo ogni modifica strutturale, lancia `npm run build`** e verifica che finisca con
   `Complete!`. La build fallisce di proposito se manca un'immagine o un campo obbligatorio.
9. **Aggiorna `docs/MANUTENZIONE.md`** quando cambi il modo in cui si aggiungono contenuti.

## Convenzioni

- File dei racconti: `kebab-case.md`, il nome diventa l'URL. Non rinominare un file già
  pubblicato (rompe i link esistenti).
- Immagini dei racconti: `src/immagini/`, richiamate con `../../immagini/nome.jpg`.
  Vengono ottimizzate da Astro.
- Immagini con indirizzo fisso: `public/immagini/`, richiamate con `/immagini/nome.jpg`.
  **Non** vengono ottimizzate.
- Classi di layout disponibili: `contenitore`, `contenitore-stretto`, `sezione`, `prosa`,
  `pulsante`, `pulsante--secondario`, `tenue`, `sopratitolo`, `etichetta`.
- Colori: solo tramite i token `--accento`, `--testo`, `--sfondo`, `--superficie`,
  `--bordo`. Mai valori di colore scritti direttamente nei componenti.

## Da non fare

- Non modificare `dist/`: è generata.
- Non introdurre punti di rottura fissi nel menu: la navigazione misura lo spazio
  disponibile da sola (vedi lo script in `src/components/Intestazione.astro`).
- Non rimuovere i fallback CSS per `light-dark()` e `anchor()`: servono ai browser meno
  recenti.
