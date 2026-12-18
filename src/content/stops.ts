/**
 * La rotta, sulla mappa e sul globo.
 *
 * È indicativa: Jack e Ali decideranno il percorso strada facendo. Direzione
 * est, sosta di lavoro in Australia, nave per il Sud America, poi via terra
 * fino al Canada. Ogni tappa è un oggetto con coordinate: la mappa la unisce
 * alla precedente. `sea` = ci si arriva via nave (tratto tratteggiato).
 */

export type Stop = {
  id: string;
  code: string;
  name: string;
  /** Paese o regione. */
  country: string;
  lat: number;
  lon: number;
  note: string;
  sea?: boolean;
};

export const STOPS: Stop[] = [
  {
    id: "italia",
    code: "00",
    name: "Km 0",
    country: "Italia",
    lat: 45.46,
    lon: 9.19,
    note: "Qui il camion è diventato casa. A metà 2027 si accende il motore, davanti alle famiglie e agli sponsor.",
  },
  {
    id: "balcani",
    code: "01",
    name: "Balcani",
    country: "Europa",
    lat: 43.86,
    lon: 18.41,
    note: "I primi confini, le prime strade strette. Il camion smette di essere un progetto.",
  },
  {
    id: "turchia",
    code: "02",
    name: "Anatolia",
    country: "Turchia",
    lat: 38.64,
    lon: 34.83,
    note: "La porta verso l'Asia.",
  },
  {
    id: "pamir",
    code: "03",
    name: "Pamir Highway",
    country: "Asia centrale",
    lat: 38.5,
    lon: 73.5,
    note: "La strada che sognavamo dal divano, quando tutto era ancora una battuta.",
  },
  {
    id: "sudest",
    code: "04",
    name: "Sud-est asiatico",
    country: "Asia",
    lat: 13.75,
    lon: 100.5,
    note: "Caldo, mercati, comunità da conoscere e raccontare.",
  },
  {
    id: "darwin",
    code: "05",
    name: "Australia",
    country: "Oceania",
    lat: -12.46,
    lon: 130.84,
    note: "Il camion arriva via nave. Inizia la traversata del continente.",
    sea: true,
  },
  {
    id: "sosta",
    code: "06",
    name: "La sosta",
    country: "Australia",
    lat: -27.47,
    lon: 153.03,
    note: "Ci fermiamo per un periodo a lavorare, prima del grande salto.",
  },
  {
    id: "sudamerica",
    code: "07",
    name: "Sud America",
    country: "Cile",
    lat: -33.05,
    lon: -71.62,
    note: "Dall'altra parte del Pacifico, in nave.",
    sea: true,
  },
  {
    id: "ande",
    code: "08",
    name: "Le Ande",
    country: "Perù",
    lat: -13.53,
    lon: -71.97,
    note: "Su verso nord, lungo la spina dorsale del continente.",
  },
  {
    id: "centroamerica",
    code: "09",
    name: "Centro America",
    country: "Messico",
    lat: 19.43,
    lon: -99.13,
    note: "Ancora più a nord, via terra.",
  },
  {
    id: "canada",
    code: "10",
    name: "Canada",
    country: "Nord America",
    lat: 49.28,
    lon: -123.12,
    note: "La meta, per ora. Poi si vedrà.",
  },
];

/** Indice della sosta in Australia: fin qui la mappa è piatta, poi diventa globo. */
export const FLAT_UNTIL = STOPS.findIndex((s) => s.id === "sosta");

export const ROUTE_NOTE = "Rotta indicativa";
