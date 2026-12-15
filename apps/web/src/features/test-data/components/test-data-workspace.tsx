'use client';

import { RefreshCw } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { FIELD_DEFS, type OutputFormat, type TestDataLocale } from '../functions/test-data';
import { useTestData } from '../hooks/use-test-data';
import styles from './test-data-workspace.module.css';

export const TestDataWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { locale, dictionary } = useLocale();
  const t = useTranslate();
  const data = useTestData();

  return (
    <WorkspaceShell tool={tool} onClear={data.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <div className={styles.div2}>
              <CardTitle className={styles.cardTitle1}>
                {t('生成設定', 'Generator settings')}
              </CardTitle>
              <Button size="sm" onClick={data.regenerate}>
                <RefreshCw className={styles.refreshCw1} />
                {t('再生成', 'Regenerate')}
              </Button>
            </div>
          </CardHeader>
          <CardContent className={styles.cardContent1}>
            <div>
              <Label className={styles.label1}>{t('フィールド', 'Fields')}</Label>
              <div className={styles.div3}>
                {FIELD_DEFS.map((field) => {
                  const active = data.selected.includes(field.key);
                  return (
                    <button
                      type="button"
                      key={field.key}
                      onClick={() => data.toggleField(field.key)}
                      aria-pressed={active}
                      className={cn(styles.button1, active ? styles.button2 : styles.button3)}
                    >
                      {field.label[locale]}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className={styles.div4}>
              <div className={styles.div5}>
                <Label htmlFor={`${fieldId}-td-count`}>{t('行数', 'Rows')}</Label>
                <Input
                  id={`${fieldId}-td-count`}
                  type="number"
                  min={1}
                  max={1000}
                  value={data.count}
                  onChange={(event) =>
                    data.setCount(Math.max(1, Math.min(Number(event.target.value) || 1, 1000)))
                  }
                />
              </div>
              <div className={styles.div5}>
                <Label>{t('言語', 'Locale')}</Label>
                <SegmentedControl<TestDataLocale>
                  value={data.locale}
                  onChange={data.setLocale}
                  label={t('言語', 'Locale')}
                  options={[
                    { value: 'ja', label: t('日本語', 'Japanese') },
                    { value: 'en', label: 'English' },
                  ]}
                />
              </div>
              <div className={styles.div5}>
                <Label>{t('形式', 'Format')}</Label>
                <SegmentedControl<OutputFormat>
                  value={data.format}
                  onChange={data.setFormat}
                  label={t('形式', 'Format')}
                  options={[
                    { value: 'json', label: 'JSON' },
                    { value: 'csv', label: 'CSV' },
                    { value: 'tsv', label: 'TSV' },
                    { value: 'sql', label: 'SQL' },
                    { value: 'markdown', label: 'MD' },
                  ]}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {data.selected.length > 0 && (
          <Card className={styles.card1}>
            <CardHeader className={styles.cardHeader1}>
              <CardTitle className={styles.cardTitle1}>
                {t('プレビュー', 'Preview')}
                <span className={styles.span1}>
                  {t(`先頭${data.preview.length}行`, `first ${data.preview.length} rows`)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className={styles.cardContent2}>
              <div className={styles.div6}>
                <table className={styles.table1}>
                  <thead className={styles.thead1}>
                    <tr>
                      {data.selected.map((key) => (
                        <th key={key} className={styles.th1}>
                          {FIELD_DEFS.find((f) => f.key === key)?.label[locale]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.preview.map((item) => (
                      <tr key={item.key} className={styles.tr1}>
                        {data.selected.map((key) => (
                          <td key={key} className={styles.td1}>
                            {String(item.row[key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader2}>
            <CardTitle className={styles.cardTitle1}>{dictionary.output}</CardTitle>
            <CopyButton value={data.output} />
          </CardHeader>
          <CardContent className={styles.cardContent2}>
            <Textarea
              readOnly
              value={data.output}
              aria-label={dictionary.output}
              className={styles.textarea1}
            />
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
