import { useCallback, useEffect, useState } from 'react';
import { findTool, type ToolDefinition } from '@/libs/domain/catalog';
import { currentSlug } from '@/libs/domain/legacy-paths';

/** A list of tool slugs kept in this browser, observable by every mounted reader. */
const createToolList = (storageKey: string) => {
  /** Lets every mounted subscriber refresh without a full page navigation. */
  const changed = `${storageKey}-changed`;

  const read = (): string[] => {
    if (typeof window === 'undefined') return [];
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
      if (!Array.isArray(parsed)) return [];
      const slugs = parsed.filter((slug): slug is string => typeof slug === 'string');
      return [...new Set(slugs.map(currentSlug))];
    } catch {
      return [];
    }
  };

  const write = (slugs: string[]) => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(slugs));
      window.dispatchEvent(new Event(changed));
    } catch {
      // Private browsing modes can reject writes; saved lists are best-effort.
    }
  };

  /**
   * Reads on mount only, so the prerendered markup stays identical for every
   * visitor.
   */
  const useTools = (): ToolDefinition[] => {
    const [slugs, setSlugs] = useState<string[]>([]);
    const sync = useCallback(() => setSlugs(read()), []);

    useEffect(() => {
      sync();
      window.addEventListener(changed, sync);
      window.addEventListener('storage', sync);
      return () => {
        window.removeEventListener(changed, sync);
        window.removeEventListener('storage', sync);
      };
    }, [sync]);

    return slugs.map(findTool).filter((tool): tool is ToolDefinition => Boolean(tool));
  };

  return { read, write, useTools };
};

const recent = createToolList('devtoys:recent-tools');
const favorites = createToolList('devtoys:favorite-tools');
const recentLimit = 8;

export const recordToolVisit = (slug: string) =>
  recent.write([slug, ...recent.read().filter((entry) => entry !== slug)].slice(0, recentLimit));

export const toggleFavorite = (slug: string) => {
  const saved = favorites.read();
  favorites.write(
    saved.includes(slug) ? saved.filter((entry) => entry !== slug) : [...saved, slug],
  );
};

export const useRecentTools = recent.useTools;
export const useFavoriteTools = favorites.useTools;
