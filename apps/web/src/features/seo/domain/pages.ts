import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { locales, type Locale } from '@/i18n/dictionaries';
import { groupOrder, type ToolGroup, tools } from '@/libs/domain/catalog';
import { getGroupPath } from '@/libs/domain/tool-path';
import {
  contentPageMetadata,
  groupMetadata,
  groupPath,
  homeMetadata,
  toolMetadata,
  type PageMeta,
} from './metadata';
import { contentBody, groupBody, homeBody, toolBody } from './static-body';
import { absoluteUrl, alternatesFor, siteUrl } from './site';
import {
  breadcrumbJsonLd,
  contentPageJsonLd,
  groupJsonLd,
  toolJsonLd,
  toolListJsonLd,
  websiteJsonLd,
} from './structured-data';

export type PageEntry = {
  locale: Locale;
  /** Locale-less remainder: `''` for the home page. */
  path: string;
  /** Site-relative URL with the trailing slash, e.g. `/ja/converters/json/`. */
  url: string;
  meta: PageMeta;
  jsonLd: Record<string, unknown>[];
  /** Static HTML placed in `#root` for crawlers; the client render replaces it. */
  body: string;
};

export const homePage = (locale: Locale): PageEntry => ({
  locale,
  path: '',
  url: `/${locale}/`,
  meta: homeMetadata(locale),
  jsonLd: [websiteJsonLd(locale), toolListJsonLd(locale)],
  body: homeBody(locale),
});

export const contentPage = (locale: Locale, slug: string): PageEntry | undefined => {
  const link = contentPageLinks.find((entry) => entry.slug === slug);
  if (!link) return undefined;
  return {
    locale,
    path: link.slug,
    url: `/${locale}/${link.slug}/`,
    meta: contentPageMetadata(link.slug, locale),
    jsonLd: [contentPageJsonLd(link.slug, locale)],
    body: contentBody(link.slug, locale),
  };
};

export const toolPage = (
  locale: Locale,
  category: string,
  pathSlug: string,
): PageEntry | undefined => {
  const tool = tools.find((entry) => entry.category === category && entry.pathSlug === pathSlug);
  if (!tool) return undefined;
  return {
    locale,
    path: `${tool.category}/${tool.pathSlug}`,
    url: `/${locale}/${tool.category}/${tool.pathSlug}/`,
    meta: toolMetadata(tool, locale),
    jsonLd: [toolJsonLd(tool, locale), breadcrumbJsonLd(tool.group, locale, tool)],
    body: toolBody(tool, locale),
  };
};

export const groupPage = (locale: Locale, group: ToolGroup): PageEntry => ({
  locale,
  path: groupPath(group),
  url: getGroupPath(locale, group),
  meta: groupMetadata(group, locale),
  jsonLd: [groupJsonLd(group, locale), breadcrumbJsonLd(group, locale)],
  body: groupBody(group, locale),
});

/** Every indexable page, in sitemap order: home, groups, content pages, then tools. */
export const allPages = (): PageEntry[] =>
  locales
    .flatMap((locale) => [
      homePage(locale),
      ...groupOrder.map((group) => groupPage(locale, group)),
      ...contentPageLinks.map(({ slug }) => contentPage(locale, slug)),
      ...tools.map((tool) => toolPage(locale, tool.category, tool.pathSlug)),
    ])
    .filter((page): page is PageEntry => page !== undefined);

const xmlEscape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const sitemapXml = (lastmod = new Date().toISOString().slice(0, 10)) => {
  const entries = allPages().map((page) => {
    const links = Object.entries(alternatesFor(page.locale, page.path).languages)
      .map(
        ([lang, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${lang}" href="${xmlEscape(href)}"/>`,
      )
      .join('\n');
    return [
      '  <url>',
      `    <loc>${xmlEscape(absoluteUrl(page.url))}</loc>`,
      links,
      `    <lastmod>${lastmod}</lastmod>`,
      '    <changefreq>monthly</changefreq>',
      `    <priority>${page.path ? '0.8' : '1.0'}</priority>`,
      '  </url>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
};

export const robotsTxt = () => `User-Agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
