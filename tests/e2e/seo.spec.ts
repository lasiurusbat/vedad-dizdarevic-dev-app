import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { SECURITY_HEADERS } from '../../worker/src/headers';

const SITE = 'https://vedad-dizdarevic.dev';
const CSP = SECURITY_HEADERS['Content-Security-Policy']!.split('; ')
  .filter((d) => d !== 'upgrade-insecure-requests')
  .join('; ');

const DIST = new URL('../../site/dist/', import.meta.url);
const sitemap = () => readFile(new URL('sitemap-0.xml', DIST), 'utf8');

/** Every page the sitemap lists, as a path. */
async function sitemapPaths(): Promise<string[]> {
  return [...(await sitemap()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]!).pathname,
  );
}

/** Case studies and articles. */
const isArticle = (path: string) => /\/(projects|articles)\//.test(path);

const jsonLd = async (page: Page) =>
  JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '') as {
    '@context': string;
    '@graph': { '@type': string; [key: string]: unknown }[];
  };

/** The one node of a type in the page's JSON-LD graph. */
async function ldNode(page: Page, type: string) {
  const data = await jsonLd(page);
  expect(data['@context']).toBe('https://schema.org');
  const nodes = data['@graph'].filter((n) => n['@type'] === type);
  expect(nodes, type).toHaveLength(1);
  return nodes[0]!;
}

