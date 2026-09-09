/**
 * SHOP — architecture first, commerce later.
 *
 * Products are declared here so the grid, the routing and the metadata all
 * exist already. Wiring a checkout means giving each item a `buyUrl`.
 */

export type Product = {
  id: string;
  code: string;
  name: string;
  line: string;
  price?: string;
  /** Present only when the item is actually purchasable. */
  buyUrl?: string;
  status: "coming" | "live";
  seed: number;
};

export const PRODUCTS: Product[] = [
  {
    id: "patch-km0",
    code: "M01",
    name: "Patch KM 0",
    line: "Ricamata, cucita a mano su qualsiasi cosa abbia una tasca. La prima che abbiamo disegnato.",
    status: "coming",
    seed: 11,
  },
  {
    id: "tee-12232",
    code: "M02",
    name: "T-shirt 12.232",
    line: "Cotone pesante, serigrafia a un colore, il numero di telaio sul petto.",
    status: "coming",
    seed: 22,
  },
  {
    id: "map-leg-01",
    code: "M03",
    name: "Stampa Leg 01",
    line: "La mappa della prima tratta, stampata grande. Il percorso cambierà: questa resta com'era all'inizio.",
    status: "coming",
    seed: 33,
  },
  {
    id: "notebook",
    code: "M04",
    name: "Quaderno di bordo",
    line: "Lo stesso su cui segniamo consumi, guasti e nomi di persone. Righe, coordinate, pagine da rovinare.",
    status: "coming",
    seed: 44,
  },
];

export const SHOP_NOTE =
  "Non vendiamo ancora niente. Quando lo faremo, ogni oggetto servirà a pagare una parte precisa del viaggio e lo scriveremo su questa pagina.";
