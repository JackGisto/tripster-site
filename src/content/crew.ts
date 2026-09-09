/**
 * TWO PEOPLE. ONE CRAZY IDEA.
 *
 * Not two founder cards. A sequence of moments, told in order.
 */

export type CrewMoment = {
  code: string;
  when: string;
  title: string;
  body: string;
};

export const CREW_MOMENTS: CrewMoment[] = [
  {
    code: "01",
    when: "Prima",
    title: "Due vite che funzionavano",
    body: "Un contratto a tempo indeterminato ciascuno, un affitto, due macchine, le ferie contate in giorni. Niente di sbagliato. È esattamente questo il punto: non stavamo scappando da niente.",
  },
  {
    code: "02",
    when: "La sera",
    title: "La conversazione",
    body: "È iniziata come una battuta, in cucina, un martedì. Alle due di notte avevamo aperto tre schede del browser con annunci di camion militari. La battuta era finita da un pezzo.",
  },
  {
    code: "03",
    when: "La decisione",
    title: "Il sì",
    body: "Non c'è stato un momento eroico. C'è stato un foglio di calcolo, sei mesi di conti, e la scoperta che la cosa impossibile era, tecnicamente, possibile. Da lì in poi è diventato molto più difficile trovare una scusa.",
  },
  {
    code: "04",
    when: "La preparazione",
    title: "Imparare tutto",
    body: "Patente C, saldatura, elettrotecnica, meccanica diesel, montaggio video, inglese decente, e la pazienza di sbagliare in pubblico. Nessuno dei due partiva da qualcosa.",
  },
  {
    code: "05",
    when: "Adesso",
    title: "Il capannone",
    body: "Il camion c'è. Non è finito. Noi neanche. Questa è la parte del racconto che stiamo scrivendo mentre la vivi con noi.",
  },
  {
    code: "06",
    when: "Poi",
    title: "Il mondo",
    body: "Non abbiamo una data di rientro. Non è una posa: è che non sappiamo scriverla. La sola cosa che sappiamo è la direzione.",
  },
];

export type CrewMember = {
  id: string;
  name: string;
  /** What they actually do, not a job title. */
  role: string;
  line: string;
  seed: number;
};

export const CREW: CrewMember[] = [
  {
    id: "j",
    name: "J",
    role: "Guida, salda, rompe, ripara",
    line: "Quello che apre il cofano prima di leggere il manuale. Metodo discutibile, risultati sorprendenti.",
    seed: 7001,
  },
  {
    id: "ali",
    name: "Ali",
    role: "Filma, monta, scrive, decide",
    line: "Quella che il manuale lo ha letto due volte e sa già che il cofano andava aperto dall'altra parte.",
    seed: 8002,
  },
];
