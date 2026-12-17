# TRIPSTER

Il sito di J e Ali: un unico racconto a scorrimento. Scorrendo, J e Ali si
prendono per mano e camminano, arriva il camion dei pompieri, lo trasformano in
expedition truck 4x4, salgono e partono; l'inquadratura si allontana e diventa
la mappa del percorso, poi il globo, poi i contatti.

Il racconto si può vivere con gli occhi di J o di Ali: stessa pagina, stesse
immagini, ma la persona scelta è in primo piano e i testi sono in prima persona.

## Come è fatto

- Next.js 16, esportazione statica (`out/`), pubblicabile su Cloudflare Pages,
  Netlify o GitHub Pages.
- `src/content/story.ts`: tutti i testi. `src/content/stops.ts`: le tappe
  (aggiungere una tappa = aggiungere un oggetto con le coordinate).
- `src/components/story/art.tsx`: i disegni (SVG) di J, Ali e del camion.
- `src/components/story/shapes.ts`: trasforma disegni, logo e terre emerse in
  nuvole di punti (una per scena).
- `src/components/story/particles.ts`: il motore a particelle (three.js, WebGL)
  che passa da una nuvola all'altra.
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
