/** What a piece of tool output is, which decides where it can go next. */
export type HandoffKind =
  | 'json'
  | 'yaml'
  | 'xml'
  | 'csv'
  | 'toml'
  | 'html'
  | 'css'
  | 'sql'
  | 'text'
  | 'url';

export type HandoffTarget = {
  slug: string;
  /** Settings to open the tool with, e.g. the reverse direction. */
  query?: string;
};

const plainText: HandoffTarget[] = [
  { slug: 'text-diff' },
  { slug: 'base64' },
  { slug: 'string-escape' },
  { slug: 'hash' },
];
const reversed = (slug: string): HandoffTarget => ({ slug, query: 'reverse=true' });

const targets: Record<HandoffKind, HandoffTarget[]> = {
  json: [
    { slug: 'json-format' },
    { slug: 'json-query' },
    { slug: 'json-diff' },
    { slug: 'json-types' },
    { slug: 'json-csv' },
    reversed('yaml-json'),
    { slug: 'json-toml' },
    { slug: 'json-xml' },
    { slug: 'base64' },
  ],
  yaml: [{ slug: 'yaml-format' }, { slug: 'yaml-json' }, ...plainText],
  xml: [{ slug: 'xml-format' }, reversed('json-xml'), ...plainText],
  csv: [reversed('json-csv'), ...plainText],
  toml: [reversed('json-toml'), ...plainText],
  html: [{ slug: 'html-format' }, { slug: 'html' }, ...plainText],
  css: [{ slug: 'css-format' }, ...plainText],
  sql: [{ slug: 'sql-format' }, ...plainText],
  text: [{ slug: 'text-analyzer' }, { slug: 'list-utils' }, ...plainText, { slug: 'url' }],
  url: [
    { slug: 'site-diagnostics' },
    { slug: 'ogp-check' },
    { slug: 'seo-check' },
    { slug: 'url-parser' },
  ],
};

/** Tools that accept `kind` as input, except the one it came from. */
export const handoffTargets = (kind: HandoffKind, from: string) =>
  targets[kind].filter((target) => target.slug !== from);

const kindsByLabel: Record<string, HandoffKind> = {
  json: 'json',
  yaml: 'yaml',
  xml: 'xml',
  csv: 'csv',
  toml: 'toml',
  html: 'html',
  css: 'css',
  sql: 'sql',
};

/** Maps a converter's format label (`JSON`, `Formatted XML`) to a kind. */
export const kindOfFormat = (label: string): HandoffKind =>
  kindsByLabel[label.replace(/^Formatted /, '').toLowerCase()] ?? 'text';

// One slot, in memory: the text may be a token or personal data, so it goes
// neither into the URL nor into storage.
let pending: { slug: string; text: string } | null = null;

export const setHandoff = (slug: string, text: string) => {
  pending = { slug, text };
};
export const peekHandoff = (slug: string) => (pending?.slug === slug ? pending.text : undefined);
export const clearHandoff = (slug: string) => {
  if (pending?.slug === slug) pending = null;
};
