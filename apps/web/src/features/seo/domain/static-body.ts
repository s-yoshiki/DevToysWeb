import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { getDictionary, type Locale } from '@/i18n/dictionaries';
import {
  groupOrder,
  type ToolDefinition,
  type ToolGroup,
  toolsByGroup,
} from '@/libs/domain/catalog';
import { findToolGuide } from '@/libs/domain/tool-guides';
import { getGroupPath, getToolPath } from '@/libs/domain/tool-path';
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

/**
 * Tools from the same group for the "related tools" block: the ones that follow
 * `tool`, wrapping around, so links spread over the group instead of every page
 * pointing at its first few entries.
 */
export const relatedTools = (tool: ToolDefinition, limit = 6) => {
  const group = toolsByGroup(tool.group);
  const index = group.findIndex((other) => other.slug === tool.slug);
  return [...group.slice(index + 1), ...group.slice(0, index)].slice(0, limit);
};

const groupLink = (group: ToolGroup, locale: Locale) =>
  `<a href="${getGroupPath(locale, group)}">${esc(getDictionary(locale).groups[group].title)}</a>`;

export const homeBody = (locale: Locale) => {
  const dictionary = getDictionary(locale);
  const groups = groupOrder
    .map((group) => `<h2>${groupLink(group, locale)}</h2>${toolLinks(toolsByGroup(group), locale)}`)
    .join('');
  return `<h1>${esc(dictionary.homeHeading)}</h1><p>${esc(dictionary.heroDescription)}</p>${groups}`;
};

export const groupBody = (group: ToolGroup, locale: Locale) => {
  const dictionary = getDictionary(locale);
  const copy = dictionary.groups[group];
  const others = groupOrder.filter((other) => other !== group);
  return [
    `<h1>${esc(copy.title)}</h1><p>${esc(copy.description)}</p>`,
    toolLinks(toolsByGroup(group), locale),
    `<h2>${esc(dictionary.otherGroups)}</h2>`,
    `<ul>${others.map((other) => `<li>${groupLink(other, locale)}</li>`).join('')}</ul>`,
  ].join('');
};

export const toolBody = (tool: ToolDefinition, locale: Locale) => {
  const dictionary = getDictionary(locale);
  const guide = findToolGuide(tool.slug);
  const usage = guide?.usage[locale] ?? [];
  const notes = guide?.notes[locale] ?? [];
  const related = relatedTools(tool);
  return [
    `<p>${groupLink(tool.group, locale)}</p>`,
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
