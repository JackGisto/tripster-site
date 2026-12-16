/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  CONFIGURAZIONE CENTRALE DEL SITO                                ║
 * ║  Questo è il file da modificare per cambiare nome, descrizione,  ║
 * ║  contatti, link social e voci del menu. Nessun altro file.       ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

export const sito = {
  /** Nome del progetto, mostrato nell'intestazione e nel titolo delle pagine */
  nome: 'Tripster Tales',

  /** Frase breve sotto il nome (max ~70 caratteri) */
  tagline: 'Racconti di viaggio, una tappa alla volta',

  /**
   * Descrizione usata da Google e dalle anteprime sui social.
   * Tienila fra i 120 e i 160 caratteri.
   * ✏️ DA PERSONALIZZARE con la descrizione reale del tuo viaggio.
   */
  descrizione:
    'Tripster Tales è il diario di bordo di un viaggio: tappe, incontri, strade sbagliate e posti che valeva la pena raggiungere.',

  /** Dominio del sito, senza barra finale */
  url: 'https://tripster-tales.com',

  /** Lingua del sito (codice ISO) */
  lingua: 'it',

  /** ✏️ Indirizzo email di contatto. Lascia stringa vuota per nasconderlo. */
  email: '',

  /**
   * ✏️ Link ai profili social. Lascia stringa vuota per nascondere il link.
   */
  social: {
    instagram: '',
    youtube: '',
    facebook: '',
    tiktok: '',
  },

  /**
   * ✏️ Link per sostenere il progetto (usati nella pagina "Sostienici").
   * Lascia stringa vuota per nascondere il pulsante corrispondente.
   */
  sostegno: {
    paypal: '',
    gofundme: '',
    satispay: '',
    iban: '',
  },

  /**
   * Voci del menu di navigazione.
   * Per aggiungere una pagina al menu: crea il file in src/pages/
   * e aggiungi qui una riga con il suo indirizzo.
   */
  menu: [
    { testo: 'Home', url: '/' },
    { testo: 'Il progetto', url: '/il-progetto/' },
    { testo: 'Racconti', url: '/racconti/' },
    { testo: 'Dove siamo', url: '/dove-siamo/' },
    { testo: 'Chi siamo', url: '/chi-siamo/' },
    { testo: 'Sostienici', url: '/sostienici/' },
  ],
} as const;

export type Sito = typeof sito;
