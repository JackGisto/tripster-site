# TRIPSTER

Il sito ufficiale di TRIPSTER: il viaggio di J e Ali intorno al mondo a bordo
di un MAN 12.232 del 1995, ex mezzo dei vigili del fuoco, trasformato in
expedition truck.

Non è un blog di viaggio. È il primo capitolo digitale del viaggio, scritto
mentre il viaggio non è ancora cominciato.

## Avvio

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # export statico in ./out
npm run typecheck
```

`npm run build` produce un sito completamente statico in `out/`: si pubblica
su GitHub Pages, Netlify, Vercel o qualsiasi hosting di file, senza server.

## Come è fatto

| | |
| --- | --- |
| Framework | Next.js 16, App Router, export statico |
| Linguaggio | TypeScript |
| Stili | Tailwind CSS v4, configurato in CSS |
| Animazioni | Nessuna libreria |
| Mappa | Nessun servizio esterno |
| Dipendenze a runtime | `next`, `react`, `react-dom` |

### Il movimento

Non c'è GSAP, non c'è Framer Motion, non c'è Lenis. Ci sono due cose:

1. **Un solo loop di animazione** (`src/lib/motion.ts`). I valori legati allo
   scroll vengono scritti in custom property CSS, non nello stato di React:
   scorrere la pagina non provoca mai un render.
2. **Un solo IntersectionObserver** per tutto il documento. Gli elementi si
   dichiarano con `data-reveal` e il foglio di stile possiede la transizione.

Lo scroll è nativo. Uno smooth-scroll in JavaScript combatte con l'inerzia del
trackpad, ritarda di un frame ogni valore legato allo scroll e lascia acceso un
`requestAnimationFrame` per sempre. L'effetto cinematografico qui viene dalle
animazioni *legate* allo scroll, che non costano niente.

### Il movimento orizzontale

- La timeline della costruzione si aggancia allo schermo e scorre in
  orizzontale su desktop; su touch diventa un rail nativo da swipe, perché
  togliere a un pollice lo scroll verticale è una battaglia persa.
- Le transizioni di pagina sono direzionali: andando avanti nel racconto il
  pannello entra da destra e prosegue verso sinistra, tornando indietro fa il
  contrario. La direzione si legge dall'ordine del menu.

### Le immagini

Le fotografie in `public/media/` sono di J e Ali. Dove una fotografia non
esiste ancora — lo smontaggio, la costruzione, la strada — il sito **disegna**:
il camion è un'illustrazione tecnica vettoriale (`src/components/truck/`) con
tre stadi di vita, e le copertine delle storie sono composizioni generate da un
seed (`src/lib/art.ts`). Stesso seed, stessa immagine, per sempre.

Il passato è fotografato. Quello che non è ancora successo è disegnato.

### La mappa

Nessun Mapbox, nessuna chiave API, nessun cookie. Il profilo delle terre emerse
viene da Natural Earth (pubblico dominio), proiettato in equirettangolare in
fase di build:

```bash
node scripts/build-geo.mjs
```

Una tappa è un oggetto con latitudine e longitudine in `src/content/stops.ts`.
Proiezione, tracciato e marker seguono da soli.

## Pubblicazione

`.github/workflows/deploy.yml` compila e pubblica su GitHub Pages a ogni push
su `main` e sul branch di lavoro.

**Una volta sola**, prima del primo deploy: nel repository, *Settings → Pages →
Source → GitHub Actions*. Il workflow non può farlo da solo — creare un sito
Pages richiede i permessi di amministratore, che il token delle Actions non ha.
Dopo quel clic basta rieseguire il workflow fallito, oppure fare un push.

Indirizzo: `https://jackgisto.github.io/tripster-site/`

Pages serve il sito da un sotto-percorso, quindi il build riceve
`NEXT_PUBLIC_BASE_PATH`. Il valore finisce dentro i bundle client, quindi va
noto in fase di build. Con un dominio proprio basta togliere quella variabile
dal workflow e impostare `SITE.url`.

## Contenuti

Tutto il testo e i dati stanno in `src/content/`. Nessun componente contiene
copy scritto a mano. Vedi [`src/content/README.md`](src/content/README.md) per
aggiungere una tappa, un episodio, una storia o un partner.

## Da collegare

Queste cose sono progettate e pronte, ma non ancora connesse a un servizio:

- **Social**: gli indirizzi in `src/content/site.ts` sono segnaposto
  (`@tripster`, `ciao@tripster.life`). Vanno sostituiti con quelli veri.
- **Dominio**: `SITE.url` in `src/content/site.ts` alimenta canonical, sitemap
  e Open Graph.
- **Episodi**: un episodio senza `youtubeId` compare marcato come *in
  lavorazione*. Appena c'è l'id diventa riproducibile senza altre modifiche.
- **Newsletter**: il modulo dei Tripsters consegna l'indirizzo al client di
  posta. `ACTION` in `src/components/home/Tripsters.tsx` è il punto in cui
  collegare un provider.
- **Analytics**: `src/lib/analytics.ts` dichiara gli eventi che ci interessano
  e non invia niente finché non si registra una destinazione con `init()`.
- **Shop**: dare un `buyUrl` a un prodotto in `src/content/shop.ts` lo rende
  acquistabile.

## Accessibilità

HTML semantico, un solo `h1` per pagina, focus sempre visibile, trappola del
focus nel menu, navigazione da tastiera su mappa e rail, `alt` su tutto.
`prefers-reduced-motion` è rispettato ovunque: senza animazioni il sito resta
completo, non soltanto utilizzabile. L'audio ambientale è spento di default,
sintetizzato nel browser e sempre disattivabile.

## Easter egg

Ce ne sono due. Non sono documentati qui apposta.
