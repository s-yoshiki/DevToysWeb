'use client';

import { Check, X } from 'lucide-react';
import { useId } from 'react';
import { CodeEditor } from '@/components/code-editor';
import { CopyButton } from '@/components/copy-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { useGlob } from '../hooks/use-glob';
import styles from './glob-workspace.module.css';

export const GlobWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const glob = useGlob();

  return (
    <WorkspaceShell tool={tool} onClear={glob.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div1}>
            <CardTitle className={styles.cardTitle1}>{t('globパターン', 'Glob pattern')}</CardTitle>
            <fieldset
              className={styles.fieldset1}
              aria-label={t('照合オプション', 'Matching options')}
            >
              <Button
                size="sm"
                variant={glob.options.dot ? 'default' : 'ghost'}
                onClick={() => glob.toggle({ dot: !glob.options.dot })}
                className={styles.button1}
              >
                {t('ドットも一致', 'Match dotfiles')}
              </Button>
              <Button
                size="sm"
                variant={glob.options.caseSensitive ? 'default' : 'ghost'}
                onClick={() => glob.toggle({ caseSensitive: !glob.options.caseSensitive })}
                className={styles.button1}
              >
                {t('大文字小文字を区別', 'Case sensitive')}
              </Button>
            </fieldset>
          </div>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div2}>
            <Label htmlFor={`${fieldId}-glob-pattern`}>{t('パターン', 'Pattern')}</Label>
            <Input
              id={`${fieldId}-glob-pattern`}
              value={glob.pattern}
              onChange={(event) => glob.setPattern(event.target.value)}
              className={styles.input1}
              placeholder="src/**/*.{ts,tsx}"
            />
          </div>
          {glob.error && <p className={styles.p1}>{glob.error}</p>}
          <PaneGrid className={styles.paneGrid1}>
            <Pane>
              <PaneHeader title={t('テストするパス', 'Paths to test')} />
              <CodeEditor
                value={glob.paths}
                onChange={(value) => glob.setPaths(value)}
                ariaLabel={t('テストするパス', 'Paths to test')}
              />
            </Pane>
            <Pane variant="result">
              <PaneHeader
                title={t(
                  `一致 ${glob.matched.length} / ${glob.matches.length}`,
                  `${glob.matched.length} of ${glob.matches.length} matched`,
                )}
                actions={<CopyButton value={glob.matchedPaths} />}
              />
              <ul className={styles.ul1}>
                {glob.matches.map((entry) => (
                  <li
                    key={entry.path}
                    className={cn(styles.li1, entry.matched ? styles.li2 : styles.li3)}
                  >
                    {entry.matched ? (
                      <Check className={styles.check1} />
                    ) : (
                      <X className={styles.x1} />
                    )}
                    <span className={styles.span1}>{entry.path}</span>
                  </li>
                ))}
              </ul>
            </Pane>
          </PaneGrid>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
