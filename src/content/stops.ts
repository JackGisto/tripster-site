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
  /**
   * Città di passaggio prima di arrivare alla tappa: [lat, lon]. Servono a
   * disegnare una strada credibile invece di una linea in linea d'aria.
   * Con "nave" quel pezzo si fa via mare.
   */
  via?: Via[];
};

export type Via = readonly [number, number] | readonly [number, number, "nave"];

export const STOPS: Stop[] = [
  {
    id: "italia",
    code: "00",
    name: "Km 0",
    country: "Italia",
    lat: 45.46,
    lon: 9.19,
    note: "Qui il camion sta diventando casa. A metà 2027 si accende il motore, davanti alle famiglie e agli sponsor.",
  },
  {
    id: "balcani",
    code: "01",
    name: "Balcani",
    country: "Europa",
    lat: 43.86,
    lon: 18.41,
    via: [[45.44, 12.33], [45.65, 13.78], [46.05, 14.5], [45.81, 15.98], [45.16, 18.0]],
    note: "I primi confini, le prime strade strette. Lì il camion smetterà di essere un progetto.",
  },
  {
    id: "turchia",
    code: "02",
    name: "Anatolia",
    country: "Turchia",
    lat: 38.64,
    lon: 34.83,
    via: [[43.86, 18.41], [43.86, 20.4], [43.32, 21.9], [42.7, 23.32], [42.15, 24.75], [41.01, 28.98], [40.77, 30.4], [39.93, 32.86]],
    note: "La porta verso l'Asia.",
  },
  {
    id: "pamir",
    code: "03",
    name: "Pamir Highway",
    country: "Asia centrale",
    lat: 38.5,
    lon: 73.5,
    via: [[39.75, 37.02], [39.9, 41.27], [39.4, 44.1], [38.08, 46.29], [36.68, 48.5], [35.7, 51.4], [36.3, 59.6], [37.6, 61.8], [39.77, 64.42], [39.65, 66.96], [38.56, 68.78], [38.2, 70.6], [37.49, 71.55]],
    note: "La strada che sognavamo dal divano, quando tutto era ancora una battuta.",
  },
  {
    id: "sudest",
    code: "04",
    name: "Sud-est asiatico",
    country: "Asia",
    lat: 13.75,
    lon: 100.5,
    via: [[39.47, 75.99], [38.4, 77.4], [37.1, 79.9], [38.1, 85.5], [38.9, 90.5], [36.4, 94.9], [34.5, 100.2], [30.66, 104.06], [27.9, 102.3], [25.04, 102.7], [21.7, 101.6], [19.89, 102.13], [17.97, 102.6], [15.2, 101.7]],
    note: "Caldo, mercati, comunità da conoscere e raccontare.",
  },
  {
    id: "darwin",
    code: "05",
    name: "Australia",
    country: "Oceania",
    lat: -12.46,
    lon: 130.84,
    via: [[10.5, 99.2], [7.0, 100.47], [3.14, 101.69], [1.35, 103.82]],
    note: "Il camion arriverà via nave. Da qui, la traversata del continente.",
    sea: true,
  },
  {
    id: "sosta",
    code: "06",
    name: "La sosta",
    country: "Australia",
    lat: -27.47,
    lon: 153.03,
    via: [[-14.47, 132.26], [-19.65, 134.19], [-20.73, 139.49], [-23.44, 144.25], [-26.57, 148.79]],
    note: "Ci fermeremo per un periodo a lavorare, prima del grande salto.",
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
    via: [[-33.45, -70.67], [-29.9, -71.25], [-26.4, -70.6], [-23.65, -70.4], [-18.48, -70.31], [-16.4, -71.54], [-15.5, -70.1]],
    note: "Su verso nord, lungo la spina dorsale del continente.",
  },
  {
    id: "centroamerica",
    code: "09",
    name: "Centro America",
    country: "Messico",
    lat: 19.43,
    lon: -99.13,
    via: [[-12.05, -77.04], [-8.11, -79.03], [-4.9, -80.7], [-2.19, -79.89], [-0.18, -78.47], [1.2, -77.3], [4.71, -74.07], [6.24, -75.58], [10.39, -75.48], [9.36, -79.9, "nave"], [8.98, -79.52], [9.93, -84.09], [12.11, -86.24], [13.7, -89.2], [14.63, -90.5], [16.75, -93.1], [17.06, -96.72], [18.9, -98.2]],
    note: "Ancora più a nord, via terra.",
  },
  {
    id: "canada",
    code: "10",
    name: "Canada",
    country: "Nord America",
    lat: 49.28,
    lon: -123.12,
    via: [[20.67, -103.35], [23.25, -106.41], [27.5, -109.9], [29.07, -110.96], [32.22, -110.97], [33.45, -112.07], [36.17, -115.14], [35.37, -119.02], [37.77, -122.42], [40.6, -122.4], [42.33, -122.87], [45.52, -122.68], [47.6, -122.33]],
    note: "La meta, per ora. Poi si vedrà.",
  },
];

/** Indice della sosta in Australia: fin qui la mappa è piatta, poi diventa globo. */
export const FLAT_UNTIL = STOPS.findIndex((s) => s.id === "sosta");

export const ROUTE_NOTE = "Rotta indicativa";
