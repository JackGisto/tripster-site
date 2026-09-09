/**
 * WATCH THE JOURNEY.
 *
 * YouTube is the main stage; this site is the archive that points at it.
 * An episode without a `youtubeId` renders as "in lavorazione" rather than
 * disappearing — the schedule is part of the story.
 */

export type Episode = {
  id: string;
  /** EP 01, EP 02 … printed large. */
  number: string;
  title: string;
  /** One line. Enough to make someone press play. */
  logline: string;
  /** Present once published. Absent means the episode is still being cut. */
  youtubeId?: string;
  duration?: string;
  date?: string;
  dateISO?: string;
  seed: number;
  mood: "dusk" | "dust" | "steel" | "night";
};

export const EPISODES: Episode[] = [
  {
    id: "ep-00",
    number: "EP 00",
    title: "Abbiamo comprato un camion dei pompieri",
    logline:
      "Come si finisce a fare un'offerta su un mezzo di dodici tonnellate senza avere la patente per guidarlo.",
    duration: "14 min",
    date: "Episodio pilota",
    dateISO: "2025-02-01",
    seed: 101,
    mood: "dust",
  },
  {
    id: "ep-01",
    number: "EP 01",
    title: "Lo abbiamo smontato tutto",
    logline:
      "Pompa, cassoni, manichette, trent'anni di servizio. Sotto c'era un telaio che non aspettava altro.",
    duration: "21 min",
    date: "Capitolo 02",
    dateISO: "2025-04-12",
    seed: 202,
    mood: "steel",
  },
  {
    id: "ep-02",
    number: "EP 02",
    title: "Costruire una casa che si muove",
    logline:
      "La cellula abitativa, dai primi pannelli alla prima notte dormita dentro. Con tutti gli errori inclusi.",
    duration: "26 min",
    date: "Capitolo 03",
    dateISO: "2025-08-05",
    seed: 303,
    mood: "dusk",
  },
  {
    id: "ep-03",
    number: "EP 03",
    title: "L'impianto che prendeva fuoco",
    logline:
      "Sei settimane di progettazione elettrica buttate in novanta secondi da un elettricista con trent'anni di camion.",
    date: "In lavorazione",
    seed: 404,
    mood: "night",
  },
  {
    id: "ep-04",
    number: "EP 04",
    title: "Il collaudo",
    logline:
      "Romperlo vicino a casa, prima di romperlo lontano. Un mese di viaggi brevi per scoprire cosa non funziona.",
    date: "Prossimamente",
    seed: 505,
    mood: "dust",
  },
];

/** The episode featured at the top of /videos and on the homepage. */
export const FEATURED_EPISODE = EPISODES[2];
