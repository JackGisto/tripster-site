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

export type Who = "j" | "ali";

/** Una frase raccontata in due voci: quella di J e quella di Ali. */
export type Voiced = Record<Who, string>;

export const PEOPLE: Record<Who, { name: string; role: string; choose: string }> = {
  j: { name: "J", role: "Guida, salda, rompe, ripara", choose: "Vivi il viaggio come J" },
  ali: { name: "Ali", role: "Filma, monta, scrive, decide", choose: "Vivi il viaggio come Ali" },
};

export const HERO = {
  kicker: "Viaggio · Scoperta · Volontariato",
  line: "Due persone, un camion dei pompieri del 1995 e il mondo davanti. Con gli occhi di chi vuoi viverlo?",
  cue: "Scorri per partire",
};

/*
 * ATTENZIONE: i testi in prima persona sono una prima stesura scritta da
 * Claude. Vanno riletti e riscritti da J e Ali con le loro parole.
 */
export const LINES: Record<string, { kicker?: string; title?: Voiced; body?: Voiced }> = {
  intro: {
    title: {
      j: "Mi chiamo J. Questa è la storia di come ho preso Ali per mano e abbiamo cambiato strada.",
      ali: "Sono Ali. Questa è la storia di come io e J abbiamo smesso di rimandare.",
    },
  },
  before: {
    title: {
      j: "Avevo un lavoro fisso, un affitto e le ferie contate. Non stavo scappando da niente.",
      ali: "Avevamo due vite che funzionavano. Proprio per questo cambiarle faceva paura.",
    },
  },
  idea: {
    title: {
      j: "Una sera in cucina ho buttato lì una battuta su un camion. Ali non ha riso.",
      ali: "J ha fatto una battuta su un camion. Alle due di notte avevo già un foglio di calcolo con i conti.",
    },
  },
  truck: {
    kicker: "MAN 12.232 · 1995",
    title: { j: "Lui.", ali: "Lui." },
    body: {
      j: "Ventisei anni da camion dei vigili del fuoco, sempre pronto a partire e mai portato lontano. L'ho visto in una foto sfocata e in ventiquattro ore era nostro.",
      ali: "Un camion dei pompieri di trent'anni. Gli altri vedevano un rottame, io vedevo già dove sarebbe andato il letto.",
    },
  },
  board: {
    title: {
      j: "Le chiavi in tasca. Salgo e accendo il motore.",
      ali: "Salgo accanto a J, la telecamera accesa.",
    },
  },
  go: {
    title: { j: "Km 0. Si parte.", ali: "Km 0. Si parte." },
  },
  world: {
    kicker: "Prima tratta",
    title: { j: "12 paesi. 13.800 km. Io guido.", ali: "12 paesi. 13.800 km. Io racconto." },
    body: {
      j: "Il percorso cambierà: confini, visti, meteo, guasti. Questa mappa è un'intenzione, non una promessa.",
      ali: "Cambierà tutto: i confini, i visti, il meteo, noi. Questa mappa è un'intenzione, non una promessa.",
    },
  },
  volunteer: {
    kicker: "Lungo la strada",
    title: {
      j: "Dove serve una mano, ci fermiamo.",
      ali: "Ci fermiamo dove possiamo essere utili.",
    },
    body: {
      j: "Costruire, riparare, aggiustare: le cose che so fare, messe a disposizione di chi incontriamo.",
      ali: "Insegnare, raccontare, ascoltare. Il viaggio non è solo andare: è restare abbastanza da essere utili.",
    },
  },
};

/** Le fasi della trasformazione, in due voci. */
export const BUILD: { code: string; title: string; body: Voiced }[] = [
  {
    code: "01",
    title: "Lo smontaggio",
    body: {
      j: "Via la scala, la pompa, i cassoni. Sotto c'era un telaio sano e io ero felice come un bambino.",
      ali: "Ho filmato ogni vite e segnato ogni pezzo. Qualcuno doveva ricordarsi dove andava tutto.",
    },
  },
  {
    code: "02",
    title: "La cellula",
    body: {
      j: "Misurare, saldare, rimisurare. La cellula è salita sul telaio al primo colpo. Quasi.",
      ali: "Il giorno in cui la cellula è salita sul telaio ho capito che quella era casa nostra.",
    },
  },
  {
    code: "03",
    title: "Gli impianti",
    body: {
      j: "Cavi, tubi, pannelli solari. Ogni errore possibile l'ho fatto almeno una volta.",
      ali: "Finestre, luce, acqua calda: ogni centimetro dentro ha un motivo per essere lì.",
    },
  },
  {
    code: "04",
    title: "4x4, pronto per tutto",
    body: {
      j: "Gomme da fuoristrada, snorkel, piastre da sabbia. Ora va dove la strada finisce.",
      ali: "Ora il camion è pronto. E anche noi, più o meno.",
    },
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
