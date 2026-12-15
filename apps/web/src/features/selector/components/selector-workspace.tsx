'use client';

import { useId } from 'react';

import { CopyButton } from '@/components/copy-button';
import { SegmentedControl } from '@/components/segmented-control';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CodeArea, Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import type { SelectorMode } from '@/features/selector/functions/selector';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useSelector } from '../hooks/use-selector';
import styles from './selector-workspace.module.css';

const modeOptions: { value: SelectorMode; label: string }[] = [
  { value: 'css', label: 'CSS' },
  { value: 'xpath', label: 'XPath' },
];

export const SelectorWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const selector = useSelector();

  return (
    <WorkspaceShell tool={tool} onClear={selector.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div1}>
            <CardTitle className={styles.cardTitle1}>{t('セレクタ', 'Selector')}</CardTitle>
            <SegmentedControl<SelectorMode>
              value={selector.mode}
              options={modeOptions}
              onChange={selector.changeMode}
              label={t('セレクタの種類', 'Selector type')}
            />
          </div>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div2}>
            <Label htmlFor={`${fieldId}-selector-input`}>
              {selector.mode === 'css' ? 'CSS selector' : 'XPath expression'}
            </Label>
            <Input
              id={`${fieldId}-selector-input`}
              value={selector.selector}
              onChange={(event) => selector.setSelector(event.target.value)}
              className={styles.input1}
              placeholder={selector.mode === 'css' ? 'ul.links > li a' : '//a[@href]'}
            />
          </div>
          {selector.error && <p className={styles.p1}>{selector.error}</p>}
          <PaneGrid className={styles.paneGrid1}>
            <Pane>
              <PaneHeader title="HTML" />
              <CodeArea
                value={selector.html}
                onChange={(event) => selector.setHtml(event.target.value)}
                aria-label="HTML"
              />
            </Pane>
            <Pane variant="result">
              <PaneHeader
                title={t(
                  `一致結果 (${selector.matches.length})`,
                  `Matches (${selector.matches.length})`,
                )}
                actions={<CopyButton value={selector.output} />}
              />
              <CodeArea readOnly value={selector.output} aria-label={t('一致結果', 'Matches')} />
            </Pane>
          </PaneGrid>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
