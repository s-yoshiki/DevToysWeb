'use client';

import { CornerDownLeft, History, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useRecentTools } from '@/hooks/use-recent-tools';
import { type ToolDefinition, tools } from '@/libs/domain/catalog';
import { getToolPath } from '@/libs/domain/tool-path';
import { cn } from '@/libs/utils';
import styles from './command-palette.module.css';

/** Every string a tool can reasonably be searched by, in both locales. */
const haystack = (tool: ToolDefinition) =>
  [
    tool.slug,
    tool.pathSlug,
    tool.category,
    tool.title.ja,
    tool.title.en,
    tool.description.ja,
    tool.description.en,
  ]
    .join(' ')
    .toLowerCase();

export const CommandPalette = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const router = useRouter();
  const { locale, dictionary } = useLocale();
  const recent = useRecentTools();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = useMemo(() => {
    if (!terms.length) return recent.length ? recent : tools.slice(0, 8);
    return tools.filter((tool) => {
      const text = haystack(tool);
      return terms.every((term) => text.includes(term));
    });
  }, [recent, terms]);
  const showingRecent = !terms.length && recent.length > 0;

  // Reset the transient state each time the palette is summoned.
  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);

  const activeSlug = results[active]?.slug;
  useEffect(() => {
    if (!activeSlug) return;
    listRef.current?.querySelector(`[data-slug="${activeSlug}"]`)?.scrollIntoView({
      block: 'nearest',
    });
  }, [activeSlug]);

  const select = useCallback(
    (tool: ToolDefinition | undefined) => {
      if (!tool) return;
      onOpenChange(false);
      router.push(getToolPath(locale, tool));
    },
    [locale, onOpenChange, router],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      select(results[active]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={styles.dialogContent1} onKeyDown={onKeyDown}>
        <DialogTitle className={styles.dialogTitle1}>{dictionary.commandPalette}</DialogTitle>
        <div className={styles.div1}>
          <Search className={styles.search1} />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder={dictionary.commandPalettePlaceholder}
            aria-label={dictionary.commandPalettePlaceholder}
            aria-controls={listId}
            aria-activedescendant={activeSlug ? `${listId}-${activeSlug}` : undefined}
            className={styles.input1}
          />
          <kbd className={styles.kbd1}>ESC</kbd>
        </div>
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={dictionary.commandPalette}
          className={styles.div2}
        >
          {showingRecent && (
            <div className={styles.div3}>
              <History className={styles.history1} />
              {dictionary.recentTools}
            </div>
          )}
          {results.map((tool, index) => (
            <button
              key={tool.slug}
              type="button"
              id={`${listId}-${tool.slug}`}
              role="option"
              aria-selected={index === active}
              data-slug={tool.slug}
              onMouseMove={() => setActive(index)}
              onClick={() => select(tool)}
              className={cn(styles.button1, index === active ? styles.button2 : styles.button3)}
            >
              <span className={styles.span1} aria-hidden="true">
                {tool.emoji}
              </span>
              <span className={styles.span2}>
                <span className={styles.span3}>{tool.title[locale]}</span>
                <span className={styles.span4}>{tool.description[locale]}</span>
              </span>
              <span className={styles.span5}>{dictionary.categories[tool.category]}</span>
              {index === active && <CornerDownLeft className={styles.cornerDownLeft1} />}
            </button>
          ))}
          {!results.length && <p className={styles.p1}>{dictionary.noToolsFound}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
};

/** Binds ⌘K / Ctrl+K globally and returns the palette's open state. */
export const useCommandPalette = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return { open, setOpen };
};
