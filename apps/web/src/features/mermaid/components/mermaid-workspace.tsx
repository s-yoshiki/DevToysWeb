'use client';

import { CodeEditor } from '@/components/code-editor';
import { Card, CardContent } from '@/components/ui/card';
import { ErrorBanner, Pane, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useMermaid } from '../hooks/use-mermaid';
import styles from './mermaid-workspace.module.css';

export const MermaidWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const mermaid = useMermaid();

  return (
    <WorkspaceShell tool={tool} onClear={mermaid.clear}>
      <Card className={styles.card1}>
        <CardContent className={styles.cardContent1}>
          <Pane>
            <PaneHeader title="Mermaid" />
            <CodeEditor
              value={mermaid.input}
              onChange={(value) => mermaid.setInput(value)}
              ariaLabel={t('Mermaidコード', 'Mermaid code')}
              className={styles.codeEditor1}
            />
          </Pane>
          <Pane variant="result" className={styles.pane1}>
            <PaneHeader title={t('プレビュー', 'Preview')} />
            {mermaid.error && (
              <ErrorBanner title={t('構文エラー', 'Syntax error')} message={mermaid.error} />
            )}
            <div className={styles.div1} aria-live="polite">
              {mermaid.svg ? (
                <div
                  // Mermaid uses strict security mode for generated SVG
                  dangerouslySetInnerHTML={{ __html: mermaid.svg }}
                />
              ) : (
                !mermaid.error && (
                  <p className={styles.p1}>
                    {t('コードを入力するとプレビューが表示されます', 'Enter code to see a preview')}
                  </p>
                )
              )}
            </div>
          </Pane>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
