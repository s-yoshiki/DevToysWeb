'use client';

import { ArrowRight, History, LayoutGrid, Search, TrendingUp, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRecentTools } from '@/hooks/use-recent-tools';
import { categoryOrder as categories, type ToolCategory, tools } from '@/libs/domain/catalog';
import { cn } from '@/libs/utils';
import { ToolCard } from './tool-card';
import styles from './tool-dashboard.module.css';

const popularSlugs = ['json-format', 'base64', 'jwt', 'regex', 'text-diff', 'qr-code'];

const SectionHeading = ({
  icon: Icon,
  children,
  count,
}: {
  icon?: typeof History;
  children: React.ReactNode;
  count?: number;
}) => (
  <div className={styles.div1}>
    {Icon && <Icon className={styles.icon1} aria-hidden="true" />}
    <h2 className={styles.h21}>{children}</h2>
    {count !== undefined && <span className={styles.span1}>{count}</span>}
  </div>
);

export const ToolDashboard = () => {
  const { locale, dictionary } = useLocale();
  const recent = useRecentTools();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all'>('all');
  const searchId = useId();

  const visible = useMemo(
    () =>
      tools.filter(
        (tool) =>
          (activeCategory === 'all' || tool.category === activeCategory) &&
          `${tool.title[locale]} ${tool.description[locale]}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [activeCategory, locale, query],
  );
  const popular = popularSlugs
    .map((slug) => tools.find((tool) => tool.slug === slug))
    .filter((tool): tool is (typeof tools)[number] => Boolean(tool));

  const isFiltered = Boolean(query) || activeCategory !== 'all';
  const resetFilters = () => {
    setQuery('');
    setActiveCategory('all');
  };

  return (
    <div className={styles.div2}>
      <section className={styles.section1}>
        {/* Deliberately not uppercased: the copy is Japanese in one locale, and
            `uppercase` would rewrite the Latin inside it ("Web" → "WEB"). */}
        <p className={styles.p1}>
          {tools.length} {dictionary.toolCount}
        </p>
        <h1 className={styles.h11}>{dictionary.tagline}</h1>
        <p className={styles.p2}>{dictionary.heroDescription}</p>

        <div className={styles.div3}>
          {/* A placeholder is not an accessible name, so the field keeps a real
              (visually hidden) label of its own. */}
          <label htmlFor={searchId} className={styles.label1}>
            {dictionary.search}
          </label>
          <Search className={styles.search1} aria-hidden="true" />
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dictionary.search}
            className={styles.input1}
          />
          {query && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={dictionary.clearSearch}
              onClick={() => setQuery('')}
              className={styles.button1}
            >
              <X className={styles.x1} />
            </Button>
          )}
        </div>
      </section>

      {!isFiltered && recent.length > 0 && (
        <section className={styles.section2}>
          <SectionHeading icon={History}>{dictionary.recentTools}</SectionHeading>
          <div className={styles.div4}>
            {recent.slice(0, 3).map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {!isFiltered && (
        <section className={styles.section2}>
          <SectionHeading icon={TrendingUp}>{dictionary.popularTools}</SectionHeading>
          <div className={styles.div4}>
            {popular.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} locale={locale} />
            ))}
          </div>
        </section>
      )}

      <section className={styles.section2}>
        <SectionHeading icon={LayoutGrid}>{dictionary.browseByCategory}</SectionHeading>
        {/*
         * A group of independent on/off filters, so each button reports its own
         * `aria-pressed` state rather than relying on colour alone.
         */}
        <fieldset className={styles.fieldset1} aria-label={dictionary.filterByCategory}>
          {(['all', ...categories] as const).map((category) => {
            const selected = activeCategory === category;
            const count =
              category === 'all'
                ? tools.length
                : tools.filter((tool) => tool.category === category).length;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveCategory(category)}
                className={cn(styles.button2, selected ? styles.button3 : styles.button4)}
              >
                {category === 'all' ? dictionary.allTools : dictionary.categories[category]}
                <span className={styles.span2}>{count}</span>
              </button>
            );
          })}
        </fieldset>
      </section>

      {/* Filtering happens without a page load, so the new result count has to
          be announced for it to reach a screen reader at all. */}
      <p aria-live="polite" className={styles.label1}>
        {visible.length} {dictionary.toolsFound}
      </p>

      <div className={styles.div5}>
        {categories.map((category) => {
          const entries = visible.filter((tool) => tool.category === category);
          if (!entries.length) return null;
          return (
            <section key={category}>
              <SectionHeading count={entries.length}>
                {dictionary.categories[category]}
              </SectionHeading>
              <div className={styles.div4}>
                {entries.map((tool) => (
                  <ToolCard key={tool.slug} tool={tool} locale={locale} />
                ))}
              </div>
            </section>
          );
        })}
        {!visible.length && (
          <div className={styles.div6}>
            <Search className={styles.search2} aria-hidden="true" />
            <p className={styles.p3}>{dictionary.noToolsFound}</p>
            <Button variant="outline" className={styles.button5} onClick={resetFilters}>
              {dictionary.resetFilters}
              <ArrowRight className={styles.x1} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
