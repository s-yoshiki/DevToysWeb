'use client';

import { ChevronDown, History, LayoutGrid, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useRecentTools } from '@/hooks/use-recent-tools';
import {
  categoryOrder as categories,
  type ToolCategory,
  type ToolDefinition,
  tools,
} from '@/libs/domain/catalog';
import { getToolPath, isSamePath } from '@/libs/domain/tool-path';
import { cn } from '@/libs/utils';
import styles from './app-sidebar.module.css';

const storageKey = 'devtoys:collapsed-categories';
const railStorageKey = 'devtoys:sidebar-collapsed';

/** Reads a saved preference after mount so the static markup stays identical for everyone. */
const usePersistentState = <Value,>(
  key: string,
  initial: Value,
  parse: (raw: unknown) => Value,
) => {
  const [value, setValue] = useState<Value>(initial);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(parse(JSON.parse(raw)));
    } catch {
      // A corrupt entry just means we keep the default.
    }
  }, [key, parse]);

  const store = useCallback(
    (next: Value) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Preference persistence is best-effort.
      }
    },
    [key],
  );

  return [value, store] as const;
};

const parseCategories = (raw: unknown): ToolCategory[] =>
  Array.isArray(raw) ? raw.filter((item): item is ToolCategory => categories.includes(item)) : [];

const parseBoolean = (raw: unknown) => raw === true;

const useCollapsedCategories = () => {
  const [collapsed, store] = usePersistentState<ToolCategory[]>(storageKey, [], parseCategories);

  const toggle = useCallback(
    (category: ToolCategory) =>
      store(
        collapsed.includes(category)
          ? collapsed.filter((entry) => entry !== category)
          : [...collapsed, category],
      ),
    [collapsed, store],
  );

  return { collapsed, toggle };
};

const ToolLink = ({ tool, active }: { tool: ToolDefinition; active: boolean }) => {
  const { locale } = useLocale();
  return (
    <Link
      href={getToolPath(locale, tool)}
      aria-current={active ? 'page' : undefined}
      className={cn(`${styles.link1} group`, active ? styles.link2 : styles.link3)}
    >
      <span className={styles.span1} aria-hidden="true">
        {tool.emoji}
      </span>
      <span className={styles.span2}>{tool.title[locale]}</span>
      {active && <span className={styles.span3} />}
    </Link>
  );
};

/** Icon-only entry for the collapsed rail; the name moves into a tooltip. */
const RailLink = ({ tool, active }: { tool: ToolDefinition; active: boolean }) => {
  const { locale } = useLocale();
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href={getToolPath(locale, tool)}
            aria-current={active ? 'page' : undefined}
            aria-label={tool.title[locale]}
            className={cn(styles.link4, active ? styles.link5 : styles.link6)}
          />
        }
      >
        <span aria-hidden="true">{tool.emoji}</span>
      </TooltipTrigger>
      <TooltipContent side="right">{tool.title[locale]}</TooltipContent>
    </Tooltip>
  );
};

export const AppSidebar = () => {
  const pathname = usePathname();
  const { locale, dictionary } = useLocale();
  const recent = useRecentTools();
  const { collapsed, toggle } = useCollapsedCategories();
  const [rail, setRail] = usePersistentState(railStorageKey, false, parseBoolean);

  const isActive = (tool: ToolDefinition) => isSamePath(pathname, getToolPath(locale, tool));
  const toggleLabel = rail ? dictionary.expandSidebar : dictionary.collapseSidebar;

  return (
    <aside
      className={cn(styles.aside1, rail ? styles.aside2 : styles.aside3)}
      data-collapsed={rail}
    >
      {/* Fixed inner width so the labels never re-wrap while the width animates. */}
      <div className={cn(styles.div1, rail ? styles.div2 : styles.div3)}>
        <div className={cn(styles.div4, rail ? styles.div5 : styles.div6)}>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setRail(!rail)}
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-expanded={!rail}
          >
            {rail ? (
              <PanelLeftOpen className={styles.panelLeftOpen1} />
            ) : (
              <PanelLeftClose className={styles.panelLeftOpen1} />
            )}
          </Button>
        </div>

        {rail ? (
          <TooltipProvider delay={150}>
            <nav className={styles.nav1} aria-label={dictionary.mainNavigation}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Link
                      href={`/${locale}/`}
                      aria-label={dictionary.allTools}
                      className={cn(
                        styles.link7,
                        isSamePath(pathname, `/${locale}`) ? styles.link8 : styles.link3,
                      )}
                    />
                  }
                >
                  <LayoutGrid className={styles.panelLeftOpen1} />
                </TooltipTrigger>
                <TooltipContent side="right">{dictionary.allTools}</TooltipContent>
              </Tooltip>

              {categories.map((category) => (
                <section key={category} className={styles.section1}>
                  <span className={styles.span4} aria-hidden="true" />
                  <span className={styles.span5}>{dictionary.categories[category]}</span>
                  {tools
                    .filter((tool) => tool.category === category)
                    .map((tool) => (
                      <RailLink key={tool.slug} tool={tool} active={isActive(tool)} />
                    ))}
                </section>
              ))}
            </nav>
          </TooltipProvider>
        ) : (
          <>
            <Link
              href={`/${locale}/`}
              className={cn(
                styles.link9,
                isSamePath(pathname, `/${locale}`) ? styles.link8 : styles.link3,
              )}
            >
              <LayoutGrid className={styles.panelLeftOpen1} />
              {dictionary.allTools}
            </Link>

            {recent.length > 0 && (
              <section className={styles.section2}>
                <h2 className={styles.h21}>
                  <History className={styles.history1} />
                  {dictionary.recentTools}
                </h2>
                <div className={styles.div7}>
                  {recent.slice(0, 5).map((tool) => (
                    <ToolLink key={tool.slug} tool={tool} active={isActive(tool)} />
                  ))}
                </div>
              </section>
            )}

            <nav className={styles.nav2} aria-label={dictionary.mainNavigation}>
              {categories.map((category) => {
                const entries = tools.filter((tool) => tool.category === category);
                const isCollapsed = collapsed.includes(category);
                return (
                  <section key={category}>
                    <button
                      type="button"
                      onClick={() => toggle(category)}
                      aria-expanded={!isCollapsed}
                      className={styles.button1}
                    >
                      <ChevronDown
                        className={cn(styles.chevronDown1, isCollapsed && styles.chevronDown2)}
                        aria-hidden="true"
                      />
                      {dictionary.categories[category]}
                      <span className={styles.span6}>{entries.length}</span>
                    </button>
                    {!isCollapsed && (
                      <div className={styles.div7}>
                        {entries.map((tool) => (
                          <ToolLink key={tool.slug} tool={tool} active={isActive(tool)} />
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </nav>
          </>
        )}
      </div>
    </aside>
  );
};
