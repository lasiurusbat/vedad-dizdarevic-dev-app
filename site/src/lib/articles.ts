import { getCollection, type CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'articles'>;

/** Articles are in English only, so they have no `/de/` twin and no locale in their id. */
export const articlePath = (slug: string) => `/articles/${slug}/`;

/** All articles, newest first. */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles');
  return all.sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}
