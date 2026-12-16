# Manuale di manutenzione — Tripster Tales

Questo documento spiega **come si gestisce il sito giorno per giorno**: aggiungere un
racconto, cambiare un testo, caricare una foto, pubblicare.

Non serve saper programmare. Serve solo sapere **quale file aprire**.

---

## Indice

1. [La regola d'oro](#la-regola-doro)
2. [Dove sta cosa](#dove-sta-cosa)
3. [Pubblicare un nuovo racconto](#pubblicare-un-nuovo-racconto)
4. [Modificare i testi delle pagine](#modificare-i-testi-delle-pagine)
5. [Cambiare nome, contatti, menu e link](#cambiare-nome-contatti-menu-e-link)
6. [Lavorare con le immagini](#lavorare-con-le-immagini)
7. [Aggiungere una pagina nuova](#aggiungere-una-pagina-nuova)
8. [Cambiare i colori](#cambiare-i-colori)
9. [Vedere il sito sul proprio computer](#vedere-il-sito-sul-proprio-computer)
10. [Pubblicare le modifiche online](#pubblicare-le-modifiche-online)
11. [Quando qualcosa non funziona](#quando-qualcosa-non-funziona)

---

## La regola d'oro

> **Non si modifica mai la cartella `dist/`.**

`dist/` è il sito *generato*: viene riscritto da zero a ogni pubblicazione, quindi ogni
modifica fatta lì viene persa. Si modificano solo i file dentro `src/`, `public/` e `docs/`.

Seconda regola: **il testo del sito non va scritto in HTML**. I racconti si scrivono in
Markdown (`.md`), che è testo normale con qualche simbolo. I testi delle pagine fisse stanno
in cima ai file `.astro`, segnalati dal simbolo ✏️.

---

## Dove sta cosa

```
tripster-site/
├── src/
│   ├── data/sito.ts            ← nome, contatti, menu, link social, donazioni
│   ├── content/racconti/       ← UN FILE .md PER OGNI RACCONTO  ★
│   ├── immagini/               ← le foto usate nei racconti      ★
│   ├── pages/                  ← una pagina del sito per ogni file
│   │   ├── index.astro             home
│   │   ├── il-progetto.astro
│   │   ├── chi-siamo.astro
│   │   ├── dove-siamo.astro
│   │   ├── sostienici.astro
│   │   ├── 404.astro               pagina "non trovato"
│   │   └── racconti/
│   │       ├── index.astro         elenco dei racconti
│   │       └── [...slug].astro     modello di ogni singolo racconto
│   ├── components/             ← pezzi riutilizzati (intestazione, piè di pagina, scheda)
│   ├── layouts/Base.astro      ← struttura comune a tutte le pagine (<head>, SEO)
│   └── styles/global.css       ← colori, caratteri, spaziature
├── public/                     ← file serviti così come sono (favicon, robots.txt)
├── docs/                       ← questa documentazione
└── dist/                       ← sito generato. NON TOCCARE.
```

★ = le due cartelle che userai più spesso.

---

## Pubblicare un nuovo racconto

### In breve

1. Copia `src/content/racconti/esempio-prima-tappa.md`
2. Rinominalo, per esempio `lisbona-partenza.md`
3. Cambia l'intestazione e scrivi il testo
4. Salva e pubblica

Il racconto compare **da solo** nella home, nell'elenco dei racconti, nell'itinerario della
pagina "Dove siamo" e nel feed RSS. Non devi aggiungerlo a nessun elenco a mano.

### Il nome del file diventa l'indirizzo

Il file `lisbona-partenza.md` diventa l'indirizzo
`tripster-tales.com/racconti/lisbona-partenza/`.

Quindi: **lettere minuscole, niente spazi, niente accenti**. Usa i trattini al posto degli
spazi. Una volta pubblicato, **non rinominare il file**: chi ha salvato il link non lo
troverebbe più.

### L'intestazione (frontmatter)

Ogni racconto comincia con un blocco fra due righe di tre trattini. È obbligatorio.

```markdown
---
titolo: Tre giorni di pioggia a Porto
data: 2026-03-14
sommario: Siamo arrivati bagnati e ce ne siamo andati asciutti. In mezzo, la cosa migliore del viaggio.
luogo: Porto, Portogallo
tappa: 4
copertina: ../../immagini/porto-pioggia.jpg
copertinaAlt: Vicolo di Porto bagnato dalla pioggia, con i panni stesi alle finestre
tag:
  - portogallo
  - pioggia
bozza: false
---
```

| Campo | Obbligatorio | A cosa serve |
|---|---|---|
| `titolo` | **sì** | Titolo del racconto |
| `data` | **sì** | Formato `AAAA-MM-GG`. Ordina i racconti |
| `sommario` | **sì** | 1-2 frasi. Appare nell'elenco e su Google |
| `luogo` | **sì** | Es. `Porto, Portogallo` |
| `tappa` | no | Numero progressivo. Togli la riga se non numeri le tappe |
| `copertina` | no | Percorso della foto. Vedi [immagini](#lavorare-con-le-immagini) |
| `copertinaAlt` | no | Descrizione della foto per chi non la vede e per Google |
| `tag` | no | Etichette libere |
| `bozza` | no | `true` = scritto ma non pubblicato |

> **Attenzione ai due punti.** Se il titolo contiene `:` va messo fra apici singoli:
> `titolo: 'Porto: tre giorni di pioggia'`. Altrimenti la pubblicazione si blocca.

### Scrivere una bozza

Metti `bozza: true`. Il racconto resta nel progetto ma **non viene pubblicato**: non
compare da nessuna parte sul sito online. Quando è pronto, cambia in `bozza: false`.

### Il testo

Sotto l'intestazione si scrive normalmente. I simboli utili sono pochi:

| Vuoi | Scrivi |
|---|---|
| Un sottotitolo | `## Il sottotitolo` |
| Un sottotitolo più piccolo | `### Più piccolo` |
| **Grassetto** | `**grassetto**` |
| *Corsivo* | `*corsivo*` |
| Un elenco | `- prima voce` (una riga per voce) |
| Un link | `[testo del link](https://indirizzo.it)` |
| Una citazione in evidenza | `> la frase` |
| Una linea di separazione | `---` |
| Una foto | `![descrizione](../../immagini/foto.jpg)` |

Per andare a capo con un **nuovo paragrafo**, lascia una **riga vuota**. Un semplice
a-capo senza riga vuota non crea un paragrafo nuovo.

---

## Modificare i testi delle pagine

Le pagine fisse (home, il progetto, chi siamo, dove siamo, sostienici) sono file `.astro`
dentro `src/pages/`.

Ogni testo modificabile è segnato con **✏️ MODIFICA QUI**. Cerca quel simbolo nel file:
ti porta esattamente sulla riga da cambiare.

Esempio, in `src/pages/chi-siamo.astro`:

```ts
const persone = [
  {
    nome: 'Nome Cognome',          ← cambia questo
    ruolo: 'Ruolo nel progetto',   ← e questo
    foto: '',                      ← '/immagini/mario.jpg' per aggiungere la foto
    testo: 'Scrivi qui...',        ← e questo
  },
];
```

Per **aggiungere una persona**, copia tutto il blocco da `{` a `},` e incollalo sotto.
Per **toglierne una**, cancella il suo blocco intero, graffe comprese.

> Il testo va sempre fra apici. Se il testo contiene un apostrofo — `com'era` — usa gli
> apici doppi attorno: `"com'era"`. Questa è la causa più comune di errore.

### Pagine e cosa contengono

| Pagina | File | Cosa modificare |
|---|---|---|
| Home | `src/pages/index.astro` | Frase di apertura, i tre numeri, il richiamo finale |
| Il progetto | `src/pages/il-progetto.astro` | Introduzione e le quattro fasi |
| Chi siamo | `src/pages/chi-siamo.astro` | Elenco delle persone |
| Dove siamo | `src/pages/dove-siamo.astro` | Posizione attuale e mappa |
| Sostienici | `src/pages/sostienici.astro` | A cosa servono i contributi |

### La mappa di "Dove siamo"

La mappa è nascosta finché non ne inserisci una. Per aggiungerla:

1. Vai su [openstreetmap.org](https://www.openstreetmap.org) e inquadra il punto
2. Clicca **Condividi** (l'icona a destra) → scheda **HTML**
3. Nel codice che compare, copia **solo** l'indirizzo dentro `src="..."`
4. Incollalo in `src/pages/dove-siamo.astro`, alla riga `mappaEmbed: ''`

---

## Cambiare nome, contatti, menu e link

Tutto in **un solo file**: `src/data/sito.ts`.

| Cosa cambia | Riga |
|---|---|
| Nome del sito | `nome:` |
| Frase sotto il nome | `tagline:` |
| Descrizione su Google | `descrizione:` |
| Email di contatto | `email:` |
| Link social | dentro `social:` |
| Link per le donazioni | dentro `sostegno:` |
| Voci del menu | dentro `menu:` |

**I campi vuoti si nascondono da soli.** Se `instagram: ''` resta vuoto, il link a
Instagram non compare. Non devi cancellare niente: basta lasciare le virgolette vuote.

Lo stesso vale per i pulsanti di `sostienici`: compaiono solo quelli di cui hai inserito
il link.

---

## Lavorare con le immagini

Ci sono **due cartelle** per le immagini, e servono a cose diverse.

### `src/immagini/` — per le foto dei racconti

È la cartella giusta nel 99% dei casi. Le foto messe qui vengono **ottimizzate
automaticamente**: convertite in WebP, ridimensionate per ogni schermo, ritagliate.
Una foto da 4 MB arriva al visitatore pesando 40 KB.

Dentro un racconto si richiamano con un percorso che parte da `../../`:

```markdown
copertina: ../../immagini/porto-pioggia.jpg
```

e nel testo:

```markdown
![Vicolo bagnato a Porto](../../immagini/porto-vicolo.jpg)
```

> Se sbagli il nome del file, la pubblicazione si **blocca con un errore**. È voluto:
> meglio un errore adesso che un'immagine rotta online.

### `public/immagini/` — per tutto il resto

Le foto delle persone in "Chi siamo", o qualunque immagine a cui serve un indirizzo
fisso. Qui i file **non vengono ottimizzati**: ridimensionali tu prima di caricarli
(massimo 1600 pixel di lato, qualità 80%).

Si richiamano con un percorso che parte dalla barra:

```ts
foto: '/immagini/mario.jpg'
```

### Consigli sulle foto

- **Nome del file**: minuscolo, senza spazi né accenti. `porto-pioggia.jpg`, non
  `Porto Pioggia (1).JPG`
- **Formato**: JPG per le fotografie, PNG per i disegni, SVG per i loghi
- **Dimensione**: le copertine rendono meglio a 1600×1067 pixel o più
- **Descrizione**: scrivi sempre `copertinaAlt`. Serve a chi usa un lettore di schermo,
  e Google la legge

---

## Aggiungere una pagina nuova

1. Crea un file in `src/pages/`, per esempio `contatti.astro`
2. Incolla dentro questa struttura minima:

```astro
---
import Base from '../layouts/Base.astro';
---

<Base titolo="Contatti" descrizione="Come scriverci.">
  <div class="contenitore-stretto sezione">
    <h1>Contatti</h1>
    <p>Il testo della pagina.</p>
  </div>
</Base>
```

3. La pagina è già online all'indirizzo `/contatti/`
4. Per metterla nel menu, aggiungi una riga in `src/data/sito.ts`:

```ts
{ testo: 'Contatti', url: '/contatti/' },
```

Il menu si riorganizza da solo: se le voci non ci stanno più in una riga, passa
automaticamente al pulsante "Menu". Non devi toccare nulla.

### Classi utili

| Classe | Effetto |
|---|---|
| `contenitore` | Larghezza piena del sito (72rem) |
| `contenitore-stretto` | Colonna di lettura stretta (38rem), per i testi lunghi |
| `sezione` | Spazio sopra e sotto |
| `prosa` | Spaziatura da articolo per blocchi di testo |
| `pulsante` | Pulsante pieno |
| `pulsante pulsante--secondario` | Pulsante con solo il bordo |
| `tenue` | Testo in grigio |
| `sopratitolo` | Piccola scritta maiuscola colorata sopra un titolo |

---

## Cambiare i colori

Tutti i colori sono definiti all'inizio di `src/styles/global.css`, in due gruppi:
uno per il **tema chiaro** e uno per il **tema scuro**. Il sito segue da solo
l'impostazione del telefono o del computer di chi lo visita.

```css
--accento-light: oklch(55% 0.15 42);   /* il colore arancione, tema chiaro */
--accento-dark: oklch(76% 0.13 55);    /* lo stesso, tema scuro */
```

I colori sono scritti in `oklch(luminosità croma tinta)`:

- **luminosità**: da `0%` (nero) a `100%` (bianco)
- **croma**: quanto è carico. `0` = grigio, `0.2` = molto acceso
- **tinta**: il colore sulla ruota, da `0` a `360`. 30 = arancione, 140 = verde,
  250 = blu, 350 = rosa

Per cambiare il colore principale del sito, modifica `--accento-light` e `--accento-dark`.

> **Se cambi i colori, controlla il contrasto.** Il testo deve staccare dallo sfondo,
> altrimenti diventa illeggibile per chi ci vede poco. Puoi verificarlo su
> [webaim.org/resources/contrastchecker](https://webaim.org/resources/contrastchecker/):
> serve almeno 4.5 per il testo normale.

Se cambi anche il colore del quadratino con le iniziali, ricordati di aggiornare
`public/favicon.svg` (il campo `fill="#C4603A"`).

---

## Vedere il sito sul proprio computer

Serve [Node.js](https://nodejs.org) versione 20 o superiore, da installare una volta sola.

La **prima volta**, dentro la cartella del progetto:

```bash
npm install
```

Poi, ogni volta che vuoi lavorare:

```bash
npm run dev
```

Apri il browser su **http://localhost:4321**. Il sito si aggiorna da solo a ogni modifica
che salvi: non serve ricaricare la pagina.

Per fermarlo: `Ctrl+C` nel terminale.

### Gli altri comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Anteprima locale che si aggiorna da sola |
| `npm run build` | Genera il sito in `dist/`. Serve per controllare che non ci siano errori |
| `npm run preview` | Mostra il sito generato, esattamente come sarà online |
| `npm run check` | Controlla che non ci siano errori nei file |

> Prima di pubblicare una modifica importante, lancia `npm run build`. Se finisce con
> `Complete!` è tutto a posto.

---

## Pubblicare le modifiche online

Il sito si aggiorna **da solo** quando salvi le modifiche su GitHub. Non c'è nessun
pulsante "pubblica" da premere altrove.

```bash
git add .
git commit -m "Aggiunto il racconto su Porto"
git push
```

Dopo il `push`, Cloudflare Pages se ne accorge, ricostruisce il sito e lo mette online.
Ci vogliono **uno o due minuti**. Puoi seguire l'avanzamento nel pannello Cloudflare,
sezione **Workers & Pages → tripster-tales → Deployments**.

Se qualcosa va storto, la versione precedente **resta online**: un errore in fase di
costruzione non manda giù il sito.

La configurazione iniziale del collegamento fra GitHub e Cloudflare è descritta in
[PUBBLICAZIONE.md](./PUBBLICAZIONE.md).

---

## Quando qualcosa non funziona

### La pubblicazione si blocca con un errore

Leggi l'ultima riga del messaggio: dice quasi sempre **quale file** e **quale riga**.
Le cause più frequenti, in ordine:

| Messaggio | Causa | Soluzione |
|---|---|---|
| `Could not find requested image` | Nome della foto sbagliato | Controlla il nome esatto del file in `src/immagini/` |
| `Expected ... received undefined` | Manca un campo obbligatorio nel frontmatter | Aggiungi `titolo`, `data`, `sommario` o `luogo` |
| `Invalid date` | Data scritta male | Usa `2026-03-14`, non `14/03/2026` |
| `Unexpected token` | Un apostrofo o un apice di troppo | Usa `"com'era"` con le virgolette doppie |
| `mapping values are not allowed` | Due punti in un titolo senza apici | Scrivi `titolo: 'Porto: la pioggia'` |

### Ho pubblicato ma online non cambia niente

1. Aspetta due minuti: la ricostruzione non è istantanea
2. Ricarica forzando la cache: `Ctrl+Shift+R` (`Cmd+Shift+R` su Mac)
3. Controlla in Cloudflare che l'ultimo deployment sia **Success** e non **Failed**
4. Verifica di aver fatto davvero `git push` e non solo `git commit`

### Un racconto non compare

- Controlla che `bozza:` sia `false`
- Controlla che il file finisca per `.md` e stia in `src/content/racconti/`
- Controlla che la `data` non sia nel futuro rispetto a quello che ti aspetti

### Il sito è lento

Quasi sempre è una foto in `public/` troppo pesante. Spostala in `src/immagini/` e
richiamala da un racconto: viene ottimizzata da sola.

---

## In caso di dubbio

Ogni modifica è recuperabile: il progetto è su Git, e ogni versione precedente resta
salvata. Per tornare indietro sull'ultima modifica non ancora pubblicata:

```bash
git restore .
```

Se hai già pubblicato e vuoi annullare, chiedi aiuto prima di usare comandi che
riscrivono la storia del progetto.
