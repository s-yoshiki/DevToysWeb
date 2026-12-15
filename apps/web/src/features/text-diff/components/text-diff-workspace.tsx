'use client';

import { Card, CardContent } from '@/components/ui/card';
import { CodeArea, Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useTextDiff } from '../hooks/use-text-diff';
import styles from './text-diff-workspace.module.css';

export const TextDiffWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const diff = useTextDiff();

  return (
    <WorkspaceShell tool={tool} onClear={diff.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <PaneGrid>
              <Pane>
                <PaneHeader title={t('変更前', 'Before')} />
                <CodeArea
                  value={diff.before}
                  onChange={(event) => diff.setBefore(event.target.value)}
                  aria-label={t('変更前', 'Before')}
                  className={styles.codeArea1}
                />
              </Pane>
              <Pane variant="result" className={styles.pane1}>
                <PaneHeader title={t('変更後', 'After')} />
                <CodeArea
                  value={diff.after}
                  onChange={(event) => diff.setAfter(event.target.value)}
                  aria-label={t('変更後', 'After')}
                  className={styles.codeArea1}
                />
              </Pane>
            </PaneGrid>
          </CardContent>
        </Card>
        <Card>
          <CardContent className={styles.cardContent2}>
            <div className={styles.div2}>
              {t(
                `${diff.additions}件の追加、${diff.deletions}件の削除`,
                `${diff.additions} additions, ${diff.deletions} deletions`,
              )}
            </div>
            <pre className={styles.pre1}>
              {diff.changes.map((part, index) => (
                <span
                  // diff parts have no identity beyond their position
                  key={`${index}-${part.value}`}
                  className={part.added ? styles.span1 : part.removed ? styles.span2 : ''}
                >
                  {part.value}
                </span>
              ))}
            </pre>
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
