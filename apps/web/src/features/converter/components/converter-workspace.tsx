import { useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Card, CardContent } from '@/components/ui/card';
import { StatusBar, StatusItem } from '@/components/status-bar';
import { ErrorBanner, PaneGrid } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useConverter } from '../hooks/use-converter';
import { GeneratorOptions } from './converter-options';
import { InputPane, OutputPane } from './converter-panes';
import { ConverterToolbar } from './converter-toolbar';
import styles from './converter-workspace.module.css';

/**
 * Default workspace: a single text input transformed into a single text output,
 * shared by every catalog entry without a bespoke interface.
 */
export const ConverterWorkspace = ({ tool }: WorkspaceProps) => {
  const { locale, dictionary } = useLocale();
  const t = useTranslate();
  const converter = useConverter(tool);
  const [cursor, setCursor] = useState({ line: 1, column: 1 });

  return (
    <WorkspaceShell tool={tool} onClear={converter.clear}>
      <Card className={styles.card1}>
        <ConverterToolbar converter={converter} />
        <CardContent className={styles.cardContent1}>
          {converter.isGenerator && (
            <GeneratorOptions converter={converter} withLength={tool.slug === 'password'} />
          )}
          {converter.error && (
            <ErrorBanner
              title={t('変換できませんでした', 'Conversion failed')}
              message={converter.error}
            />
          )}
          {converter.isGenerator ? (
            <div className={styles.div1}>
              <OutputPane converter={converter} label={tool.title[locale]} slug={tool.slug} />
            </div>
          ) : (
            <PaneGrid tabs={[dictionary.input, dictionary.output]} className={styles.panes}>
              <InputPane converter={converter} onCursorChange={setCursor} />
              <OutputPane converter={converter} label={converter.outputFormat} slug={tool.slug} />
            </PaneGrid>
          )}
        </CardContent>
        <StatusBar
          tone={converter.error ? 'error' : 'default'}
          left={
            <>
              <StatusItem>
                {converter.isGenerator
                  ? tool.title[locale]
                  : `${converter.inputFormat} → ${converter.outputFormat}`}
              </StatusItem>
              {!converter.isGenerator && (
                <StatusItem>
                  {t('行', 'Ln')} {cursor.line}, {t('列', 'Col')} {cursor.column}
                </StatusItem>
              )}
            </>
          }
          right={
            <>
              {/* Generated output is random, so its length would differ between the
                  prerendered HTML and the first client render (hydration mismatch). */}
              {!converter.isGenerator && (
                <>
                  <StatusItem>
                    {converter.input.length.toLocaleString('en-US')} {t('文字', 'chars')}
                  </StatusItem>
                  <StatusItem>
                    {t('出力', 'Out')} {converter.output.length.toLocaleString('en-US')}{' '}
                    {t('文字', 'chars')}
                  </StatusItem>
                </>
              )}
              <StatusItem>
                {converter.error ? `✕ ${t('エラー', 'Error')}` : `✓ ${t('正常', 'OK')}`}
              </StatusItem>
            </>
          }
        />
      </Card>
    </WorkspaceShell>
  );
};