test('every page has its own title and description, and a canonical URL to itself', async ({
  page,
}) => {
  test.setTimeout(120_000); // Visits every page, like the sweep.
  const paths = await sitemapPaths();
  expect(paths.length).toBeGreaterThanOrEqual(8);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    const title = await page.title();
    // Search results cut longer titles and descriptions off.
    expect(title.length, path).toBeLessThanOrEqual(60);
    titles.add(title);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length, path).toBeGreaterThanOrEqual(70);
    expect(description?.length, path).toBeLessThanOrEqual(160);
    descriptions.add(description!);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}${path}`);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(
      // Articles are in English only: `en` and `x-default`.
      path.startsWith('/articles/') ? 2 : 3,
    );
  }
  expect(titles.size).toBe(paths.length);
  expect(descriptions.size).toBe(paths.length);
});

test('the sitemap lists each page with its translation, and robots.txt points at it', async () => {
  const xml = await sitemap();
  const paths = await sitemapPaths();
  for (const path of ['/', '/de/', '/projects/sorted/', '/de/projects/sorted/']) {
    expect(paths).toContain(path);
  }
  expect(paths.some((p) => p.includes('404') || p.startsWith('/og/'))).toBe(false);
  expect(xml).toContain(`hreflang="de" href="${SITE}/de/"`);
  const robots = await readFile(new URL('robots.txt', DIST), 'utf8');
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
});

test('the sitemap and the structured data agree on when an article last changed', async ({
  page,
}) => {
  test.setTimeout(120_000); // Visits every page, like the sweep.
  const entries = [...(await sitemap()).matchAll(/<url>(.*?)<\/url>/gs)].map((m) => ({
    path: new URL(m[1]!.match(/<loc>([^<]+)/)![1]!).pathname,
    lastmod: m[1]!.match(/<lastmod>(\d{4}-\d{2}-\d{2})/)?.[1],
  }));
  for (const { path, lastmod } of entries) {
    if (!isArticle(path)) {
      expect(lastmod, path).toBeUndefined();
      continue;
    }
    await page.goto(path);
    const article = await ldNode(page, 'Article');
    expect(lastmod, path).toBe(article.dateModified ?? article.datePublished);
    expect(lastmod! >= String(article.datePublished), path).toBe(true);
  }
  expect(entries.find((e) => e.path === '/projects/whocalledback/')?.lastmod).toBe('2026-11-13');
});

test('every page has share tags and its own 1200 x 630 PNG', async ({ page }) => {
  test.setTimeout(120_000); // Visits every page, like the sweep.
  const paths = await sitemapPaths();
  const images = new Set<string>();
  const content = (selector: string) => page.locator(selector).getAttribute('content');
  for (const path of paths) {
    await page.goto(path);
    expect(await content('meta[property="og:title"]'), path).toBe(await page.title());
    expect(await content('meta[property="og:description"]'), path).toBe(
      await content('meta[name="description"]'),
    );
    expect(await content('meta[property="og:url"]'), path).toBe(`${SITE}${path}`);
    expect(await content('meta[property="og:type"]'), path).toBe(
      isArticle(path) ? 'article' : 'website',
    );
    const german = path.startsWith('/de/');
    expect(await content('meta[property="og:locale"]'), path).toBe(german ? 'de_DE' : 'en_US');
    if (path.startsWith('/articles/')) {
      await expect(page.locator('meta[property="og:locale:alternate"]'), path).toHaveCount(0);
    } else {
      expect(await content('meta[property="og:locale:alternate"]'), path).toBe(
        german ? 'en_US' : 'de_DE',
      );
    }
    expect(await content('meta[name="twitter:card"]'), path).toBe('summary_large_image');

    const url = new URL((await content('meta[property="og:image"]'))!);
    expect(url.origin, path).toBe(SITE);
    images.add(url.pathname);
    // Over HTTP, as a crawler gets it; width and height are in the PNG's first chunk.
    const response = await page.request.get(url.pathname);
    expect(response.headers()['content-type'], path).toBe('image/png');
    const png = await response.body();
    expect(png.subarray(1, 4).toString(), path).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([1200, 630]);
    expect(png.length, path).toBeLessThan(300 * 1024);
  }
  expect(images.size).toBe(paths.length);
});

test('the 404 page claims no canonical URL or translations', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
});

for (const [path, role] of [
  ['/', 'Cloud & DevOps Engineer'],
  ['/de/', 'Cloud- & DevOps-Engineer'],
] as const) {
  test(`${path}: JSON-LD names the person, with GitHub and LinkedIn`, async ({ page }) => {
    await page.goto(path);
    expect(await ldNode(page, 'WebSite')).toMatchObject({ url: `${SITE}/` });
    expect(await ldNode(page, 'ProfilePage')).toMatchObject({
      url: `${SITE}${path}`,
      mainEntity: {
        '@type': 'Person',
        '@id': `${SITE}/#person`,
        name: 'Vedad Dizdarevic',
        alternateName: 'Vedad Dizdarević',
        jobTitle: role,
        url: `${SITE}${path}`,
        sameAs: ['https://github.com/lasiurusbat', 'https://www.linkedin.com/in/vedad-dizdarevic/'],
      },
    });
    // The city only: never a street address (the owner's home address stays private).
    const person = (await ldNode(page, 'ProfilePage')).mainEntity as { address: object };
    expect(person.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Frankfurt am Main',
      addressCountry: 'DE',
    });
  });
}

test('a case study has JSON-LD for an article by that person, in its language', async ({
  page,
}) => {
  await page.goto('/de/projects/sorted/');
  const url = `${SITE}/de/projects/sorted/`;
  const article = await ldNode(page, 'Article');
  expect(article).toMatchObject({
    inLanguage: 'de',
    url,
    datePublished: '2026-11-06',
    author: { '@type': 'Person', '@id': `${SITE}/#person`, name: 'Vedad Dizdarevic' },
  });
  expect(article.headline).toBe(await page.locator('h1').textContent());
  expect(await ldNode(page, 'BreadcrumbList')).toMatchObject({
    itemListElement: [
      { position: 1, item: `${SITE}/de/` },
      { position: 2, item: url },
    ],
  });
});

test('the JSON-LD block breaks nothing under the production CSP', async ({ page }) => {
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': CSP },
    });
  });
  const violations: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && /Content Security Policy/i.test(m.text()))
      violations.push(m.text());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(violations).toEqual([]);
});
