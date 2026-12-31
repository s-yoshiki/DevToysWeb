import { CodeEditor } from '@/components/code-editor';
import { languageForFormat } from '@/components/code-editor-language';
import { CopyButton } from '@/components/copy-button';
import { SegmentedControl } from '@/components/segmented-control';
import { Card, CardContent } from '@/components/ui/card';
import { Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { type CurlTarget, curlTargets } from '@/features/curl/functions/curl';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useCurlConverter } from '../hooks/use-curl-converter';
import styles from './curl-workspace.module.css';

const targetOptions = curlTargets.map((value) => ({ value, label: value }));

export const CurlWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const curl = useCurlConverter();

  return (
    <WorkspaceShell tool={tool} onClear={curl.clear}>
      <div className={styles.div1}>
        <SegmentedControl<CurlTarget>
          value={curl.target}
          options={targetOptions}
          onChange={curl.setTarget}
          label={t('出力する言語', 'Output language')}
        />
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <PaneGrid tabs={['cURL', curl.target]} className={styles.paneGrid1}>
              <Pane>
                <PaneHeader title="cURL" />
                <CodeEditor
                  value={curl.input}
                  onChange={(value) => curl.setInput(value)}
                  language="shell"
                  ariaLabel="cURL"
                  className={styles.codeEditor1}
                />
              </Pane>
              <Pane variant="result">
                <PaneHeader title={curl.target} actions={<CopyButton value={curl.value} />} />
                <CodeEditor
                  readOnly
                  value={curl.value}
                  language={languageForFormat(curl.target)}
                  ariaLabel={curl.target}
                  className={styles.codeEditor1}
                />
              </Pane>
            </PaneGrid>
          </CardContent>
        </Card>
        <p className={styles.p1}>
          {t(
            '基本的なメソッド、ヘッダー、リクエストボディに対応します。',
            'Supports common methods, headers, and request bodies.',
          )}
        </p>
      </div>
    </WorkspaceShell>
  );
};
