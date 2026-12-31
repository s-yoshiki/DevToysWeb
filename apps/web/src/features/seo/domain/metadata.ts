import type { ContentPageSlug } from '@/features/content/domain/page-slugs';
import { getDictionary, type Locale } from '@/i18n/dictionaries';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { alternatesFor, ogImageFor, ogLocales, siteName } from './site';

const baseKeywords: Record<Locale, string[]> = {
  ja: ['開発者ツール', 'オンラインツール', 'Webツール', '無料', 'ブラウザ完結', 'DevToysWeb'],
  en: ['developer tools', 'online tools', 'web tools', 'free', 'browser based', 'DevToysWeb'],
};

/**
 * Meta descriptions must stand alone in a search result, so the catalog's short
 * UI copy is expanded with the value proposition shared by every tool.
 */
export const toolDescription = (tool: ToolDefinition, locale: Locale) => {
  const { title, description } = tool;
  return locale === 'ja'
    ? `${description.ja}。${title.ja}をブラウザだけで実行できる無料の開発者向けツールです。インストール不要で、入力したデータは端末の外に出ません。`
    : `${description.en}. A free developer tool that runs entirely in your browser — no install, and your input never leaves your device.`;
};

const toolKeywords = (tool: ToolDefinition, locale: Locale) => [
  tool.title[locale],
  ...baseKeywords[locale],
];

const toolTitleSuffix: Record<Locale, string> = {
  ja: '｜無料オンラインツール',
  en: ' – Free Online Tool',
};

export const toolTitle = (tool: ToolDefinition, locale: Locale) =>
  `${tool.title[locale]}${toolTitleSuffix[locale]}`;

export type PageMeta = {
  /** The `<title>` text, suffixed with the site name except on home pages. */
  title: string;
  /** Title used for social cards, without the site-name suffix. */
  socialTitle: string;
  description: string;
  keywords: string[];
  canonical: string;
  /** `hreflang` alternates, including `x-default`. */
  languages: Record<string, string>;
  ogLocale: string;
  ogImage: ReturnType<typeof ogImageFor>;
  noindex?: boolean;
};

type PageMetaInput = {
  locale: Locale;
  path?: string;
  title: string;
  description: string;
  keywords: string[];
  /** Omitted on the home pages, where the title already carries the site name. */
  absoluteTitle?: boolean;
};

const buildMetadata = ({
  locale,
  path = '',
  title,
  description,
  keywords,
  absoluteTitle = false,
}: PageMetaInput): PageMeta => {
  const alternates = alternatesFor(locale, path);

  return {
    title: absoluteTitle || title.includes(siteName) ? title : `${title} · ${siteName}`,
    socialTitle: title,
    description,
    keywords,
    canonical: alternates.canonical,
    languages: alternates.languages,
    ogLocale: ogLocales[locale],
    ogImage: ogImageFor(locale),
  };
};

export const homeMetadata = (locale: Locale): PageMeta => {
  const { tagline, heroDescription } = getDictionary(locale);
  const title = `${siteName} · ${tagline}`;

  return buildMetadata({
    locale,
    title,
    description: heroDescription,
    keywords: baseKeywords[locale],
    absoluteTitle: true,
  });
};

export const toolMetadata = (tool: ToolDefinition, locale: Locale): PageMeta =>
  buildMetadata({
    locale,
    path: `${tool.category}/${tool.pathSlug}`,
    title: toolTitle(tool, locale),
    description: toolDescription(tool, locale),
    keywords: toolKeywords(tool, locale),
  });

export const contentPageMetadata = (slug: ContentPageSlug, locale: Locale): PageMeta => {
  const page = getDictionary(locale).contentPages[slug];

  return buildMetadata({
    locale,
    path: slug,
    title: page.title,
    description: page.description,
    keywords: [page.title, ...baseKeywords[locale]],
  });
};
