# TRIPSTER

Il sito di J e Ali: un unico racconto a scorrimento. Scorrendo, J e Ali si
prendono per mano e camminano, arriva il camion dei pompieri, lo trasformano in
expedition truck 4x4, salgono e partono; l'inquadratura si allontana e diventa
la mappa del percorso, poi il globo, poi i contatti.

Il racconto si può vivere con gli occhi di J o di Ali: stessa pagina, stessi
disegni, ma i testi passano in prima persona. La scelta compare come un piccolo
invito in un angolo e resta sempre cambiabile dall'interruttore in alto.

## Come è fatto

- Next.js 16, esportazione statica (`out/`), pubblicabile su Cloudflare Pages,
  Netlify o GitHub Pages.
- `src/content/story.ts`: tutti i testi. `src/content/stops.ts`: le tappe
  (aggiungere una tappa = aggiungere un oggetto con le coordinate).
- `src/components/story/Scene.tsx`: i disegni (SVG) di paesaggio, persone e camion.
- `src/components/story/world.ts`: mappa e globo (d3-geo, una proiezione che
  passa con continuità da piatta a sferica).
- `src/components/story/Story.tsx`: la regia, una timeline GSAP ScrollTrigger
  con scroll morbido Lenis.

## Comandi

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # crea out/
```

Cloudflare Pages: comando di build `npm run build`, cartella di output `out`,
variabile `NODE_VERSION=22`.
