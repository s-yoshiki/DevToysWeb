import { LayoutGrid, type LucideIcon, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useFavoriteTools } from '@/hooks/use-saved-tools';
import { groupIcons, groupOrder } from '@/libs/domain/catalog';
import { getGroupPath, getToolPath, isSamePath } from '@/libs/domain/tool-path';
import { Link, usePathname } from '@/libs/navigation';
import { cn } from '@/libs/utils';
import { ToolNav, useActiveGroup } from './tool-nav';
import styles from './app-sidebar.module.css';

const railStorageKey = 'devtoys:sidebar-collapsed';

/** Reads the saved preference after mount so the static markup stays identical for everyone. */
const useRail = () => {
  const [rail, setRail] = useState(false);

  useEffect(() => {
    try {
      setRail(window.localStorage.getItem(railStorageKey) === 'true');
    } catch {
      // Storage can be unavailable; the sidebar then starts expanded.
    }
  }, []);

  const toggle = () => {
    setRail(!rail);
    try {
      window.localStorage.setItem(railStorageKey, String(!rail));
    } catch {
      // Preference persistence is best-effort.
    }
  };

  return [rail, toggle] as const;
};

/** Icon-only entry for the collapsed rail; the name moves into a tooltip. */
const RailLink = ({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  active: boolean;
}) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Link
          href={href}
          aria-label={label}
          aria-current={active ? 'page' : undefined}
          className={cn(styles.railLink, active && styles.active)}
        />
      }
    >
      <Icon className={styles.icon} aria-hidden="true" />
    </TooltipTrigger>
    <TooltipContent side="right">{label}</TooltipContent>
  </Tooltip>
);

const Rail = () => {
  const { locale, dictionary } = useLocale();
  const pathname = usePathname();
  const favorites = useFavoriteTools();
  const activeGroup = useActiveGroup();

  return (
    <TooltipProvider delay={150}>
      <nav className={styles.rail} aria-label={dictionary.mainNavigation}>
        <RailLink
          href={`/${locale}/`}
          icon={LayoutGrid}
          label={dictionary.allTools}
          active={isSamePath(pathname, `/${locale}`)}
        />
        <span className={styles.divider} aria-hidden="true" />
        {groupOrder.map((group) => (
          <RailLink
            key={group}
            href={getGroupPath(locale, group)}
            icon={groupIcons[group]}
            label={dictionary.groups[group].title}
            active={group === activeGroup}
          />
        ))}
        {favorites.length > 0 && <span className={styles.divider} aria-hidden="true" />}
        {favorites.map((tool) => (
          <RailLink
            key={tool.slug}
            href={getToolPath(locale, tool)}
            icon={tool.icon}
            label={tool.title[locale]}
            active={isSamePath(pathname, getToolPath(locale, tool))}
          />
        ))}
      </nav>
    </TooltipProvider>
  );
};

export const AppSidebar = () => {
  const { dictionary } = useLocale();
  const [rail, toggleRail] = useRail();
  const label = rail ? dictionary.expandSidebar : dictionary.collapseSidebar;

  return (
    <aside className={cn(styles.aside, rail && styles.collapsed)}>
      {/* Fixed inner width so the labels never re-wrap while the width animates. */}
      <div className={styles.inner}>
        <div className={styles.scroll}>{rail ? <Rail /> : <ToolNav />}</div>
        <div className={styles.footer}>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleRail}
            aria-label={label}
            title={label}
            aria-expanded={!rail}
          >
            {rail ? (
              <PanelLeftOpen className={styles.icon} />
            ) : (
              <PanelLeftClose className={styles.icon} />
            )}
          </Button>
        </div>
      </div>
    </aside>
  );
};
