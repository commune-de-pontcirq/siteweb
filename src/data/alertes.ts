// Notices shown in a banner at the top of the home page (closures, works, water cuts…).
// A notice is shown while at least one of its dates, or its `until` date, is today or later.
// Like event statuses this is computed at build time, and the site is rebuilt weekly
// (Monday just after midnight, Paris time), so a notice can stay up to a few days past its last date.

export interface Alerte {
  title: string;
  /** Friendly message (season's greetings…): green with a Santa emoji instead of the warning style. */
  festive?: boolean;
  /** Quoted "YYYY-MM-DD" dates listed in the notice; past ones are hidden. */
  dates?: string[];
  /** Last day to show a notice without `dates` ("YYYY-MM-DD"). */
  until?: string;
  /** Body text, one paragraph per entry. */
  paragraphs: string[];
  /** Optional phone number shown as a call link after the paragraphs. */
  phone?: { intro: string; label: string; href: string };
  /** Optional last line, after the phone number. */
  closing?: string;
}

export const alertes: Alerte[] = [
  {
    title: 'Joyeuses fêtes !',
    festive: true,
    until: '2027-01-03',
    paragraphs: ["Le maire et l'équipe municipale vous souhaitent de joyeuses fêtes de fin d'année."],
  },
];

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());

// `2026-12-01` -> `mardi 1er décembre`
export function formatAlerteDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const weekday = d.toLocaleDateString('fr-FR', { weekday: 'long', timeZone: 'UTC' });
  const month = d.toLocaleDateString('fr-FR', { month: 'long', timeZone: 'UTC' });
  const day = d.getUTCDate();
  return `${weekday} ${day === 1 ? '1er' : day} ${month}`;
}

/** Notices to show, with their past dates removed. */
export function getActiveAlertes(): Alerte[] {
  return alertes
    .map((a) => (a.dates ? { ...a, dates: a.dates.filter((d) => d >= today) } : a))
    .filter((a) => (a.dates ? a.dates.length > 0 : a.until !== undefined && a.until >= today));
}
