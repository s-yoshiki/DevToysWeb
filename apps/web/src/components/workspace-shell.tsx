import { Check, Expand, Link2, Maximize2, Minimize2, RotateCcw, Shrink, Star } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { WorkspaceGuide } from '@/components/workspace-guide';
import { useCopy } from '@/hooks/use-copy';
import { useFullscreen } from '@/hooks/use-fullscreen';
import { toggleFavorite, useFavoriteTools } from '@/hooks/use-saved-tools';
import { useSettingsQuery } from '@/hooks/use-shareable-setting';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { getGroupPath } from '@/libs/domain/tool-path';
import { Link } from '@/libs/navigation';
import { cn } from '@/libs/utils';
import styles from './workspace-shell.module.css';

const FavoriteButton = ({ slug }: { slug: string }) => {
  const { dictionary } = useLocale();
  const favorite = useFavoriteTools().some((tool) => tool.slug === slug);
  const label = favorite ? dictionary.removeFavorite : dictionary.addFavorite;
  return (
    <Button
      variant="ghost"
      size="icon"
      className={styles.button1}
      onClick={() => toggleFavorite(slug)}
      aria-pressed={favorite}
      aria-label={label}
      title={label}
    >
      <Star className={cn(styles.minimize21, favorite && styles.favorite)} />
    </Button>
  );
};

/** Shown only once a setting differs from its default; otherwise the page URL is enough. */
const ShareSettingsButton = () => {
  const { dictionary } = useLocale();
  const query = useSettingsQuery();
  const { copied, copy } = useCopy();
  if (!query) return null;
  const label = copied ? dictionary.shared : dictionary.shareSettings;
  return (
    <Button
      variant="ghost"
      size="icon"
      className={styles.button1}
      onClick={() => void copy(`${window.location.origin}${window.location.pathname}?${query}`)}
      aria-label={label}
      title={label}
    >
      {copied ? <Check className={styles.minimize21} /> : <Link2 className={styles.minimize21} />}
    </Button>
  );
};

/**
 * Page frame shared by every workspace: an editor-style tab for the tool's
 * identity, the frame controls and the single reset affordance. Workspaces own what "clear" means for their state.
 */
export const WorkspaceShell = ({
  tool,
  onClear,
  children,
}: {
  tool: ToolDefinition;
  /** Omit for read-only tools, which have nothing to clear. */
  onClear?: () => void;
  children: React.ReactNode;
}) => {
  const { locale, dictionary } = useLocale();
  const { maximized, browserFullscreen, toggleMaximized, toggleBrowserFullscreen } =
    useFullscreen();
  const Icon = tool.icon;
  const fullscreenLabel = browserFullscreen
    ? dictionary.exitBrowserFullscreen
    : dictionary.enterBrowserFullscreen;
  const maximizeLabel = maximized ? dictionary.restoreWorkspace : dictionary.maximizeWorkspace;
  return (
    <div data-workspace-shell className={cn(styles.div1, maximized ? styles.div2 : styles.div3)}>
      {/* Editor tab strip: the active tool reads as an open file, with the
          frame controls on the right. The tab keeps the page's only <h1>. */}
      <header className={styles.header1}>
        <div className={styles.div4}>
          <div className={styles.div5}>
            <Icon className={styles.icon1} aria-hidden="true" />
            <h1 className={styles.h11}>{tool.title[locale]}</h1>
          </div>
          {!maximized && (
            <p className={styles.p1}>
              <Link href={getGroupPath(locale, tool.group)} className={styles.span1}>
                {dictionary.groups[tool.group].title}
              </Link>
              {tool.description[locale]}
            </p>
          )}
        </div>
        <div className={styles.div6}>
          <FavoriteButton slug={tool.slug} />
          <ShareSettingsButton />
          <Button
            variant="ghost"
            size="icon"
            className={styles.button1}
            onClick={toggleMaximized}
            aria-pressed={maximized}
            aria-label={maximizeLabel}
            title={maximizeLabel}
          >
            {maximized ? (
              <Minimize2 className={styles.minimize21} />
            ) : (
              <Maximize2 className={styles.minimize21} />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(styles.button1, styles.wideOnly)}
            onClick={toggleBrowserFullscreen}
            aria-pressed={browserFullscreen}
            aria-label={fullscreenLabel}
            title={fullscreenLabel}
          >
            {browserFullscreen ? (
              <Shrink className={styles.minimize21} />
            ) : (
              <Expand className={styles.minimize21} />
            )}
          </Button>
          {onClear && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              aria-label={dictionary.clear}
              className={styles.button2}
            >
              <RotateCcw className={styles.minimize21} />
              <span className={styles.wideOnly}>{dictionary.clear}</span>
            </Button>
          )}
        </div>
      </header>
      {children}
      {!maximized && <WorkspaceGuide tool={tool} />}
    </div>
  );
};
