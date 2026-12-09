import type { APIRoute, GetStaticPaths } from 'astro';
import { actualites, getById } from '../../data/actualites';
import { getActualiteIcs } from '../../data/calendar';

// /actualites/<id>.ics: the event as an iCalendar file, linked from « Ajouter à mon agenda » on its page.

export const getStaticPaths = (() =>
  actualites.map((item) => ({ params: { id: String(item.id) } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params, site }) => {
  const actualite = getById(Number(params.id))!;
  const url = new URL(`/actualites/${actualite.id}/`, site);
  return new Response(getActualiteIcs(actualite, url), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
