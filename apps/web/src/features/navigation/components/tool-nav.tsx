import { ChevronDown, History, LayoutGrid, type LucideIcon, Star } from 'lucide-react';
import { useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { useFavoriteTools, useRecentTools } from '@/hooks/use-saved-tools';
import {
  groupIcons,
  groupOrder,
  type ToolDefinition,
  type ToolGroup,
  tools,
  toolsByGroup,
} from '@/libs/domain/catalog';
import { getGroupPath, getToolPath, isSamePath } from '@/libs/domain/tool-path';
import { Link, usePathname } from '@/libs/navigation';
import { cn } from '@/libs/utils';
import styles from './tool-nav.module.css';

const recentLimit = 4;

/** The group a path belongs to, whether it is a tool or the group's own page. */
export const useActiveGroup = (): ToolGroup | undefined => {
  const pathname = usePathname();
  const { locale } = useLocale();
  return (
    groupOrder.find((group) => isSamePath(pathname, getGroupPath(locale, group))) ??
    tools.find((tool) => isSamePath(pathname, getToolPath(locale, tool)))?.group
  );
};

const ToolLinks = ({
  entries,
  onNavigate,
}: {
  entries: ToolDefinition[];
  onNavigate?: () => void;
}) => {
  const { locale } = useLocale();
  const pathname = usePathname();
  return (
    <ul>
      {entries.map((tool) => {
        const Icon = tool.icon;
        const href = getToolPath(locale, tool);
        const active = isSamePath(pathname, href);
        return (
          <li key={tool.slug}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(styles.tool, active && styles.active)}
            >
              <Icon className={styles.icon} aria-hidden="true" />
              <span className={styles.name}>{tool.title[locale]}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

const SavedList = ({
  icon: Icon,
  title,
  entries,
  onNavigate,
}: {
  icon: LucideIcon;
  title: string;
  entries: ToolDefinition[];
  onNavigate?: () => void;
}) =>
  entries.length > 0 && (
    <section className={styles.saved}>
      <p className={styles.savedTitle}>
        <Icon className={styles.smallIcon} aria-hidden="true" />
        {title}
      </p>
      <ToolLinks entries={entries} onNavigate={onNavigate} />
    </section>
  );

/**
 * Tool navigation shared by the desktop sidebar and the mobile drawer. Only the
 * group being visited starts open: listing every tool at once buried the one
 * the reader is on. `onNavigate` lets the drawer close behind a selection.
 */
export const ToolNav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { locale, dictionary } = useLocale();
  const pathname = usePathname();
  const recent = useRecentTools();
  const favorites = useFavoriteTools();
  const activeGroup = useActiveGroup();
  /** Groups opened or closed by hand; anything else follows the current page. */
  const [toggled, setToggled] = useState<Partial<Record<ToolGroup, boolean>>>({});
  const atHome = isSamePath(pathname, `/${locale}`);

  return (
    <nav aria-label={dictionary.mainNavigation}>
      <Link
        href={`/${locale}/`}
        onClick={onNavigate}
        aria-current={atHome ? 'page' : undefined}
        className={cn(styles.tool, atHome && styles.active)}
      >
        <LayoutGrid className={styles.icon} aria-hidden="true" />
        {dictionary.allTools}
      </Link>

      <SavedList
        icon={Star}
        title={dictionary.favoriteTools}
        entries={favorites}
        onNavigate={onNavigate}
      />
      <SavedList
        icon={History}
        title={dictionary.recentTools}
        entries={recent
          .filter((tool) => !favorites.some(({ slug }) => slug === tool.slug))
          .slice(0, recentLimit)}
        onNavigate={onNavigate}
      />

      <div className={styles.groups}>
        {groupOrder.map((group) => {
          const Icon = groupIcons[group];
          const { title } = dictionary.groups[group];
          const open = toggled[group] ?? group === activeGroup;
          const href = getGroupPath(locale, group);
          const active = isSamePath(pathname, href);
          return (
            <section key={group}>
              <div className={styles.groupRow}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(styles.group, active && styles.active)}
                >
                  <Icon className={styles.icon} aria-hidden="true" />
                  <span className={styles.name}>{title}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setToggled((previous) => ({ ...previous, [group]: !open }))}
                  aria-expanded={open}
                  aria-label={title}
                  className={styles.toggle}
                >
                  <ChevronDown
                    className={cn(styles.smallIcon, styles.chevron, !open && styles.closed)}
                    aria-hidden="true"
                  />
                </button>
              </div>
              {open && (
                <div className={styles.nested}>
                  <ToolLinks entries={toolsByGroup(group)} onNavigate={onNavigate} />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </nav>
  );
};
