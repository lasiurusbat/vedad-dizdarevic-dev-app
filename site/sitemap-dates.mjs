import { readdirSync, readFileSync } from 'node:fs';

/**
 * Case study path -> the day its content last changed (`updated`, else `published`, from the
 * frontmatter), for the sitemap's `lastmod`. Read from the files because Astro's content API is not
 * available in the config. Never use the build date: search engines ignore dates that prove wrong.
 */
export function caseStudyDates(root = new URL('./src/content/case-studies/', import.meta.url)) {
  const dates = new Map();
  for (const [locale, prefix] of [
    ['en', ''],
    ['de', '/de'],
  ]) {
    for (const file of readdirSync(new URL(`${locale}/`, root))) {
      if (!file.endsWith('.mdx') || file.startsWith('_')) continue;
      const source = readFileSync(new URL(`${locale}/${file}`, root), 'utf8');
      const frontmatter = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      const date = (key) =>
        frontmatter.match(new RegExp(`^${key}: (\\d{4}-\\d{2}-\\d{2})$`, 'm'))?.[1];
      const day = date('updated') ?? date('published');
      if (!day)
        throw new Error(`${locale}/${file}: no \`published: YYYY-MM-DD\` in the frontmatter`);
      dates.set(`${prefix}/projects/${file.replace(/\.mdx$/, '')}/`, day);
    }
  }
  return dates;
}
