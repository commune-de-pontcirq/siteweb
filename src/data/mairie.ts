// Town-hall contact details, shared by /mairie and the footer.

export const address = {
  label: '530 route du Bourg, 46150 Pontcirq',
  href: 'geo:44.5476,1.2628?q=530+route+du+Bourg%2C+46150+Pontcirq',
  street: '530 route du Bourg',
  postalCode: '46150',
  locality: 'Pontcirq',
  latitude: 44.5476,
  longitude: 1.2628,
};

export const phone = {
  label: '05 65 36 24 78',
  href: 'tel:+33565362478',
};

export const email = {
  label: 'contact@mairie-de-pontcirq.fr',
  href: 'mailto:contact@mairie-de-pontcirq.fr',
};

// Contact for associations (listing on /vie-locale, events on /actualites).
export const assosEmail = {
  label: 'assos@mairie-de-pontcirq.fr',
  href: 'mailto:assos@mairie-de-pontcirq.fr',
};

export const CLOSED = 'Fermé';

// `opens` / `closes` (HH:MM) feed the JSON-LD below; keep them in step with `label`.
export const hours: { day: string; dayOfWeek: string; label: string; opens?: string; closes?: string }[] = [
  { day: 'Lundi', dayOfWeek: 'Monday', label: CLOSED },
  { day: 'Mardi', dayOfWeek: 'Tuesday', label: '14h – 17h', opens: '14:00', closes: '17:00' },
  { day: 'Mercredi', dayOfWeek: 'Wednesday', label: CLOSED },
  { day: 'Jeudi', dayOfWeek: 'Thursday', label: CLOSED },
  { day: 'Vendredi', dayOfWeek: 'Friday', label: '9h – 12h', opens: '09:00', closes: '12:00' },
];

export const openingHours = hours.filter((h) => h.label !== CLOSED);

/** schema.org `GovernmentOffice` for /mairie (JSON-LD: address, contact and opening hours for search engines). */
export function mairieJsonLd(site: URL): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOffice',
    name: 'Mairie de Pontcirq',
    url: new URL('/mairie/', site).href,
    image: new URL('/images/pontcirq-blason.png', site).href,
    telephone: phone.href.replace('tel:', ''),
    email: email.label,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      postalCode: address.postalCode,
      addressLocality: address.locality,
      addressRegion: 'Lot',
      addressCountry: 'FR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: address.latitude, longitude: address.longitude },
    openingHoursSpecification: openingHours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${h.dayOfWeek}`,
      opens: h.opens,
      closes: h.closes,
    })),
  };
}
