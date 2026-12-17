/**
 * Tutti i testi del racconto, in ordine di apparizione.
 *
 * Le scene animate (src/components/story) leggono da qui: per cambiare una
 * frase non serve toccare l'animazione.
 */

export const SITE = {
  name: "TRIPSTER",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tripster-tales.com",
  title: "TRIPSTER — Due persone, un camion, il mondo",
  description:
    "Il racconto di J e Ali: un camion dei vigili del fuoco del 1995 trasformato con le nostre mani in expedition truck 4x4, e un viaggio intorno al mondo tra scoperta e volontariato.",
  locale: "it_IT",
} as const;

/** I capitoli mostrati nella barra in alto. `label` = etichetta della timeline. */
export const CHAPTERS = [
  { id: "noi", label: "Noi" },
  { id: "camion", label: "Il camion" },
  { id: "trasformazione", label: "La trasformazione" },
  { id: "viaggio", label: "Il viaggio" },
  { id: "mondo", label: "Il mondo" },
  { id: "contatti", label: "Contatti" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];

export const HERO = {
  kicker: "Viaggio · Scoperta · Volontariato",
  line: "Due persone, un camion dei pompieri del 1995 e il mondo davanti.",
  cue: "Scorri per partire",
};

export const CREW = [
  {
    name: "J",
    role: "Guida, salda, rompe, ripara",
    line: "Quello che apre il cofano prima di leggere il manuale.",
  },
  {
    name: "Ali",
    role: "Filma, monta, scrive, decide",
    line: "Quella che il manuale lo ha letto due volte.",
  },
];

export const LINES = {
  intro: "Questa è la storia di J e Ali.",
  before:
    "Avevamo due vite che funzionavano. Non stavamo scappando da niente.",
  idea: "Poi, un martedì sera in cucina, una battuta è diventata un'idea. E l'idea è diventata un piano.",
  truck: {
    kicker: "MAN 12.232 · 1995",
    title: "Lui.",
    body: "Ventisei anni da camion dei vigili del fuoco, sempre pronto a partire e mai portato lontano. Lo abbiamo comprato a un'asta, da una foto sfocata.",
  },
  board: "Le chiavi in tasca. Si sale a bordo.",
  go: "Km 0. Si parte.",
  world: {
    kicker: "Prima tratta",
    title: "12 paesi. 13.800 km.",
    body: "Il percorso cambierà: cambiano i confini, i visti, il meteo, cambiamo noi. Questa mappa è un'intenzione, non una promessa.",
  },
  volunteer: {
    kicker: "Lungo la strada",
    title: "Ci fermiamo dove serve una mano.",
    body: "Progetti di volontariato, comunità, persone che incontriamo. Il viaggio non è solo andare: è restare abbastanza da essere utili.",
  },
};

/** Le fasi della trasformazione, una per ogni passo dell'animazione del camion. */
export const BUILD = [
  {
    code: "01",
    title: "Lo smontaggio",
    body: "Via la scala, la pompa, i cassoni, le manichette. Sotto è comparso un telaio nudo e sorprendentemente sano.",
  },
  {
    code: "02",
    title: "La cellula",
    body: "Il momento in cui il camion ha smesso di essere un camion ed è diventato una casa.",
  },
  {
    code: "03",
    title: "Gli impianti",
    body: "Finestre, pannelli solari, acqua, riscaldamento. Chilometri di cavo e una quantità di errori che nessuno mostra sui social.",
  },
  {
    code: "04",
    title: "4x4, pronto per tutto",
    body: "Gomme da fuoristrada, snorkel, piastre da sabbia. Meglio rompere qualcosa a quaranta chilometri da casa che a quattromila.",
  },
];

export const OUTRO = {
  kicker: "Il viaggio è appena iniziato",
  title: "Vieni con noi.",
  body: "Seguici, scrivici, proponi una tappa o un progetto in cui possiamo dare una mano.",
};

/**
 * Contatti. ATTENZIONE: handle ed email sono segnaposto da confermare con Jack.
 */
export const CONTACTS = [
  { label: "Instagram", handle: "@tripster", href: "https://www.instagram.com/tripster" },
  { label: "YouTube", handle: "@tripster", href: "https://www.youtube.com/@tripster" },
  { label: "TikTok", handle: "@tripster", href: "https://www.tiktok.com/@tripster" },
  { label: "Email", handle: "ciao@tripster-tales.com", href: "mailto:ciao@tripster-tales.com" },
];
