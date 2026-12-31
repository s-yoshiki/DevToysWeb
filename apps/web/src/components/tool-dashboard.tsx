import { ChevronRight, History, type LucideIcon, Search, Star, TrendingUp, X } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFavoriteTools, useRecentTools } from '@/hooks/use-saved-tools';
import {
  findTool,
  groupIcons,
  groupOrder,
  type ToolDefinition,
  tools,
  toolsByGroup,
} from '@/libs/domain/catalog';
import { getGroupPath } from '@/libs/domain/tool-path';
import { searchTools } from '@/libs/domain/tool-search';
import { Link } from '@/libs/navigation';
import { ToolCardGrid } from './tool-card-grid';
import { ToolLinkList } from './tool-link-list';
import styles from './tool-dashboard.module.css';

const popular = ['json-format', 'base64', 'jwt', 'regex', 'text-diff', 'qr-code']
  .map(findTool)
  .filter((tool): tool is ToolDefinition => Boolean(tool));

const Shortcuts = ({
  icon: Icon,
  title,
  entries,
}: {
  icon: LucideIcon;
  title: string;
  entries: ToolDefinition[];
}) => {
  const { locale } = useLocale();
  return (
    <section className={styles.shortcuts}>
      <h2 className={styles.shortcutsTitle}>
        <Icon className={styles.smallIcon} aria-hidden="true" />
        {title}
      </h2>
      <ToolLinkList tools={entries} locale={locale} />
    </section>
  );
};

export const ToolDashboard = () => {
  const { locale, dictionary } = useLocale();
  const favorites = useFavoriteTools();
  const recent = useRecentTools().filter(
    (tool) => !favorites.some(({ slug }) => slug === tool.slug),
  );
  const [query, setQuery] = useState('');
  const searchId = useId();

  const searching = query.trim() !== '';
  const results = useMemo(() => searchTools(query), [query]);

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>{dictionary.homeHeading}</h1>
        <p className={styles.lead}>{dictionary.heroDescription}</p>
        <div className={styles.search}>
          {/* A placeholder is not an accessible name, so the field keeps a real
              (visually hidden) label of its own. */}
          <label htmlFor={searchId} className={styles.hidden}>
            {dictionary.search}
          </label>
          <Search className={styles.searchIcon} aria-hidden="true" />
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`${dictionary.search} (${tools.length})`}
            className={styles.searchInput}
          />
          {query && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={dictionary.clearSearch}
              onClick={() => setQuery('')}
              className={styles.clearSearch}
            >
              <X className={styles.icon} />
            </Button>
          )}
        </div>
      </header>

      {/* Searching happens without a page load, so the new result count has to
          be announced for it to reach a screen reader at all. */}
      <p aria-live="polite" className={styles.hidden}>
        {searching && `${results.length} ${dictionary.toolsFound}`}
      </p>

      {searching ? (
        <section>
          <h2 className={styles.resultsTitle}>
            {dictionary.searchResults}
            <span className={styles.count}>{results.length}</span>
          </h2>
          {results.length > 0 ? (
            <ToolCardGrid tools={results} locale={locale} />
          ) : (
            <div className={styles.empty}>
              <p>{dictionary.noToolsFound}</p>
              <Button variant="outline" onClick={() => setQuery('')}>
                {dictionary.clearSearch}
              </Button>
            </div>
          )}
        </section>
      ) : (
        <>
          {favorites.length > 0 && (
            <Shortcuts icon={Star} title={dictionary.favoriteTools} entries={favorites} />
          )}
          {recent.length > 0 ? (
            <Shortcuts icon={History} title={dictionary.recentTools} entries={recent} />
          ) : (
            favorites.length === 0 && (
              <Shortcuts icon={TrendingUp} title={dictionary.popularTools} entries={popular} />
            )
          )}

          <div className={styles.groups}>
            {groupOrder.map((group) => {
              const Icon = groupIcons[group];
              const entries = toolsByGroup(group);
              return (
                <section key={group} className={styles.group}>
                  <h2 className={styles.groupTitle}>
                    <Link href={getGroupPath(locale, group)} className={styles.groupLink}>
                      <Icon className={styles.icon} aria-hidden="true" />
                      {dictionary.groups[group].title}
                      <span className={styles.count}>{entries.length}</span>
                      <ChevronRight className={styles.chevron} aria-hidden="true" />
                    </Link>
                  </h2>
                  <ToolLinkList tools={entries} locale={locale} />
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
