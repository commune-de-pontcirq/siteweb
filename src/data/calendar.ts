import { getActualitePlace, parisOffset, type Actualite } from './actualites';

// iCalendar (RFC 5545) file of one event, served at /actualites/<id>.ics for the « Ajouter à mon agenda » button.

/** Assumed duration of an event that has a start time but no `endTime`. */
const DEFAULT_DURATION_MINUTES = 90;

// `2026-12-16` -> `20261216`
const icsDate = (date: string) => date.replaceAll('-', '');

// A Date -> `20261216T160000Z` (UTC)
const icsDateTime = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

// A local Europe/Paris day and time -> Date
const parisDate = (date: string, time: string) => new Date(`${date}T${time}:00${parisOffset(date, time)}`);

// `2026-07-26` -> `2026-07-27`
function nextDay(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}

// TEXT value escaping (RFC 5545 §3.3.11).
const escapeText = (text: string) =>
  text.replaceAll('\\', '\\\\').replaceAll(';', '\\;').replaceAll(',', '\\,').replace(/\r?\n/g, '\\n');

// Content lines are folded at 75 octets (RFC 5545 §3.1), without splitting a UTF-8 character.
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  let size = 0;
  for (const char of line) {
    const charSize = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (size + charSize > limit) {
      parts.push(current);
      current = '';
      size = 0;
    }
    current += char;
    size += charSize;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export function getActualiteIcs(actualite: Actualite, url: URL, now = new Date()): string {
  const { name: placeName, locality } = getActualitePlace(actualite);
  const town = locality === 'Pontcirq' ? '46150 Pontcirq' : locality;
  const location = placeName ? `${placeName}, ${town}` : town;
  const endDay = actualite.endDate ?? actualite.date;

  let when: string[];
  if (actualite.time) {
    const start = parisDate(actualite.date, actualite.time);
    const end = actualite.endTime
      ? parisDate(endDay, actualite.endTime)
      : new Date(parisDate(endDay, actualite.time).getTime() + DEFAULT_DURATION_MINUTES * 60_000);
    when = [`DTSTART:${icsDateTime(start)}`, `DTEND:${icsDateTime(end)}`];
  } else {
    // All-day event; DTEND is exclusive.
    when = [`DTSTART;VALUE=DATE:${icsDate(actualite.date)}`, `DTEND;VALUE=DATE:${icsDate(nextDay(endDay))}`];
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mairie de Pontcirq//Actualites//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:actualite-${actualite.id}@${url.hostname}`,
    `DTSTAMP:${icsDateTime(now)}`,
    ...when,
    `SUMMARY:${escapeText(actualite.title)}`,
    `DESCRIPTION:${escapeText(`${actualite.excerpt}\n\n${url.href}`)}`,
    `LOCATION:${escapeText(location)}`,
    `URL:${url.href}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
