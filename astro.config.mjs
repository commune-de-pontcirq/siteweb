import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const EVENTS_DIR = 'src/content/actualites';
const EVENT_IMAGES_DIR = 'src/assets/actualites';

/**
 * Last-modified date of each event page (`/actualites/<id>/` → ISO date), from the last commit touching its
 * Markdown file or its image. Empty in a shallow clone (e.g. the CI build), where every file would get the
 * date of the single fetched commit.
 */
function eventLastmods() {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const lastmods = new Map();
  try {
    if (git('rev-parse', '--is-shallow-repository') !== 'false') return lastmods;
  } catch {
    return lastmods;
  }
  for (const file of readdirSync(EVENTS_DIR).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(`${EVENTS_DIR}/${file}`, 'utf8');
    const id = text.match(/^id:\s*(\d+)\s*$/m)?.[1];
    const image = text.match(/^image:\s*"([^"]+)"\s*$/m)?.[1];
    const paths = [`${EVENTS_DIR}/${file}`, ...(image ? [`${EVENT_IMAGES_DIR}/${image}`] : [])];
    const date = git('log', '-1', '--format=%cI', '--', ...paths);
    if (id && date) lastmods.set(`/actualites/${id}/`, date);
  }
  return lastmods;
}

const lastmods = eventLastmods();

export default defineConfig({
  site: 'https://mairie-de-pontcirq.fr',
  output: 'static',
  // Keep event text exactly as written (no automatic curly quotes).
  markdown: {
    smartypants: false,
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/fragments/'),
      serialize(item) {
        const lastmod = lastmods.get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
