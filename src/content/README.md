# Contenuti

Tutto il testo, i dati e i riferimenti del sito vivono in questa cartella.
Nessun componente contiene copy scritto a mano: per aggiungere una tappa,
un episodio o un partner si modifica un file qui e basta.

| File | Cosa contiene | Dove appare |
| --- | --- | --- |
| `site.ts` | Nome, dominio, social, navigazione, contatori | Ovunque |
| `chapters.ts` | I capitoli della homepage | `/` |
| `truck.ts` | Specifiche e punti interattivi del camion | `/truck/` |
| `build.ts` | Timeline della costruzione | `/truck/` |
| `stops.ts` | Tappe con coordinate | `/journey/` |
| `stories.ts` | Storie e documentari | `/stories/`, `/stories/[slug]/` |
| `episodes.ts` | Episodi YouTube | `/videos/` |
| `crew.ts` | J & Ali | `/about/` |
| `paladini.ts` | Supporter, fornitori, partner | `/paladini/` |
| `shop.ts` | Merchandising | `/shop/` |
| `geo/land.ts` | **Generato.** Profilo delle terre emerse | `/journey/` |

## Aggiungere una tappa

Aggiungi un oggetto a `STOPS` in `stops.ts`, in ordine di viaggio. Servono
`lat` e `lon`: la mappa proietta il punto, lo collega alla tappa precedente e
disegna il tracciato da sola.

## Aggiungere un episodio

Aggiungi un oggetto a `EPISODES` in `episodes.ts`. Senza `youtubeId`
l'episodio compare comunque, marcato come *in lavorazione*. Appena c'è l'id,
diventa riproducibile senza altre modifiche.

## Aggiungere una storia

Aggiungi un oggetto a `STORIES` in `stories.ts`. Lo `slug` diventa l'indirizzo
`/stories/<slug>/`, la pagina, la voce in elenco e la card social.

## Rigenerare la mappa

```bash
node scripts/build-geo.mjs
```

Riscrive `geo/land.ts` a partire dai dati Natural Earth (pubblico dominio).
Non modificare quel file a mano.
