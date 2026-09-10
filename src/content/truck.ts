/**
 * THE TRUCK.
 *
 * `HOTSPOTS` drive the interactive cutaway on /truck: each entry is anchored
 * to a point on the illustration's own 1200x520 coordinate space, so adding a
 * new part means adding an object here — never editing the SVG component.
 */

export type Hotspot = {
  id: string;
  /** Two-digit marker printed next to the pin. */
  code: string;
  label: string;
  /** One line, spoken plainly. This is what appears on hover. */
  summary: string;
  /** The honest version: what it cost us, what broke, what we learned. */
  detail: string;
  /** Technical read-out, monospace. Left empty when there is nothing to state. */
  spec: string;
  /** Anchor point inside the illustration viewBox. */
  x: number;
  y: number;
  /** Where the callout card opens, so cards never cover their own subject. */
  side: "top" | "bottom";
};

export const HOTSPOTS: Hotspot[] = [
  {
    id: "engine",
    code: "01",
    label: "Motore",
    summary: "Sei cilindri in linea, aspirato, meccanico. Nessuna centralina da consolare.",
    detail:
      "È il motivo per cui abbiamo scelto un mezzo del 1995. Si ripara con le chiavi, non con un laptop. In un villaggio a duemila chilometri da un concessionario, questa non è nostalgia: è autonomia.",
    spec: "6 cil. in linea · diesel · iniezione meccanica",
    x: 270,
    y: 292,
    side: "bottom",
  },
  {
    id: "cab",
    code: "02",
    label: "Cabina",
    summary: "Cabina doppia, avanzata, ribaltabile. Quattro porte e sei posti che non useremo mai tutti.",
    detail:
      "È una cabina da squadra: quattro porte, due file di sedili, nata per portare sei pompieri sul posto. Si ribalta in avanti e apre il motore come un cofano gigante. Dentro non abbiamo aggiunto quasi niente, e la seconda fila resta lì per chi incontreremo.",
    spec: "cabina doppia · avanzata · ribaltabile · 6 posti",
    x: 400,
    y: 190,
    side: "top",
  },
  {
    id: "chassis",
    code: "03",
    label: "Telaio",
    summary: "Longheroni da mezzo antincendio, quattro ruote motrici, assali rigidi.",
    detail:
      "Un mezzo antincendio passa la vita fermo in rimessa e lavora poche ore all'anno. Significa telaio in ottime condizioni e chilometri veri molto bassi. È il regalo nascosto dentro un veicolo di trent'anni.",
    spec: "4x4 · passo 3.600 mm · massa 12 t · assali rigidi",
    x: 990,
    y: 327,
    side: "bottom",
  },
  {
    id: "cell",
    code: "04",
    label: "Cellula abitativa",
    summary: "Costruita da zero. Quattro metri per due. Casa.",
    detail:
      "Pannello sandwich, telaio interno in legno, ancoraggio a tre punti sul telaio così che il camion possa torcersi sugli sterrati senza spaccare la cellula. È la parte che ci ha tolto più notti di sonno e l'unica che, finita, ci ha fatto piangere.",
    spec: "sandwich XPS · ancoraggio a 3 punti · ~8 m²",
    x: 900,
    y: 195,
    side: "top",
  },
  {
    id: "power",
    code: "05",
    label: "Impianto elettrico",
    summary: "Litio, solare, e la libertà di non cercare mai una presa.",
    detail:
      "Il pacco batteria sta sotto il pavimento della cellula, il più in basso possibile. I pannelli sul tetto ricaricano mentre guidiamo e mentre dormiamo. L'obiettivo non era l'autosufficienza totale: era smettere di programmare il viaggio intorno a una colonnina.",
    spec: "LiFePO₄ 600 Ah · 12 V · fotovoltaico 800 W",
    x: 515,
    y: 365,
    side: "bottom",
  },
  {
    id: "water",
    code: "06",
    label: "Acqua",
    summary: "Serbatoi, filtri, e la regola: si beve quello che si è filtrato.",
    detail:
      "Trecento litri divisi in due serbatoi separati, perché un serbatoio solo è un singolo punto di rottura. Filtrazione a tre stadi con lampada UV. Abbiamo imparato a misurare i giorni in litri, non in chilometri.",
    spec: "2 × 150 l · filtrazione 3 stadi + UV",
    x: 700,
    y: 365,
    side: "bottom",
  },
  {
    id: "roof",
    code: "07",
    label: "Tetto",
    summary: "Pannelli, botola, e il posto migliore del veicolo.",
    detail:
      "Sopra ci sono i pannelli solari, la botola panoramica e uno spazio libero abbastanza grande da starci in due la sera. Non è una scelta tecnica. È la scelta più importante di tutto il progetto.",
    spec: "800 W FV · botola 70 × 50 · scaletta posteriore",
    x: 830,
    y: 94,
    side: "top",
  },
  {
    id: "tyres",
    code: "08",
    label: "Ruote",
    summary: "Gomme da fango, gonfiabili dall'interno. Si sgonfiano per la sabbia.",
    detail:
      "Sulla sabbia si scende di pressione, sull'asfalto si risale. Farlo a mano ogni volta è una tortura, quindi c'è un compressore a bordo. La cosa che ci hanno ripetuto tutti: le gomme contano più della trazione.",
    spec: "365/80 R20 · compressore di bordo · doppia scorta",
    x: 880,
    y: 374,
    side: "bottom",
  },
];

/** The specification block. Deliberately short — the truck talks, not the table. */
export const SPECS: { label: string; value: string }[] = [
  { label: "Modello", value: "MAN 12.232" },
  { label: "Anno", value: "1995" },
  { label: "Vita precedente", value: "Vigili del fuoco" },
  { label: "Vita attuale", value: "Expedition truck" },
  { label: "Massa", value: "12 t" },
  { label: "Trazione", value: "4x4" },
  { label: "Cambio", value: "Manuale" },
  { label: "Autonomia gasolio", value: "~1.200 km" },
  { label: "Autonomia acqua", value: "~14 giorni" },
  { label: "Posti in cabina", value: "6" },
  { label: "Posti letto", value: "2" },
  { label: "Centraline da diagnosticare", value: "0" },
];
