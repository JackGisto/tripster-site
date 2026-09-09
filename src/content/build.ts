/**
 * FROM FIRE TRUCK TO HOME — the build timeline.
 *
 * Phases are ordered. Each one grows over time: add photos, a video id, more
 * problems and more solutions, without changing the component that renders it.
 */

export type BuildPhase = {
  id: string;
  /** Marker printed on the timeline rail. */
  code: string;
  /** Year or period, monospace. */
  when: string;
  title: string;
  /** Two or three sentences. The timeline is scanned, not read. */
  body: string;
  /** What went wrong. Non-negotiable: every phase has one. */
  problem: string;
  /** What we did about it. */
  solution: string;
  status: "done" | "now" | "next";
  /** Progress of the phase, 0–100. Drives the rail fill. */
  progress: number;
  /** Optional YouTube id once the episode covering this phase is published. */
  youtubeId?: string;
};

export const BUILD: BuildPhase[] = [
  {
    id: "fire-truck",
    code: "00",
    when: "1995 — 2021",
    title: "Fire truck",
    body: "Ventisei anni in una rimessa, con il motore acceso poche ore all'anno e un compito solo: partire subito quando serviva. Nessuno lo ha mai portato lontano. Per un mezzo di trent'anni è la biografia migliore che si possa desiderare.",
    problem: "Un veicolo che non ha quasi mai lavorato ha guarnizioni secche e gomma vecchia ovunque.",
    solution: "Revisione completa di tutto ciò che è gomma, prima ancora di toccare l'estetica.",
    status: "done",
    progress: 100,
  },
  {
    id: "purchase",
    code: "01",
    when: "Inverno",
    title: "L'acquisto",
    body: "Un'asta pubblica, una fotografia sfocata e una decisione presa in ventiquattro ore. Lo abbiamo visto dal vivo per la prima volta il giorno in cui era già nostro.",
    problem: "Comprare un dodici tonnellate senza sapere guidarlo.",
    solution: "Patente C, tre mesi di corso, e un primo viaggio di rientro fatto a 60 all'ora.",
    status: "done",
    progress: 100,
  },
  {
    id: "teardown",
    code: "02",
    when: "Primavera",
    title: "Lo smontaggio",
    body: "Via la pompa, via i cassoni, via le manichette, via tutto quello che serviva a spegnere incendi. Sotto è comparso un telaio nudo e sorprendentemente sano.",
    problem: "Sotto la vernice rossa, ruggine in due punti del longherone.",
    solution: "Sabbiatura, trattamento, zincante. Nessuna scorciatoia: sotto ci dormiamo.",
    status: "done",
    progress: 100,
  },
  {
    id: "cell",
    code: "03",
    when: "Estate",
    title: "La cellula",
    body: "Il momento in cui il progetto ha smesso di essere un camion e ha iniziato a essere una casa. Pannello sandwich, ancoraggi a tre punti, e la prima notte dormita dentro con ancora l'odore di resina.",
    problem: "La cellula rigida su un telaio che si torce è una crepa che aspetta.",
    solution: "Ancoraggio a tre punti: il telaio lavora, la cellula resta ferma.",
    status: "done",
    progress: 100,
  },
  {
    id: "systems",
    code: "04",
    when: "Adesso",
    title: "Gli impianti",
    body: "Elettrico, idraulico, riscaldamento. È la fase meno fotogenica e la più lunga: chilometri di cavo, decine di raccordi, e una quantità di errori che nessuno mostra sui social.",
    problem: "Il primo schema elettrico che avevamo disegnato era sbagliato. Tutto.",
    solution: "Rifatto da capo con un elettricista vero, sezioni corrette e fusibili accessibili.",
    status: "now",
    progress: 65,
  },
  {
    id: "testing",
    code: "05",
    when: "Prossimo",
    title: "Il collaudo",
    body: "Portarlo fuori, romperlo vicino a casa, ripararlo. Meglio scoprire un problema a quaranta chilometri dall'officina che a quattromila.",
    problem: "Da definire — è esattamente questo il punto della fase.",
    solution: "Un mese di viaggi brevi prima di quello lungo.",
    status: "next",
    progress: 0,
  },
  {
    id: "departure",
    code: "06",
    when: "Poi",
    title: "La partenza",
    body: "Il giorno in cui il cancello dell'officina si chiude alle nostre spalle e non c'è più una data di rientro scritta da nessuna parte.",
    problem: "Nessuno.",
    solution: "Nessuna.",
    status: "next",
    progress: 0,
  },
];
