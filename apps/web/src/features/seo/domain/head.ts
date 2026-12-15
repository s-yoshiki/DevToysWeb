import type { PageMeta } from './metadata';
import { siteName, siteUrl } from './site';

export type HeadTag = {
  tag: 'meta' | 'link' | 'script';
  attrs: Record<string, string>;
  /** Raw text content, used by the JSON-LD script only. */
  text?: string;
};

const meta = (key: 'name' | 'property', name: string, content: string): HeadTag => ({
  tag: 'meta',
  attrs: { [key]: name, content },
});

/** JSON-LD is built from the local catalog, never user input; `<` is escaped so it cannot close the tag. */
const jsonLdTag = (data: Record<string, unknown>[]): HeadTag => ({
  tag: 'script',
  attrs: { type: 'application/ld+json' },
  text: JSON.stringify(data.length === 1 ? data[0] : data).replace(/</g, '\\u003c'),
});

/**
 * Everything a page contributes to `<head>` beyond the static tags in
 * `index.html`. The same list feeds the build-time prerender and the runtime
 * updater, so crawlers and in-app navigation always agree.
 */
export const headTags = (page: PageMeta, jsonLd: Record<string, unknown>[] = []): HeadTag[] => {
  const image = `${siteUrl}${page.ogImage.url}`;
  const tags: HeadTag[] = [
    meta('name', 'description', page.description),
    meta('name', 'keywords', page.keywords.join(',')),
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1'),
    { tag: 'link', attrs: { rel: 'canonical', href: page.canonical } },
    ...Object.entries(page.languages).map(([lang, href]): HeadTag => ({
      tag: 'link',
      attrs: { rel: 'alternate', hreflang: lang, href },
    })),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', siteName),
    meta('property', 'og:locale', page.ogLocale),
    meta('property', 'og:url', page.canonical),
    meta('property', 'og:title', page.socialTitle),
    meta('property', 'og:description', page.description),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', String(page.ogImage.width)),
    meta('property', 'og:image:height', String(page.ogImage.height)),
    meta('property', 'og:image:alt', page.ogImage.alt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', page.socialTitle),
    meta('name', 'twitter:description', page.description),
    meta('name', 'twitter:image', image),
  ];
  if (jsonLd.length > 0) tags.push(jsonLdTag(jsonLd));
  return tags;
};

/** Tags for a page that must stay out of the index, such as the 404 shell. */
export const noindexTags = (): HeadTag[] => [meta('name', 'robots', 'noindex,nofollow')];

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Serialises tags for the prerender. Marked `data-head` so the client can replace them. */
export const renderHeadHtml = (title: string, tags: HeadTag[]) => {
  const escapedTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = tags.map(({ tag, attrs, text }) => {
    const attributes = Object.entries(attrs)
      .map(([name, value]) => `${name}="${escapeAttr(value)}"`)
      .join(' ');
    if (tag === 'script') return `<script data-head ${attributes}>${text ?? ''}</script>`;
    return `<${tag} data-head ${attributes}>`;
  });
  return [`<title>${escapedTitle}</title>`, ...html].join('\n    ');
};
