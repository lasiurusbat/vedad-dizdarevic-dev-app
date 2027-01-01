import { localeUrl, useTranslations, type Locale } from '../i18n';
import { GITHUB_URL, LINKEDIN_URL, OWNER, ogImagePath } from '../data/site';

/**
 * schema.org data for search engines. Facts only: nothing here that the site or the CV does not
 * show, except the publication date (from the case study's frontmatter). The city is public; never
 * add a street address, phone number or date of birth.
 */
const SITE = 'https://vedad-dizdarevic.dev';
const CONTEXT = 'https://schema.org';
/** One id for the person on every page, so search engines see one entity. */
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;

const absolute = (path: string) => new URL(path, SITE).href;

export function personLd(locale: Locale) {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: OWNER,
    // The spelling on the CV; people search for both.
    alternateName: 'Vedad Dizdarević',
    jobTitle: useTranslations(locale).role,
    url: absolute(localeUrl(locale)),
    sameAs: [GITHUB_URL, LINKEDIN_URL],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Frankfurt am Main',
      addressCountry: 'DE',
    },
    worksFor: { '@type': 'Organization', name: 'Sorted', url: 'https://sorted.onl' },
    knowsAbout: [
      'Amazon Web Services',
      'Terraform',
      'Kubernetes',
      'Docker',
      'CI/CD',
      'GitHub Actions',
      'DevOps',
      'Infrastructure as code',
    ],
    knowsLanguage: ['en', 'de', 'bs', 'sr', 'hr'],
  };
}

export function homeLd(locale: Locale) {
  return {
    '@context': CONTEXT,
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        name: OWNER,
        url: absolute('/'),
        inLanguage: ['en', 'de'],
      },
      {
        '@type': 'ProfilePage',
        url: absolute(localeUrl(locale)),
        inLanguage: locale,
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: personLd(locale),
      },
    ],
  };
}

interface ArticleInput {
  locale: Locale;
  headline: string;
  description: string;
  path: string;
  slug: string;
  published: Date;
  /** When the content last changed; left out until it has. */
  updated?: Date;
}

const day = (date: Date) => date.toISOString().slice(0, 10);

export function articleLd({
  locale,
  headline,
  description,
  path,
  slug,
  published,
  updated,
}: ArticleInput) {
  return {
    '@context': CONTEXT,
    '@graph': [
      {
        '@type': 'Article',
        headline,
        description,
        inLanguage: locale,
        url: absolute(path),
        mainEntityOfPage: absolute(path),
        image: absolute(ogImagePath(locale, slug)),
        datePublished: day(published),
        ...(updated && { dateModified: day(updated) }),
        author: personLd(locale),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: OWNER,
            item: absolute(localeUrl(locale)),
          },
          { '@type': 'ListItem', position: 2, name: headline, item: absolute(path) },
        ],
      },
    ],
  };
}
