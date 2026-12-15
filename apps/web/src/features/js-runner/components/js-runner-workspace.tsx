'use client';

import { Loader2, Play, Square } from 'lucide-react';
import { useId } from 'react';
import { CodeEditor } from '@/components/code-editor';
import { CopyButton } from '@/components/copy-button';
import { SegmentedControl } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { type RunnerLanguage, useJsRunner } from '../hooks/use-js-runner';
import styles from './js-runner-workspace.module.css';

const languageOptions: { value: RunnerLanguage; label: string }[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
];

export const JsRunnerWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const runner = useJsRunner();

  return (
    <WorkspaceShell tool={tool} onClear={runner.clear}>
      <div className={styles.div1}>
        <Card>
          <CardContent className={styles.cardContent1}>
            <SegmentedControl<RunnerLanguage>
              value={runner.language}
              options={languageOptions}
              onChange={runner.setLanguage}
              label={t('言語', 'Language')}
            />
            {runner.running ? (
              <Button variant="outline" onClick={runner.stop}>
                <Square className={styles.square1} />
                {t('停止', 'Stop')}
              </Button>
            ) : (
              <Button onClick={() => void runner.run()}>
                <Play className={styles.square1} />
                {t('実行', 'Run')}
              </Button>
            )}
            {runner.running && (
              <span className={styles.span1}>
                <Loader2 className={styles.loader21} />
                {t('実行中…', 'Running…')}
              </span>
            )}
            {runner.result && !runner.running && (
              <span className={styles.span2}>
                {runner.result.ok
                  ? t(`完了 (${runner.result.ms}ms)`, `Done in ${runner.result.ms}ms`)
                  : t('エラー', 'Error')}
              </span>
            )}
            <span className={styles.span3}>
              {t(
                `標準入力は fs.readFileSync('/dev/stdin') か input() で読めます・${runner.timeoutSeconds}秒でタイムアウト`,
                `Read stdin via fs.readFileSync('/dev/stdin') or input() · ${runner.timeoutSeconds}s timeout`,
              )}
            </span>
          </CardContent>
        </Card>

        <div className={styles.div2}>
          <Card className={styles.card1}>
            <div className={styles.div3}>
              <span className={styles.span4}>{t('コード', 'Code')}</span>
            </div>
            <div className={styles.div4}>
              <CodeEditor
                value={runner.code}
                onChange={runner.setCode}
                language={runner.language === 'typescript' ? 'typescript' : 'javascript'}
                ariaLabel={t('コード', 'Code')}
              />
            </div>
          </Card>

          <div className={styles.div5}>
            <Card>
              <CardContent className={styles.cardContent2}>
                <Label htmlFor={`${fieldId}-runner-stdin`}>
                  {t('標準入力 (stdin)', 'Standard input (stdin)')}
                </Label>
                <Textarea
                  id={`${fieldId}-runner-stdin`}
                  value={runner.stdin}
                  onChange={(event) => runner.setStdin(event.target.value)}
                  className={styles.textarea1}
                  spellCheck={false}
                />
              </CardContent>
            </Card>

            <Card className={styles.card2}>
              <div className={styles.div6}>
                <span className={styles.span4}>
                  {t('標準出力 (stdout)', 'Standard output (stdout)')}
                </span>
                <CopyButton value={runner.result?.stdout ?? ''} />
              </div>
              <pre className={styles.pre1}>
                {runner.result?.stdout || (
                  <span className={styles.span5}>
                    {t('ここに出力が表示されます', 'Output appears here')}
                  </span>
                )}
              </pre>
              {runner.result?.stderr && (
                <div className={styles.div7}>
                  <div className={styles.div8}>
                    {t('標準エラー (stderr)', 'Standard error (stderr)')}
                  </div>
                  <pre className={styles.pre2}>{runner.result.stderr}</pre>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
};
