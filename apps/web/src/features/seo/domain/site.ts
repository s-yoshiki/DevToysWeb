import type { Locale } from '@/i18n/dictionaries';
import { locales } from '@/i18n/dictionaries';

// Production origin served by CloudFront. Keep in sync with `hostedZoneName`
// in scripts/infra/bin/infra.ts.
export const siteUrl = 'https://devtoys.ex-foundry.com';
// Distinct from Microsoft's "DevToys" so searches for this site are not ambiguous.
export const siteName = 'DevToysWeb';

export const ogLocales: Record<Locale, string> = { ja: 'ja_JP', en: 'en_US' };

// A pre-rendered file rather than a `next/og` route: the static export writes
// image routes without a file extension, and `aws s3 sync` would then serve
// them as binary/octet-stream, which social scrapers reject.
const ogImageAlt: Record<Locale, string> = {
  ja: `${siteName} — 日々の開発を支えるブラウザ完結の開発者ツール集`,
  en: `${siteName} — a focused toolkit for everyday development`,
};

export const ogImageFor = (locale: Locale) => ({
  url: '/og.png',
  width: 1200,
  height: 630,
  alt: ogImageAlt[locale],
});

/** Absolute URL for a site-relative path, normalised to `trailingSlash: true`. */
export const absoluteUrl = (path: string) => {
  const normalized = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}/`;
  return `${siteUrl}${normalized}`;
};

/**
 * Canonical plus `hreflang` alternates for one page. `path` is the locale-less
 * remainder, e.g. `''` for a locale home or `converters/json-csv-converter`.
 */
export const alternatesFor = (locale: Locale, path = '') => {
  const suffix = path ? `/${path}` : '';
  const languages = Object.fromEntries(
    locales.map((other) => [other, absoluteUrl(`${other}${suffix}`)]),
  ) as Record<Locale, string>;

  return {
    canonical: absoluteUrl(`${locale}${suffix}`),
    languages: { ...languages, 'x-default': absoluteUrl(`ja${suffix}`) },
  };
};
