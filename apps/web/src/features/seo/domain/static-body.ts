import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { getDictionary, type Locale } from '@/i18n/dictionaries';
import { categoryOrder, type ToolDefinition, tools } from '@/libs/domain/catalog';
import { findToolGuide } from '@/libs/domain/tool-guides';
import { getToolPath } from '@/libs/domain/tool-path';
import { toolDescription } from './metadata';

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const toolLinks = (list: ToolDefinition[], locale: Locale) =>
  `<ul>${list
    .map(
      (tool) =>
        `<li><a href="${getToolPath(locale, tool)}">${esc(tool.title[locale])}</a> — ${esc(tool.description[locale])}</li>`,
    )
    .join('')}</ul>`;

/** Tools in the same category, used for the in-page "related tools" block. */
export const relatedTools = (tool: ToolDefinition, limit = 6) =>
  tools
    .filter((other) => other.category === tool.category && other.slug !== tool.slug)
    .slice(0, limit);

export const homeBody = (locale: Locale) => {
  const dictionary = getDictionary(locale);
  const groups = categoryOrder
    .map((category) => {
      const list = tools.filter((tool) => tool.category === category);
      if (list.length === 0) return '';
      return `<h2>${esc(dictionary.categories[category])}</h2>${toolLinks(list, locale)}`;
    })
    .join('');
  return `<h1>${esc(dictionary.homeHeading)}</h1><p>${esc(dictionary.heroDescription)}</p>${groups}`;
};

export const toolBody = (tool: ToolDefinition, locale: Locale) => {
  const dictionary = getDictionary(locale);
  const guide = findToolGuide(tool.slug);
  const usage = guide?.usage[locale] ?? [];
  const notes = guide?.notes[locale] ?? [];
  const related = relatedTools(tool);
  return [
    `<h1>${esc(tool.title[locale])}</h1>`,
    `<p>${esc(toolDescription(tool, locale))}</p>`,
    usage.length > 0
      ? `<h2>${esc(dictionary.howToUse)}</h2><ol>${usage.map((step) => `<li>${esc(step)}</li>`).join('')}</ol>`
      : '',
    notes.length > 0
      ? `<h2>${esc(dictionary.cautions)}</h2><ul>${notes.map((note) => `<li>${esc(note)}</li>`).join('')}</ul>`
      : '',
    related.length > 0
      ? `<h2>${esc(dictionary.relatedTools)}</h2>${toolLinks(related, locale)}`
      : '',
  ].join('');
};

export const contentBody = (slug: string, locale: Locale) => {
  const link = contentPageLinks.find((entry) => entry.slug === slug);
  if (!link) return '';
  const page = getDictionary(locale).contentPages[link.slug];
  const sections = page.sections
    .map((section) => {
      const paragraphs = ('paragraphs' in section ? (section.paragraphs ?? []) : []) as string[];
      const items = ('items' in section ? (section.items ?? []) : []) as string[];
      return [
        `<h2>${esc(section.heading)}</h2>`,
        ...paragraphs.map((text) => `<p>${esc(text)}</p>`),
        items.length > 0 ? `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : '',
      ].join('');
    })
    .join('');
  return `<h1>${esc(page.title)}</h1><p>${esc(page.description)}</p>${sections}`;
};
