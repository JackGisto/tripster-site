/**
 * THE JOURNEY — the map.
 *
 * Adding a tappa is one object with coordinates. The map projects it,
 * connects it to the previous stop and draws the route automatically.
 * Order in this array is the order of travel.
 */

export type StopStatus = "done" | "now" | "next";

export type Stop = {
  id: string;
  /** Sequence marker on the map and in the list. */
  code: string;
  name: string;
  country: string;
  /** ISO 3166-1 alpha-2, used for the small country tag. */
  iso: string;
  lat: number;
  lon: number;
  status: StopStatus;
  /** Approximate cumulative distance from KM 0. */
  km: number;
  /** One or two sentences. What this place is to us. */
  note: string;
  /** Optional link to the story or episode filmed here. */
  storyId?: string;
  /** True for the ferry crossing — drawn as a dashed leg. */
  sea?: boolean;
};

export const STOPS: Stop[] = [
  {
    id: "km-0",
    code: "00",
    name: "Km 0",
    country: "Italia",
    iso: "IT",
    lat: 45.4642,
    lon: 9.19,
    status: "done",
    km: 0,
    note: "Un capannone in affitto, un compressore rumoroso e due persone che hanno detto di sì a qualcosa di più grande di loro.",
    storyId: "il-capannone",
  },
  {
    id: "ljubljana",
    code: "01",
    name: "Lubiana",
    country: "Slovenia",
    iso: "SI",
    lat: 46.056,
    lon: 14.505,
    status: "next",
    km: 500,
    note: "Il primo confine. Nel 2026 attraversarlo non significa niente, e proprio per questo significa tutto: è il momento in cui il camion smette di essere un progetto.",
  },
  {
    id: "split",
    code: "02",
    name: "Spalato",
    country: "Croazia",
    iso: "HR",
    lat: 43.508,
    lon: 16.44,
    status: "next",
    km: 1050,
    note: "Costa, pietra bianca e il primo test serio dell'impianto idrico sotto il sole vero.",
  },
  {
    id: "tirana",
    code: "03",
    name: "Tirana",
    country: "Albania",
    iso: "AL",
    lat: 41.327,
    lon: 19.818,
    status: "next",
    km: 1720,
    note: "Le strade iniziano a fare sul serio. Ci hanno detto che è qui che si capisce se hai scelto le gomme giuste.",
  },
  {
    id: "thessaloniki",
    code: "04",
    name: "Salonicco",
    country: "Grecia",
    iso: "GR",
    lat: 40.64,
    lon: 22.944,
    status: "next",
    km: 2340,
    note: "Ultima Europa comoda. Da qui in poi la parola «officina» inizia a voler dire qualcosa di diverso.",
  },
  {
    id: "cappadocia",
    code: "05",
    name: "Cappadocia",
    country: "Türkiye",
    iso: "TR",
    lat: 38.643,
    lon: 34.828,
    status: "next",
    km: 3900,
    note: "Il primo posto che abbiamo messo sulla mappa. Prima ancora del camion, prima ancora del progetto.",
  },
  {
    id: "tbilisi",
    code: "06",
    name: "Tbilisi",
    country: "Georgia",
    iso: "GE",
    lat: 41.716,
    lon: 44.783,
    status: "next",
    km: 5200,
    note: "Caucaso. Passi alti, benzina strana, e la reputazione di essere il posto più ospitale di tutto il percorso.",
  },
  {
    id: "baku",
    code: "07",
    name: "Baku",
    country: "Azerbaigian",
    iso: "AZ",
    lat: 40.409,
    lon: 49.867,
    status: "next",
    km: 6000,
    note: "Si aspetta il traghetto. Non c'è un orario: c'è una nave che parte quando è piena.",
  },
  {
    id: "aktau",
    code: "08",
    name: "Aktau",
    country: "Kazakistan",
    iso: "KZ",
    lat: 43.651,
    lon: 51.158,
    status: "next",
    km: 6400,
    sea: true,
    note: "Dall'altra parte del Caspio. Da qui inizia l'Asia centrale e finisce ogni certezza sui tempi di percorrenza.",
  },
  {
    id: "samarkand",
    code: "09",
    name: "Samarcanda",
    country: "Uzbekistan",
    iso: "UZ",
    lat: 39.654,
    lon: 66.975,
    status: "next",
    km: 8100,
    note: "Un nome che da bambini sembrava inventato. Ci arriveremo con un camion dei pompieri.",
  },
  {
    id: "pamir",
    code: "10",
    name: "Pamir Highway",
    country: "Tagikistan",
    iso: "TJ",
    lat: 37.489,
    lon: 71.55,
    status: "next",
    km: 9400,
    note: "Quattromila metri di quota, asfalto inesistente e la ragione tecnica per cui abbiamo scelto un motore aspirato meccanico.",
  },
  {
    id: "song-kul",
    code: "11",
    name: "Song-Kul",
    country: "Kirghizistan",
    iso: "KG",
    lat: 41.85,
    lon: 75.13,
    status: "next",
    km: 10300,
    note: "Un lago a tremila metri, yurte, e nessun segnale telefonico per giorni. Il posto in cui vogliamo scoprire se questa vita ci piace davvero.",
  },
  {
    id: "ulaanbaatar",
    code: "12",
    name: "Ulaanbaatar",
    country: "Mongolia",
    iso: "MN",
    lat: 47.886,
    lon: 106.906,
    status: "next",
    km: 13800,
    note: "La fine della prima tratta e l'inizio della domanda vera: e adesso, da che parte?",
  },
];

/** The leg currently being planned. Shown as the map's headline. */
export const CURRENT_LEG = {
  code: "LEG 01",
  title: "Verso est",
  from: "Italia",
  to: "Mongolia",
  countries: 12,
  km: 13800,
  note: "Il percorso cambierà. Cambiano i confini, cambiano i visti, cambia il meteo, cambiamo noi. Questa mappa è una intenzione, non una promessa.",
} as const;
