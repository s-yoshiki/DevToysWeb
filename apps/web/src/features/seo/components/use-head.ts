import { useEffect } from 'react';
import { type HeadTag, headTags, noindexTags } from '../domain/head';
import type { PageMeta } from '../domain/metadata';

const apply = (title: string, tags: HeadTag[]) => {
  document.title = title;
  document.head.querySelectorAll('[data-head]').forEach((element) => element.remove());
  for (const { tag, attrs, text } of tags) {
    const element = document.createElement(tag);
    element.setAttribute('data-head', '');
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
    if (text) element.textContent = text;
    document.head.append(element);
  }
};

/** Keeps `<head>` in step with the current route after client-side navigation. */
export const useHead = (page: PageMeta, jsonLd: Record<string, unknown>[]) => {
  const key = `${page.canonical}|${page.title}`;
  // The inputs are derived from the route, so `key` identifies them.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => apply(page.title, headTags(page, jsonLd)), [key]);
};

export const useNoindexHead = (title: string) => {
  useEffect(() => apply(title, noindexTags()), [title]);
};
