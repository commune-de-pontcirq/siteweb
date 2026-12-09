// Birth, marriage and death announcements shown on /etat-civil, newest first.
// Only publish an announcement with the agreement of the person concerned or their family,
// and remove it on request.
//
// Example:
// { type: 'naissance', date: '2026-12-03', name: 'Léa Martin', text: 'Fille de Julie et Thomas Martin.' },
// { type: 'mariage', date: '2026-12-05', name: 'Camille Roux et Paul Lefèvre' },
// { type: 'deces', date: '2026-11-28', name: 'Jean Dupont', text: 'Décédé à l’âge de 87 ans.' },

export type AnnonceType = 'naissance' | 'mariage' | 'deces';

export interface Annonce {
  type: AnnonceType;
  /** Date of the birth, marriage or death, quoted "YYYY-MM-DD". */
  date: string;
  /** Full name of the newborn or the deceased, or both spouses' names (« Camille Roux et Paul Lefèvre »). */
  name: string;
  /** Optional short text (parents, age, funeral details, condolences…). */
  text?: string;
}

export const annonces: Annonce[] = [];

export const ANNONCE_LABELS: Record<AnnonceType, string> = {
  naissance: 'Naissance',
  mariage: 'Mariage',
  deces: 'Décès',
};

for (const a of annonces) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date) || Number.isNaN(Date.parse(`${a.date}T00:00:00Z`))) {
    throw new Error(`src/data/etat-civil.ts: invalid date "${a.date}" for ${a.name} (expected "YYYY-MM-DD")`);
  }
}

/** Announcements, newest first. */
export function getAnnonces(): Annonce[] {
  return [...annonces].sort((a, b) => b.date.localeCompare(a.date));
}

// `2026-12-01` -> `1er décembre 2026`
export function formatAnnonceDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const day = d.getUTCDate();
  const monthYear = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return `${day === 1 ? '1er' : day} ${monthYear}`;
}
