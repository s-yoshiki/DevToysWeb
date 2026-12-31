import { CodeEditor } from '@/components/code-editor';
import { languageForFormat } from '@/components/code-editor-language';
import { CopyButton } from '@/components/copy-button';
import { HandoffMenu } from '@/components/handoff-menu';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl } from '@/components/segmented-control';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pane, PaneActions, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { type EscapeTarget, escapeTargets } from '@/libs/domain/text-tools';
import type { WorkspaceProps } from '@/workspaces/types';
import { useStringEscape } from '../hooks/use-string-escape';
import styles from './string-escape-workspace.module.css';

const escapeLabels: Record<EscapeTarget, string> = {
  json: 'JSON',
  javascript: 'JavaScript',
  sql: 'SQL',
  regex: 'RegExp',
  shell: 'Shell',
  csv: 'CSV',
};

export const StringEscapeWorkspace = ({ tool }: WorkspaceProps) => {
  const { dictionary } = useLocale();
  const t = useTranslate();
  const escaper = useStringEscape();

  return (
    <WorkspaceShell tool={tool} onClear={escaper.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div1}>
            <CardTitle className={styles.cardTitle1}>
              {t('エスケープ対象', 'Escape target')}
            </CardTitle>
            <SegmentedControl
              value={escaper.reverse ? 'unescape' : 'escape'}
              onChange={(value) => escaper.setReverse(value === 'unescape')}
              label={t('変換方向', 'Direction')}
              options={[
                { value: 'escape', label: t('エスケープ', 'Escape') },
                { value: 'unescape', label: t('解除', 'Unescape') },
              ]}
            />
          </div>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div2}>
            <SegmentedControl<EscapeTarget>
              value={escaper.target}
              onChange={escaper.setTarget}
              label={t('エスケープ対象', 'Escape target')}
              options={escapeTargets.map((value) => ({ value, label: escapeLabels[value] }))}
            />
          </div>
          {escaper.error && <p className={styles.p1}>{escaper.error}</p>}
          <PaneGrid tabs={[dictionary.input, dictionary.output]}>
            <Pane>
              <PaneHeader title={dictionary.input} />
              <CodeEditor
                value={escaper.input}
                onChange={(value) => escaper.setInput(value)}
                language={escaper.reverse ? languageForFormat(escaper.target) : 'plaintext'}
                ariaLabel={dictionary.input}
              />
            </Pane>
            <Pane variant="result">
              <PaneHeader
                title={dictionary.output}
                actions={
                  <PaneActions>
                    <HandoffMenu from={tool.slug} kind="text" value={escaper.output} />
                    <CopyButton value={escaper.output} />
                  </PaneActions>
                }
              />
              <CodeEditor
                readOnly
                value={escaper.output}
                language={escaper.reverse ? 'plaintext' : languageForFormat(escaper.target)}
                ariaLabel={dictionary.output}
              />
            </Pane>
          </PaneGrid>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
