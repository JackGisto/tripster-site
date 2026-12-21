/**
 * Tutti i testi del racconto, in ordine di apparizione.
 *
 * Le scene animate (src/components/story) leggono da qui: per cambiare una
 * frase non serve toccare l'animazione.
 *
 * Fatti presi da Jack (18/12/2026) e dalla rubrica su Turisti per Caso.
 * I testi in prima persona di J e di Ali sono una stesura di Claude: vanno
 * riletti e riscritti da loro.
 */

export const SITE = {
  name: "TRIPSTER",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tripster-tales.com",
  title: "TRIPSTER · Due persone, un camion, il mondo",
  description:
    "J e Ali stanno trasformando con le loro mani un camion dei vigili del fuoco del 1995 in un expedition truck 4x4. A metà 2027 partono verso est, tra scoperta e volontariato.",
  locale: "it_IT",
} as const;

/** Capitoli nella barra in alto, in ordine di scroll. */
export const CHAPTERS = [
  { id: "noi", label: "Noi" },
  { id: "camion", label: "Il camion" },
  { id: "missione", label: "La missione" },
  { id: "percorso", label: "Il percorso" },
  { id: "racconto", label: "Il racconto" },
  { id: "partner", label: "Partner" },
  { id: "contatti", label: "Contatti" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];
/** Capitoli raccontati dal "film" a scorrimento; gli altri sono sezioni normali. */
export const FILM_CHAPTERS: ChapterId[] = ["noi", "camion", "missione", "percorso"];

/** Sottotitoli da film all'inizio di ogni scena. */
export const SLATES: Record<string, string> = {
  noi: "Prima del viaggio",
  camion: "Il cantiere, dal 1° giugno 2025",
  missione: "Metà 2027: si parte",
  percorso: "Rotta indicativa",
};

export type Who = "j" | "ali";
/** Chi racconta: "noi" finché il visitatore non sceglie J o Ali. */
export type Voice = "noi" | Who;

/** Una frase in tre voci: noi due, J, Ali. */
export type Voiced = Record<Voice, string>;
const same = (s: string): Voiced => ({ noi: s, j: s, ali: s });

/** Inizio dei lavori sul camion: il contatore parte da qui. */
export const BUILD_START = "2025-06-01";
/** Ore al giorno, stima prudente (Jack: 8-10 ore, quasi ogni giorno). */
export const HOURS_PER_DAY = 8;

export const PEOPLE: Record<Who, { name: string; role: string; line: string; choose: string }> = {
  j: {
    name: "J",
    role: "Perito elettrotecnico · imprenditore",
    line: "32 anni. In Ticino ha costruito la sua azienda partendo da zero. Elettronica e informatica sono la sua passione.",
    choose: "Vivi il viaggio come J",
  },
  ali: {
    name: "Ali",
    role: "Chef · 14 anni di cucine",
    line: "Quattordici anni nelle cucine professionali, gli ultimi al reparto pasta fresca. Ogni mattina il treno per Bellinzona, poi il turno.",
    choose: "Vivi il viaggio come Ali",
  },
};

/** Schermo nero iniziale: tre righe, poi l'alba. */
export const OPENING = [
  "Una chef e un perito elettrotecnico.",
  "Un camion dei vigili del fuoco del 1995.",
  "E il mondo da girare.",
];

export const HERO = {
  kicker: "Viaggio · Scoperta · Volontariato",
  line: "Dal 1° giugno 2025 costruiamo con le nostre mani la casa con cui gireremo il mondo.",
  cue: "Scorri per partire",
};

export const PROMISE = {
  kicker: "Il progetto",
  title: "Stiamo trasformando un camion dei pompieri del 1995 nella casa che ci porterà su cinque continenti.",
  body: "Partiamo a metà 2027, direzione est. Lungo la strada racconteremo le realtà locali che incontriamo e raccoglieremo fondi per aiutarle, di persona.",
  stats: [
    { value: "counter", label: "ore di lavoro sul camion, dal 1° giugno 2025" },
    { value: "5", label: "continenti sulla rotta" },
    { value: "2027", label: "partenza, a metà anno" },
  ],
};

export const LINES: Record<string, { kicker?: string; title?: Voiced; body?: Voiced }> = {
  intro: {
    title: {
      noi: "Siamo J e Ali.",
      j: "Sono J. Questa è la storia di come io e Ali abbiamo cambiato strada.",
      ali: "Sono Ali. Questa è la storia di come io e J abbiamo smesso di rimandare.",
    },
  },
  before: {
    title: {
      noi: "Quattro anni fa ci siamo trasferiti a Bellinzona. Lavoro, casa, una vita che funzionava.",
      j: "In Ticino ho costruito la mia azienda da zero. Funzionava. Ma non bastava.",
      ali: "Io in cucina, J in giro per i clienti, io sul treno ogni mattina. Funzionava. Ma non bastava.",
    },
  },
  idea: {
    title: {
      noi: "Una sera, guardando i video di altri viaggiatori, abbiamo scherzato: «E se lo facessimo anche noi?»",
      j: "Una sera, davanti ai video di altri viaggiatori, ci siamo detti: «E se lo facessimo anche noi?» Era una battuta. Per poco.",
      ali: "Una sera, davanti ai video di altri viaggiatori, è scappata la battuta. Il giorno dopo avevamo già un budget.",
    },
  },
  truck: {
    kicker: "MAN 12.232 · 1995 · ex vigili del fuoco",
    title: same("Lui."),
    body: {
      noi: "Prima pensavamo a un furgone, ma spazio e portata non bastavano. Dopo mesi di ricerche l’abbiamo trovato nel sud della Germania: rosso, pochi chilometri, tenuto benissimo.",
      j: "Il furgone era troppo piccolo. Dopo mesi di annunci l’ho visto: nel sud della Germania, rosso, pochi chilometri. Avevamo dieci giorni per decidere.",
      ali: "Il furgone non bastava. Lui sì: rosso, pochi chilometri, tenuto benissimo. Dieci giorni per decidere, e ne abbiamo usati meno.",
    },
  },
  counter: {
    kicker: "Il cantiere",
    body: {
      noi: "Quasi ogni giorno, sette giorni su sette, dalle 8 alle 10 ore. Con l’aiuto delle nostre famiglie.",
      j: "Quasi ogni giorno, sette su sette, dalle 8 alle 10 ore. E le nostre famiglie sempre lì a dare una mano.",
      ali: "Quasi ogni giorno, sette su sette, dalle 8 alle 10 ore. All’inizio le famiglie non ci credevano. Ora lavorano con noi.",
    },
  },
  go: {
    title: same("Metà 2027. Km 0."),
  },
  world: {
    kicker: "La rotta",
    title: {
      noi: "Europa, Asia, Australia, Sud America, Canada.",
      j: "Europa, Asia, Australia, Sud America, Canada. Io guido.",
      ali: "Europa, Asia, Australia, Sud America, Canada. Io racconto.",
    },
    body: same(
      "In Australia ci fermiamo a lavorare, poi la nave per il Sud America e su, via terra, fino al Canada. Il percorso esatto lo decidiamo strada facendo.",
    ),
  },
};

/**
 * Punti da toccare sul camion, in due momenti: "base" quando arriva il camion
 * dei pompieri, "expedition" a trasformazione finita.
 * `x`/`y` sono coordinate nel disegno del camion (src/components/story/Scene.tsx):
 * ruota posteriore a x 170, anteriore a x 590, cabina da x 476 a 716,
 * terra a y 0, tetto della cellula a y -368.
 */
export type Hotspot = {
  id: string;
  phase: "base" | "expedition";
  x: number;
  y: number;
  k: string;
  title: string;
  v: string;
};

export const HOTSPOTS: Hotspot[] = [
  // ---- il camion com'era ----
  {
    id: "cabina",
    phase: "base",
    x: 540,
    y: -280,
    k: "La cabina",
    title: "MAN 12.232 · 1995",
    v: "Ex vigili del fuoco, trovato nel sud della Germania. Rosso, pochi chilometri, tenuto benissimo.",
  },
  {
    id: "motore",
    phase: "base",
    x: 660,
    y: -150,
    k: "Motore",
    title: "7.000 cc",
    v: "Cambio a 6 marce con le ridotte, per salite ripide e fuoristrada lento.",
  },
  {
    id: "telaio",
    phase: "base",
    x: 330,
    y: -92,
    k: "Telaio",
    title: "Sano, senza ruggine",
    v: "Prima di comprarlo l’abbiamo controllato sotto e sopra e provato su strada. Portata 12 tonnellate.",
  },
  {
    id: "trazione",
    phase: "base",
    x: 590,
    y: -52,
    k: "Trazione",
    title: "4x4 inseribile",
    v: "Trazione integrale quando serve e bloccaggi dei differenziali.",
  },
  {
    id: "misure",
    phase: "base",
    x: 240,
    y: -220,
    k: "Misure",
    title: "7,5 × 2,3 × 3,9 m",
    v: "Lungo 7,5 metri, largo 2,3 e alto 3,9. Tutto quello che ci serve deve stare qui.",
  },
  // ---- l'expedition truck ----
  {
    id: "cellula",
    phase: "expedition",
    x: 110,
    y: -280,
    k: "La cellula",
    title: "La costruiamo noi",
    v: "Carpenteria, lamiera tagliata a mano, isolamento. Nessuno dei due l’aveva mai fatto prima: stiamo imparando lavorando.",
  },
  {
    id: "elettrico",
    phase: "expedition",
    x: 180,
    y: -404,
    k: "Impianto elettrico",
    title: "Lo rifacciamo da zero",
    v: "Pannelli solari sul tetto e un impianto nuovo, progettato da capo, per non dipendere dalle colonnine dei campeggi.",
  },
  {
    id: "ruote",
    phase: "expedition",
    x: 170,
    y: -46,
    k: "Ruote",
    title: "385/65 R22.5",
    v: "Grandi e larghe, fatte per sabbia, fango e sterrati.",
  },
  {
    id: "libretto",
    phase: "expedition",
    x: 650,
    y: -180,
    k: "Documenti",
    title: "Da camion a camper",
    v: "Finiti i lavori in Italia, il camion tornerà in Germania per diventare camper anche sul libretto.",
  },
];

/** Le fasi della trasformazione. */
export const BUILD: { code: string; title: string; body: Voiced }[] = [
  {
    code: "01",
    title: "Lo smontaggio",
    body: {
      noi: "Via tutto quello che serviva ai pompieri. Sotto, un telaio sano da cui ripartire.",
      j: "Via tutto quello che serviva ai pompieri. Sotto c’era un telaio sano, e io ero felice come un bambino.",
      ali: "Via tutto quello che serviva ai pompieri. Ogni pezzo fotografato e segnato, per non perdere niente.",
    },
  },
  {
    code: "02",
    title: "La cellula",
    body: same(
      "Carpenteria, lamiera, isolamento: cose che nessuno dei due aveva mai fatto. Tutorial, appunti, errori, e si ricomincia.",
    ),
  },
  {
    code: "03",
    title: "Gli impianti",
    body: {
      noi: "L’impianto elettrico lo stiamo rifacendo da capo, con i pannelli solari sul tetto. Ogni cavo passa dalle nostre mani.",
      j: "L’impianto elettrico lo sto rifacendo da capo. Qui la mia testa da perito serve davvero.",
      ali: "J sta rifacendo l’impianto elettrico da capo, con i pannelli solari sul tetto. Ogni cavo passa dalle nostre mani.",
    },
  },
  {
    code: "04",
    title: "4x4, e camper sul libretto",
    body: same(
      "Trazione integrale, ridotte, bloccaggi, gomme da 385. Finiti i lavori, il camion tornerà in Germania per diventare camper anche sui documenti.",
    ),
  },
];

export const MISSION = {
  kicker: "La missione",
  title: "Viaggio. Scoperta. Volontariato.",
  pillars: [
    { k: "Viaggio", v: "Verso est, senza fretta, fin dove la strada lo permette." },
    { k: "Scoperta", v: "Cerchiamo le realtà locali, le persone e i piccoli progetti che restano fuori dalle guide." },
    { k: "Volontariato", v: "Raccogliamo fondi attraverso i nostri canali e li consegniamo noi, di persona, a chi li usa." },
  ],
};

export const FILM_END = {
  kicker: "Partenza: metà 2027",
  title: "C’è ancora posto a bordo.",
  body: "Qui sotto trovi i nostri canali e come viaggiare con noi da partner.",
};

/* ------------------------------------------------------------------ */
/*  Sezioni dopo il film                                               */
/* ------------------------------------------------------------------ */

/**
 * Email per sponsor e stampa.
 * ATTENZIONE: segnaposto, da confermare con Jack.
 */
export const EMAIL = "ciao@tripster-tales.com";

/**
 * Canali. `audience` è facoltativo: quando Jack manda i numeri, scriverli qui
 * (es. "12.400 follower") e compaiono sulla scheda.
 */
export const CHANNELS: {
  label: string;
  icon: "instagram" | "youtube" | "facebook" | "linkedin" | "patreon" | "article";
  handle: string;
  href: string;
  what: string;
  audience?: string;
}[] = [
  {
    label: "Instagram",
    icon: "instagram",
    handle: "@tripster.tales",
    href: "https://www.instagram.com/tripster.tales",
    what: "Il diario di ogni giorno: reel, storie, il cantiere in diretta.",
  },
  {
    label: "YouTube",
    icon: "youtube",
    handle: "@tripster_tales_official",
    href: "https://www.youtube.com/@tripster_tales_official",
    what: "I racconti lunghi: la costruzione, le tappe, le persone.",
  },
  {
    label: "Turisti per Caso",
    icon: "article",
    handle: "Rubrica mensile",
    href: "https://turistipercaso.it/consigli-e-itinerari-di-viaggio/tripster",
    what: "Ogni mese un capitolo del progetto, scritto da noi.",
  },
  {
    label: "Facebook",
    icon: "facebook",
    handle: "TRIPSTERtales",
    href: "https://www.facebook.com/TRIPSTERtales",
    what: "Aggiornamenti e album per chi ci segue da qui.",
  },
  {
    label: "LinkedIn",
    icon: "linkedin",
    handle: "Tripster Tales",
    href: "https://www.linkedin.com/in/tripster-tales-3634a9365/",
    what: "Il progetto per aziende e partner.",
  },
  {
    label: "Patreon",
    icon: "patreon",
    handle: "tripster_tales",
    href: "https://www.patreon.com/tripster_tales",
    what: "Il dietro le quinte, per chi ci sostiene.",
  },
];

export const STORY_SECTION = {
  kicker: "Il racconto",
  title: "Ogni mese, un capitolo nuovo.",
  body: "Da settembre 2025 scriviamo una rubrica mensile su Turisti per Caso e mostriamo il cantiere su Instagram e YouTube. In viaggio racconteremo le tappe e le persone che incontriamo. Chi viaggia con noi entra nel racconto.",
};

/** Chi è già a bordo. Il codice sconto vale per i prodotti di entrambi. */
export const SPONSORS = {
  title: "Già a bordo con noi",
  code: "TRIPSTER05",
  codeNote: "Il nostro codice sconto per chi ci segue:",
  list: [
    {
      name: "Puntobox",
      what: "Pannellature per furgoni e camper",
      where: "Forlimpopoli (FC)",
      href: "https://www.puntobox.eu/home.html",
      logo: "/media/sponsors/puntobox.jpg",
      w: 104,
      h: 37,
    },
    {
      name: "Acquatravel",
      what: "Filtraggio dell’acqua in viaggio",
      where: "San Pietro in Campiano (RA)",
      href: "https://acquatravel.it/",
      logo: "/media/sponsors/acquatravel.png",
      w: 270,
      h: 61,
    },
  ],
};

/** Articoli che parlano di noi o che abbiamo scritto, con il link per leggerli. */
export const PRESS = {
  title: "Si legge di noi",
  list: [
    {
      outlet: "Turisti per Caso",
      title: "Dalla Pamir Highway del Kazakistan a Bellinzona: ecco come è nato Tripster",
      href: "https://turistipercaso.it/news/dalla-pamir-highway-del-kazakistan-a-bellinzona-ecco-come-e-nato-tripster.html",
    },
    {
      outlet: "Turisti per Caso",
      title: "Ecco come un camion dei Vigili del Fuoco è diventato il nostro mezzo per girare il mondo",
      href: "https://turistipercaso.it/news/ecco-come-un-camion-dei-vigili-del-fuoco-e-diventato-il-nostro-mezzo-per-girare-il-mondo.html",
    },
    {
      outlet: "Turisti per Caso",
      title: "Viaggiare intorno al mondo con un camion: quando anche pochi centimetri contano davvero",
      href: "https://turistipercaso.it/news/viaggiare-intorno-al-mondo-con-un-camion-quando-anche-pochi-centimetri-contano-davvero.html",
    },
    {
      outlet: "Turisti per Caso",
      title: "Pinterest ci farà fallire, ovvero come scegliere un mezzo utilizzando i social",
      href: "https://turistipercaso.it/news/pinterest-ci-fara-fallire-ovvero-come-scegliere-un-mezzo-utilizzando-i-social.html",
    },
    {
      outlet: "Turisti per Caso",
      title: "Il punto di non ritorno è l’inizio del viaggio verso l’ignoto",
      href: "https://turistipercaso.it/news/il-punto-di-non-ritorno-e-linizio-del-viaggio-verso-lignoto.html",
    },
    {
      outlet: "Turisti per Caso",
      title: "La parte del sogno in cui nessuno dorme",
      href: "https://turistipercaso.it/news/la-parte-del-sogno-in-cui-nessuno-dorme.html",
    },
  ],
  all: { label: "Tutti gli articoli su Turisti per Caso", href: "https://turistipercaso.it/consigli-e-itinerari-di-viaggio/tripster" },
};

export const PARTNER_SECTION = {
  kicker: "Diventa partner",
  title: "C’è posto a bordo.",
  body: "Il vostro marchio su un camion che attraverserà cinque continenti, dentro una storia che le persone seguono capitolo dopo capitolo. Alcuni sponsor ci hanno già scelto e saranno con noi all’evento di partenza, a metà 2027.",
  steps: [
    { k: "Scriveteci", v: "Due righe su chi siete e cosa vi piacerebbe fare insieme." },
    { k: "Riceverete il media kit", v: "Canali, formati e spazi disponibili, poi costruiamo la collaborazione su misura." },
    { k: "Partiamo insieme", v: "Il vostro nome sul camion e nel racconto, dall’evento di partenza in poi." },
  ],
  tiers: [
    {
      name: "Sponsor principale",
      text: "Il vostro nome accanto al nostro per tutto il viaggio: sul camion, nei video, all’evento di partenza.",
    },
    {
      name: "Sponsor tecnico",
      text: "Attrezzatura, energia, pneumatici, outdoor. Usiamo i vostri prodotti ogni giorno, in condizioni vere, e raccontiamo come se la cavano.",
    },
    {
      name: "Partner per il volontariato",
      text: "Associazioni e fondazioni: portiamo la vostra causa nelle comunità che incontriamo e la raccontiamo a chi ci segue.",
    },
    {
      name: "Sostenitore",
      text: "Per chi vuole esserci da privato: su Patreon, con il dietro le quinte del viaggio.",
      href: "https://www.patreon.com/tripster_tales",
      cta: "Vai su Patreon",
    },
  ] as { name: string; text: string; href?: string; cta?: string }[],
  offer: [
    "Logo e presenza sul camion",
    "Contenuti dedicati sui nostri canali",
    "Prodotti messi alla prova in condizioni reali",
    "Presenza all’evento di partenza",
    "Aggiornamenti su dove arriva il vostro supporto",
  ],
  note: "Lo spazio sul camion è poco e lo assegniamo prima della partenza.",
  cta: "Richiedi il media kit",
};

export const OUTRO = {
  kicker: "Contatti",
  title: "Vieni con noi.",
  body: "Conosci un progetto lungo la rotta che merita una mano? Scrivici, e seguici per vedere dove arriviamo.",
};
