import { CopyButton } from '@/components/copy-button';
import { HandoffMenu } from '@/components/handoff-menu';
import { useLocale } from '@/components/locale-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CodeArea, Pane, PaneActions, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useListUtils } from '../hooks/use-list-utils';
import { ListOptionsPanel } from './list-options-panel';
import styles from './list-utils-workspace.module.css';

export const ListUtilsWorkspace = ({ tool }: WorkspaceProps) => {
  const { dictionary } = useLocale();
  const t = useTranslate();
  const list = useListUtils();

  return (
    <WorkspaceShell tool={tool} onClear={list.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <CardTitle className={styles.cardTitle1}>
            {t('整形オプション', 'Formatting options')}
          </CardTitle>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <ListOptionsPanel options={list.options} update={list.update} />
          <PaneGrid tabs={[dictionary.input, dictionary.output]}>
            <Pane>
              <PaneHeader title={dictionary.input} />
              <CodeArea
                value={list.input}
                onChange={(event) => list.setInput(event.target.value)}
                aria-label={dictionary.input}
              />
            </Pane>
            <Pane variant="result">
              <PaneHeader
                title={`${dictionary.output} (${list.lineCount})`}
                actions={
                  <PaneActions>
                    <HandoffMenu from={tool.slug} kind="text" value={list.output} />
                    <CopyButton value={list.output} />
                  </PaneActions>
                }
              />
              <CodeArea readOnly value={list.output} aria-label={dictionary.output} />
            </Pane>
          </PaneGrid>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
