# Piano di redesign TRIPSTER — taste-skill 2.5.1

Piano prodotto seguendo il processo della skill `design-taste-frontend`
(github.com/leonxlnx/taste-skill, MIT), passi 1-3. Le carte sono **tirate**, non scelte
a gusto: è il metodo della skill, e serve a non far somigliare il sito a un modello.

## Riga 1 — Il tipo

`product` · site-kind `other` · kind `product`

TRIPSTER non vende nulla a listino, ma ha un oggetto fisico al centro — il camion — e
fotografie vere di quell'oggetto. Nella tassonomia della skill è un **brand con un
prodotto fisico**: l'impianto della "product page" (l'oggetto grande nell'hero, il suo
uso, le sue parti, le persone accanto) è quello che regge.

- Cosa si offre: il racconto di un viaggio intorno al mondo su un MAN 12.232 del 1995
- A chi: chi guarda build, overland e viaggi lunghi, e chi vuole seguirlo dall'inizio
- Azione principale: **Iscriviti al viaggio** (stessa parola in nav, hero, chiusura, barra telefono)

## Riga 2 — Il deal

| Parte | Esito | Nota |
|---|---|---|
| Hero | `photo` | fotografia a tutto campo, parole sul lato calmo |
| Nav | `nav-split` | voci a sinistra, marchio al centro |
| Footer | `footer-dark` | |
| Chiusura | `close-type` | h2, una riga, pulsante grande |
| Ritmo | `brand-band` | una sezione nel colore del marchio, nella seconda metà |
| Pulsanti | `solid` | |
| Marchio | `ring` → **sostituito dal logo vero** (`public/media/wordmark.png`) |
| Momenti | `picture-develops`, `pinned-chapters` | |
| Tipografia | `zilla` — Zilla Slab / Rethink Sans | prima dell'elenco; la skill la indica per officine e mestieri |
| Palette | **i colori RAL del marchio**, non una palette tirata | vedi sotto |

### Perché la palette non è tirata

La skill prevede che un cliente con colori propri passi da `start.mjs brand` invece che
da una palette generata. TRIPSTER ce li ha, dichiarati in `src/app/globals.css`:

- RAL 7021 Schwarzgrau `#2f3234`
- RAL 7047 Telegrau 4 `#c8c8c7`
- RAL 2000 Gelborange `#da6e00`

La prima palette tirata era `clay-pine` (fondo pietra calda, accento verde pino). È
stata scartata per il motivo che la skill stessa ammette: **conflitto con le fotografie
del cliente**. Il camion è rosso vigili del fuoco; un accento verde gli si mette contro.

Token effettivi: fondo `#e9e9e7`, superficie `#dbdbd8`, inchiostro `#15181a`, accento
`#8a3510`. L'accento è la versione scura dell'arancio del marchio: `#da6e00` su fondo
chiaro dà contrasto 2.79:1, sotto il minimo di 3:1 che la skill impone; `#8a3510` dà
6.66:1. L'arancio pieno resta per la fascia di marchio.

> Nota: la skill vieta pagine scure fuori dal settore tech. Il sito attuale è nero.
> Il nuovo impianto è **chiaro con una fascia scura**, non nero integrale.

## Riga 3 e seguenti — Le sezioni

Ogni riga: id · l'idea · la figura e il suo genere · schermate.

| # | id | Idea | Figura | Genere | Schermate |
|---|---|---|---|---|---|
| 1 | hero | Una casa su un MAN del 1995 | `truck-side.webp` | oggetto | 1 |
| 2 | camion | Che cos'era e cos'è diventato | `truck-front.webp` | oggetto | 1 |
| 3 | costruzione | Comprato, smontato, costruito | momento `pinned-chapters` | tipo + figura | 2 |
| 4 | equipaggio | J e Ali | `crew.webp` | persone | 1 |
| 5 | rotta | 13.800 km, 12 paesi | scheda diagramma ferma | diagramma | 1 |
| 6 | fascia-marchio | "La parte importante non è ancora cominciata" | momento di tipo | tipo | 1 |
| 7 | footer.closing | Iscriviti al viaggio | `close-type` | tipo | 1 |

L'oggetto intero compare in **3 sezioni al massimo** (hero + 2), come impone la skill:
qui hero e sezione 2, più una vista nella costruzione.

## I fatti veri, dal brief

Nessuno inventato. Tutti da `src/content/`:

- MAN 12.232, 1995, ex mezzo dei vigili del fuoco tedeschi, 12 tonnellate
- 480 giorni di capannone · smontaggio 118 giorni · 2 punti di ruggine
- cellula 8 m², ancoraggio a 3 punti
- prima tratta: 13.800 km, 12 paesi · km 0 a Milano
- J e Ali; nessuna data di rientro

## La voce

```
Voce: diretta, concreta, senza enfasi (copy-registers)
Coppie: precisa, non fredda; sicura, non alzata di tono
Persona: "noi" per il lavoro fatto; il camion è soggetto nelle righe di fatto
Frasi: 8-18 parole; una lunga per sezione, dove serve a spiegare
Umorismo: nessuno nell'hero e nei fatti
Parole di casa: camion, cellula, telaio, tappa, capannone — sempre le stesse
Mai: parole di virtù su di noi, giochi sul nome, strisce di numeri inventati
```

La voce del sito esistente è già buona e resta la fonte: la skill dice di copiare per
prima la voce del cliente.

## Che cosa manca, e va chiesto

1. **Fotografie ad alta risoluzione.** Quelle nel repository sono a 1188px di larghezza.
   L'hero a tutto campo ne vuole almeno 1920: sotto, l'immagine viene ingrandita e si
   vede. Servono gli originali.
2. **Fotografie che non esistono ancora:** il capannone, lo smontaggio, la cellula
   dentro, la strada. Sono le sezioni che oggi reggono con tipografia e diagrammi.
3. **Contatti veri.** `@tripster` e `ciao@tripster.life` sono segnaposto dichiarati nel
   README del progetto. Finché restano tali non vanno stampati sulla pagina.
4. **Il dominio giusto in `SITE.url`:** oggi `tripster.life`, dovrebbe essere
   `tripster-tales.com`. Vedi [DOMINIO.md](./DOMINIO.md).

### Un limite incontrato durante il lavoro

Le fotografie sostitutive con licenza si cercano su Wikimedia Commons. Da questa
sessione l'API ha risposto a intermittenza con `cirrussearch-too-busy-error` e con
`429 Too Many Requests`: il limite è sull'indirizzo IP condiviso dell'infrastruttura,
non sul progetto. Il piano è quindi costruito **sulle quattro fotografie vere del
cliente**, che è comunque la scelta più onesta, con tipografia e diagrammi dove la
fotografia non c'è.
