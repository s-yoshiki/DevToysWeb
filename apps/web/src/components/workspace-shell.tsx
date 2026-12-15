'use client';

import { Expand, Maximize2, Minimize2, RotateCcw, Shrink } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { WorkspaceGuide } from '@/components/workspace-guide';
import { useFullscreen } from '@/hooks/use-fullscreen';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { cn } from '@/libs/utils';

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
    <div
      data-workspace-shell
      className={cn('mx-auto max-w-6xl px-3 sm:px-4 lg:px-6', maximized ? 'py-2' : 'py-3')}
    >
      {/* Editor tab strip: the active tool reads as an open file, with the
          frame controls on the right. The tab keeps the page's only <h1>. */}
      <header className="mb-3 flex items-end justify-between gap-3 border-b border-border">
        <div className="flex min-w-0 items-end gap-4">
          <div className="-mb-px flex min-w-0 items-center gap-2 rounded-t-md border border-b-background border-t-2 border-border border-t-primary bg-background px-3 py-2">
            <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <h1 className="truncate text-sm font-semibold tracking-tight">{tool.title[locale]}</h1>
          </div>
          {!maximized && (
            <p className="hidden min-w-0 truncate pb-2 text-xs text-muted-foreground md:block">
              <span className="mr-2 rounded bg-editor-bar px-1.5 py-0.5 font-mono text-[11px]">
                {dictionary.categories[tool.category]}
              </span>
              {tool.description[locale]}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1 pb-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={toggleMaximized}
            aria-pressed={maximized}
            aria-label={maximizeLabel}
            title={maximizeLabel}
          >
            {maximized ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={toggleBrowserFullscreen}
            aria-pressed={browserFullscreen}
            aria-label={fullscreenLabel}
            title={fullscreenLabel}
          >
            {browserFullscreen ? <Shrink className="size-4" /> : <Expand className="size-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={onClear} className="h-8">
            <RotateCcw className="size-4" />
            {dictionary.clear}
          </Button>
        </div>
      </header>
      {children}
      {!maximized && <WorkspaceGuide tool={tool} />}
    </div>
  );
};
