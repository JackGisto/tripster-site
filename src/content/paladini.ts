/**
 * PALADINI DI TRIPSTER.
 *
 * Not a sponsor page. The people and companies without whom the truck stays
 * in the garage. Tiers exist to make the ask legible, not to rank people.
 */

export type PaladinoTier = {
  id: string;
  code: string;
  name: string;
  /** What this level actually means for the journey. */
  meaning: string;
  /** Concrete, checkable things. Never vague "visibility". */
  gives: string[];
  gets: string[];
  /** Reserved for the tier that gets the visual emphasis. */
  featured?: boolean;
};

export const TIERS: PaladinoTier[] = [
  {
    id: "compagni",
    code: "I",
    name: "Compagni di strada",
    meaning:
      "Persone. Una cifra piccola, ripetuta, che copre le cose noiose: assicurazioni, visti, carburante, un pezzo di ricambio comprato di fretta.",
    gives: ["Un contributo mensile", "Un'idea, un contatto, una strada da provare"],
    gets: [
      "Il diario lungo, prima che diventi episodio",
      "Il nome nei titoli di coda",
      "Le domande a cui rispondiamo per primi",
    ],
    featured: true,
  },
  {
    id: "fornitori",
    code: "II",
    name: "Fornitori tecnici",
    meaning:
      "Aziende che ci danno un componente e in cambio ottengono la cosa più rara che esista: un prodotto messo alla prova per anni, davanti a una telecamera, senza copione.",
    gives: ["Componenti, materiali, ricambi", "Assistenza tecnica quando siamo lontani"],
    gets: [
      "Test reali, documentati, con i difetti dentro",
      "Presenza nella scheda tecnica del camion",
      "Il diritto di essere criticati pubblicamente se il pezzo si rompe",
    ],
  },
  {
    id: "partner",
    code: "III",
    name: "Partner di progetto",
    meaning:
      "Collaborazioni lunghe, su un episodio, un documentario o un intero tratto di viaggio. Poche, scelte, e sempre dichiarate.",
    gives: ["Un budget di produzione", "Un accesso, un luogo, una storia da raccontare"],
    gets: [
      "Un racconto costruito insieme, non un product placement",
      "Materiale video e fotografico utilizzabile",
      "Una presenza che ha senso dentro la storia",
    ],
  },
];

export type Paladino = {
  name: string;
  /** What they gave. Specific. */
  what: string;
  href?: string;
};

/**
 * Real supporters go here as they arrive. Empty is honest and the UI
 * handles it: the section shows the invitation instead of a fake logo wall.
 */
export const PALADINI: Paladino[] = [];

export const PALADINI_MANIFESTO = [
  "Un viaggio come questo non si fa da soli. Non nel senso poetico: nel senso pratico.",
  "Serve chi ti presta un ponte sollevatore, chi ti spiega perché quella saldatura non tiene, chi ti manda venti euro al mese perché crede che questa storia vada raccontata.",
  "Li chiamiamo Paladini perché non sono clienti e non sono pubblico. Sono il motivo per cui il camion esce dal cancello.",
];
