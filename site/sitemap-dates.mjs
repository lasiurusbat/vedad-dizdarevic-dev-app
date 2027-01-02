import { readdirSync, readFileSync } from 'node:fs';

/** Content folder -> the URL prefix of its pages. */
const FOLDERS = {
  'case-studies/en/': '/projects/',
  'case-studies/de/': '/de/projects/',
  'articles/': '/articles/',
};

/**
 * Page path -> the day its content last changed (`updated`, else `published`, from the
 * frontmatter), for the sitemap's `lastmod`. Read from the files because Astro's content API is not
 * available in the config. Never use the build date: search engines ignore dates that prove wrong.
 */
export function contentDates(root = new URL('./src/content/', import.meta.url)) {
  const dates = new Map();
  for (const [folder, prefix] of Object.entries(FOLDERS)) {
    for (const file of readdirSync(new URL(folder, root))) {
      if (!file.endsWith('.mdx') || file.startsWith('_')) continue;
      const source = readFileSync(new URL(folder + file, root), 'utf8');
      const frontmatter = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      const date = (key) =>
        frontmatter.match(new RegExp(`^${key}: (\\d{4}-\\d{2}-\\d{2})$`, 'm'))?.[1];
      const day = date('updated') ?? date('published');
      if (!day)
        throw new Error(`${folder}${file}: no \`published: YYYY-MM-DD\` in the frontmatter`);
      dates.set(`${prefix}${file.replace(/\.mdx$/, '')}/`, day);
    }
  }
  return dates;
}
