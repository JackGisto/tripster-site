/**
 * The homepage is one continuous story, not a stack of sections.
 * These are its chapters, in order. The scroll engine reads this array.
 */

export type Chapter = {
  id: string;
  code: string;
  /** The huge line. Kept short enough to set at 12vw without breaking. */
  headline: string;
  /** Second line of the headline, when the line needs a beat. */
  headlineSecond?: string;
  /** Body copy. Two sentences maximum — the scroll does the rest. */
  body: string;
  /** Monospace read-out anchored to the chapter. */
  readout: string;
  /** Where this chapter sends you, if anywhere. */
  cta?: { label: string; href: string };
};

export const CHAPTERS: Chapter[] = [
  {
    id: "bought",
    code: "01",
    headline: "Abbiamo comprato",
    headlineSecond: "un camion dei pompieri.",
    body: "Un MAN 12.232 del 1995, ventisei anni passati in una rimessa ad aspettare emergenze che quasi non arrivavano. Lo abbiamo visto dal vivo il giorno dopo averlo pagato.",
    readout: "MAN 12.232 · 1995 · 12 t",
    cta: { label: "Il camion", href: "/truck/" },
  },
  {
    id: "tore",
    code: "02",
    headline: "Poi lo abbiamo",
    headlineSecond: "smontato tutto.",
    body: "Via la pompa, via i cassoni, via trent'anni di servizio. Sotto la vernice rossa c'era ruggine in due punti e un telaio che non aspettava altro.",
    readout: "TEARDOWN · 118 giorni · 2 punti di ruggine",
  },
  {
    id: "built",
    code: "03",
    headline: "Ci abbiamo",
    headlineSecond: "costruito una casa.",
    body: "Otto metri quadri, ancorati al telaio in tre punti perché il camion possa torcersi sugli sterrati senza spaccare le pareti. La prima notte dentro puzzava di resina.",
    readout: "CELLULA · 8 m² · ancoraggio 3 punti",
    cta: { label: "La costruzione", href: "/truck/#build" },
  },
  {
    id: "leave",
    code: "04",
    headline: "E adesso",
    headlineSecond: "si parte.",
    body: "Non c'è una data di rientro scritta da nessuna parte. C'è una direzione, dodici paesi sulla carta e la certezza che il percorso cambierà.",
    readout: "LEG 01 · 13.800 km · 12 paesi",
    cta: { label: "La mappa", href: "/journey/" },
  },
  {
    id: "world",
    code: "05",
    headline: "Il mondo",
    headlineSecond: "è il prossimo capitolo.",
    body: "La parte importante di questo viaggio non è ancora iniziata. È esattamente per questo che ha senso guardarla dall'inizio.",
    readout: "STATUS · IN COSTRUZIONE",
    cta: { label: "Entra nel viaggio", href: "/#tripsters" },
  },
];
