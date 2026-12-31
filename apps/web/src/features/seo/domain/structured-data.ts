import type { ContentPageSlug } from '@/features/content/domain/page-slugs';
import { getDictionary, type Locale } from '@/i18n/dictionaries';
import { type ToolDefinition, type ToolGroup, tools, toolsByGroup } from '@/libs/domain/catalog';
import { getGroupPath, getToolPath } from '@/libs/domain/tool-path';
import { toolDescription } from './metadata';
import { absoluteUrl, siteName, siteUrl } from './site';

// Every tool is free and runs in the browser, so the same offer and platform
// apply to all of them.
const freeBrowserApp = {
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export const websiteJsonLd = (locale: Locale) => {
  const { heroDescription } = getDictionary(locale);

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: siteName,
    alternateName: 'DevToys Web',
    url: absoluteUrl(locale),
    description: heroDescription,
    inLanguage: locale,
  };
};

const itemList = (name: string, entries: ToolDefinition[], locale: Locale) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  numberOfItems: entries.length,
  itemListElement: entries.map((tool, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: tool.title[locale],
    url: `${siteUrl}${getToolPath(locale, tool)}`,
  })),
});

export const toolListJsonLd = (locale: Locale) =>
  itemList(getDictionary(locale).allTools, tools, locale);

export const groupJsonLd = (group: ToolGroup, locale: Locale) =>
  itemList(getDictionary(locale).groups[group].title, toolsByGroup(group), locale);

export const toolJsonLd = (tool: ToolDefinition, locale: Locale) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  ...freeBrowserApp,
  name: tool.title[locale],
  description: toolDescription(tool, locale),
  url: `${siteUrl}${getToolPath(locale, tool)}`,
  inLanguage: locale,
  isPartOf: { '@id': `${siteUrl}/#website` },
});

export const contentPageJsonLd = (slug: ContentPageSlug, locale: Locale) => {
  const page = getDictionary(locale).contentPages[slug];

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url: `${siteUrl}/${locale}/${slug}/`,
    inLanguage: locale,
    isPartOf: { '@id': `${siteUrl}/#website` },
  };
};

/** Home → group, and → tool when one is given. */
export const breadcrumbJsonLd = (group: ToolGroup, locale: Locale, tool?: ToolDefinition) => {
  const trail = [
    { name: siteName, item: absoluteUrl(locale) },
    {
      name: getDictionary(locale).groups[group].title,
      item: `${siteUrl}${getGroupPath(locale, group)}`,
    },
    ...(tool ? [{ name: tool.title[locale], item: `${siteUrl}${getToolPath(locale, tool)}` }] : []),
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      ...entry,
    })),
  };
};
