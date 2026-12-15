'use client';

import { useId } from 'react';

import { CodeEditor } from '@/components/code-editor';
import { CopyButton } from '@/components/copy-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useRegex } from '../hooks/use-regex';
import styles from './regex-workspace.module.css';

export const RegexWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const regex = useRegex();

  return (
    <WorkspaceShell tool={tool} onClear={regex.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <CardTitle className={styles.cardTitle1}>
            {t('正規表現の設定', 'Expression settings')}
          </CardTitle>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-regex-pattern`}>{t('パターン', 'Pattern')}</Label>
              <Input
                id={`${fieldId}-regex-pattern`}
                value={regex.pattern}
                onChange={(event) => regex.setPattern(event.target.value)}
                className={styles.input1}
                placeholder="(?<name>\\w+)"
              />
            </div>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-regex-flags`}>{t('フラグ', 'Flags')}</Label>
              <Input
                id={`${fieldId}-regex-flags`}
                value={regex.flags}
                onChange={(event) => regex.setFlags(event.target.value)}
                className={styles.input1}
                placeholder="gimu"
              />
            </div>
          </div>
          <PaneGrid className={styles.paneGrid1}>
            <Pane>
              <PaneHeader title={t('テスト文字列', 'Test text')} />
              <CodeEditor
                value={regex.input}
                onChange={(value) => regex.setInput(value)}
                ariaLabel={t('テスト文字列', 'Test text')}
              />
            </Pane>
            <Pane variant="result">
              <PaneHeader
                title={t(`一致結果 (${regex.matches.length})`, `Matches (${regex.matches.length})`)}
                actions={<CopyButton value={regex.output} />}
              />
              <div className={styles.div3}>
                {regex.error ? (
                  <p className={styles.p1}>{regex.error}</p>
                ) : regex.matches.length === 0 ? (
                  <p className={styles.p2}>{t('一致する箇所はありません', 'No matches')}</p>
                ) : (
                  <ul className={styles.div2}>
                    {regex.matches.map((m) => (
                      <li key={m.key} className={styles.li1}>
                        <div className={styles.div4}>
                          <span className={styles.span1}>{m.match}</span>
                          <span className={styles.span2}>index {m.index}</span>
                        </div>
                        {m.groups.length > 0 && (
                          <dl className={styles.dl1}>
                            {m.groups.map((group) => (
                              <div key={group.name} className={styles.div5}>
                                <dt className={styles.dt1}>{group.name}</dt>
                                <dd className={styles.dd1}>
                                  {group.value ?? <span className={styles.span3}>undefined</span>}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Pane>
          </PaneGrid>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
