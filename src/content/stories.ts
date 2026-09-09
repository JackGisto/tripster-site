/**
 * STORIES FROM THE ROAD.
 *
 * Documentaries and long-form pieces. Each story gets its own route at
 * /stories/[slug]/ and its own Open Graph card. `body` is an array of
 * paragraphs; `pull` is the sentence set large in the middle of the page.
 */

export type StoryCategory = "documentario" | "costruzione" | "persone" | "diario";

export type Story = {
  slug: string;
  code: string;
  title: string;
  /** Deck line under the title. */
  standfirst: string;
  place: string;
  /** Human-readable, and `dateISO` for machines. */
  date: string;
  dateISO: string;
  category: StoryCategory;
  /** Runtime, when there is a film. */
  duration?: string;
  youtubeId?: string;
  /** Seed for the generated cover art. Same seed, same image, forever. */
  seed: number;
  /** Cover art mood — picks the palette of the generated still. */
  mood: "dusk" | "dust" | "steel" | "night";
  pull: string;
  body: string[];
};

export const STORIES: Story[] = [
  {
    slug: "il-capannone",
    code: "S01",
    title: "Il capannone",
    standfirst:
      "Quattrocento giorni dentro un edificio senza riscaldamento, a costruire una casa che non sta ferma.",
    place: "Nord Italia",
    date: "Inverno",
    dateISO: "2025-01-15",
    category: "costruzione",
    duration: "18 min",
    seed: 1027,
    mood: "steel",
    pull: "Nessuno ti dice che la parte difficile non è il viaggio. È il capannone.",
    body: [
      "Ci sono due modi di raccontare la costruzione di un expedition truck. Il primo è quello che funziona sui social: un time-lapse, una musica, il prima e il dopo. Dura quaranta secondi e sembra facile.",
      "Il secondo è dire la verità. La verità è che per quattrocento giorni siamo entrati in un capannone freddo alle sette di sera, dopo il lavoro, e ne siamo usciti a mezzanotte con le mani nere e la sensazione di non aver concluso niente.",
      "La verità è che abbiamo rifatto lo schema elettrico tre volte. Che una volta abbiamo forato un serbatoio pieno. Che abbiamo litigato, seriamente, per la posizione di una finestra.",
      "E la verità è anche che la prima notte in cui abbiamo dormito dentro, con la resina che puzzava ancora e il riscaldamento che non funzionava, era il posto più bello in cui fossimo mai stati.",
    ],
  },
  {
    slug: "lo-schema-sbagliato",
    code: "S02",
    title: "Lo schema sbagliato",
    standfirst:
      "Come abbiamo progettato un intero impianto elettrico da autodidatti, e perché lo abbiamo buttato via.",
    place: "Officina",
    date: "Primavera",
    dateISO: "2025-04-02",
    category: "costruzione",
    duration: "12 min",
    seed: 4411,
    mood: "steel",
    pull: "Ci sono errori che costano soldi e errori che costano il viaggio. Questo era il secondo tipo.",
    body: [
      "Avevamo passato sei settimane su un foglio. Sezioni dei cavi, posizione dei fusibili, dimensionamento del pacco batterie. Eravamo orgogliosi.",
      "Poi è venuto a vederlo un elettricista con trent'anni di camion alle spalle. Ha guardato il foglio per novanta secondi e ha detto una frase sola: «Questo prende fuoco».",
      "Non l'ha detto per essere crudele. L'ha detto perché era vero. Avevamo sottodimensionato la linea principale e messo i fusibili in un punto in cui, con la cellula montata, non ci saremmo più arrivati.",
      "Abbiamo rifatto tutto. Ci sono voluti due mesi. È il consiglio più caro che abbiamo mai ricevuto gratis, e l'unico motivo per cui questa storia si può raccontare al passato.",
    ],
  },
  {
    slug: "chi-ci-ha-detto-di-no",
    code: "S03",
    title: "Chi ci ha detto di no",
    standfirst:
      "Le persone che hanno provato a fermarci, e perché avevano quasi tutte ragione.",
    place: "Ovunque",
    date: "Un anno intero",
    dateISO: "2025-06-20",
    category: "persone",
    seed: 7712,
    mood: "dusk",
    pull: "Nessuno ci ha detto che era impossibile. Ci hanno detto che era una cattiva idea. È molto peggio.",
    body: [
      "C'è una versione romantica di questa storia in cui tutti applaudono. Non è la nostra.",
      "Le persone che ci vogliono bene hanno fatto domande precise: e la pensione? e se uno dei due si ammala? e quando tornate, cosa fate? Erano domande giuste. Non avevamo risposte, e continuiamo a non averne.",
      "Quello che abbiamo capito, lentamente, è che «no» quasi sempre voleva dire «ho paura per voi». Sono due frasi diverse e per un anno le abbiamo confuse.",
      "Adesso, quando qualcuno ci dice che è una follia, non discutiamo più. Lo invitiamo a vedere il camion. Funziona quasi sempre.",
    ],
  },
  {
    slug: "dodici-tonnellate",
    code: "S04",
    title: "Dodici tonnellate",
    standfirst:
      "Imparare a guidare un mezzo pesante a trentadue anni, partendo da zero assoluto.",
    place: "Autoscuola",
    date: "Autunno",
    dateISO: "2024-10-08",
    category: "diario",
    duration: "9 min",
    seed: 9088,
    mood: "dust",
    pull: "Il camion pesa come sei automobili. Te ne accorgi la prima volta che devi fermarti.",
    body: [
      "Non avevamo la patente C. Non avevamo mai guidato niente di più grande di un furgone da trasloco.",
      "La prima lezione è durata due ore e per la maggior parte del tempo siamo stati fermi in un piazzale, a imparare dove finisce il veicolo quando non lo vedi.",
      "L'istruttore ripeteva una cosa sola: «tu non guidi, tu prevedi». Con dodici tonnellate ogni decisione va presa duecento metri prima. È una lezione che si è rivelata utile ben oltre la strada.",
    ],
  },
  {
    slug: "la-prima-notte",
    code: "S05",
    title: "La prima notte",
    standfirst:
      "Trentasei ore dopo aver chiuso l'ultima parete, abbiamo dormito dentro. Non era finito niente.",
    place: "Parcheggio di un capannone",
    date: "Estate",
    dateISO: "2025-07-30",
    category: "diario",
    seed: 3355,
    mood: "night",
    pull: "Non c'era il riscaldamento, non c'era l'acqua, non c'era la luce. C'era il tetto, e bastava.",
    body: [
      "Tecnicamente non si poteva ancora dormire dentro. Mancavano gli impianti, mancava il pavimento finito, mancava metà di tutto.",
      "Lo abbiamo fatto lo stesso, con due sacchi a pelo e una lampada da campeggio, in un parcheggio industriale a duecento metri dall'officina.",
      "Alle tre di notte si è alzato il vento e la cellula non si è mossa di un millimetro. Abbiamo passato dieci minuti in silenzio ad ascoltarla non muoversi. Poi Ali ha detto: «funziona».",
      "È il momento in cui il progetto ha smesso di essere una scommessa.",
    ],
  },
  {
    slug: "cosa-portiamo",
    code: "S06",
    title: "Cosa portiamo",
    standfirst:
      "Due vite intere ridotte a otto metri quadri. L'inventario, senza filtri.",
    place: "Cellula",
    date: "Adesso",
    dateISO: "2026-01-10",
    category: "diario",
    seed: 6120,
    mood: "dust",
    pull: "Abbiamo tenuto un cacciavite di nostro nonno e buttato via un armadio intero. Il criterio non era il peso.",
    body: [
      "Otto metri quadri obbligano a essere onesti. Ogni oggetto che sale deve giustificare il proprio volume, e quasi nessuno ci riesce.",
      "Fuori sono usciti quattro sacchi di vestiti, tre scatoloni di libri, un servizio di piatti mai usato e la certezza che possedere le cose fosse importante.",
      "Dentro sono entrati: attrezzi, pezzi di ricambio, due macchine fotografiche, un hard disk, una moka, e una quantità di caffè che a chiunque sembrerebbe eccessiva e a noi sembra il minimo sindacale.",
    ],
  },
];

export const CATEGORY_LABEL: Record<StoryCategory, string> = {
  documentario: "Documentario",
  costruzione: "Costruzione",
  persone: "Persone",
  diario: "Diario",
};

export function getStory(slug: string): Story | undefined {
  return STORIES.find((s) => s.slug === slug);
}
