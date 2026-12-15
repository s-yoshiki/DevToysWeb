'use client';

import { Expand, Maximize2, Minimize2, RotateCcw, Shrink } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { WorkspaceGuide } from '@/components/workspace-guide';
import { useFullscreen } from '@/hooks/use-fullscreen';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { cn } from '@/libs/utils';
import styles from './workspace-shell.module.css';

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
  onClear: () => void;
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
              <span className={styles.span1}>{dictionary.categories[tool.category]}</span>
              {tool.description[locale]}
            </p>
          )}
        </div>
        <div className={styles.div6}>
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
            className={styles.button1}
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
          <Button variant="ghost" size="sm" onClick={onClear} className={styles.button2}>
            <RotateCcw className={styles.minimize21} />
            {dictionary.clear}
          </Button>
        </div>
      </header>
      {children}
      {!maximized && <WorkspaceGuide tool={tool} />}
    </div>
  );
};
