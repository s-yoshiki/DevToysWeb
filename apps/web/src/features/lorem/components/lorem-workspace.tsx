'use client';

import { Play } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl, ToggleRow } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import type { LoremLanguage, LoremUnit } from '@/features/lorem/functions/lorem';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useLorem } from '../hooks/use-lorem';
import styles from './lorem-workspace.module.css';

export const LoremWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { dictionary } = useLocale();
  const t = useTranslate();
  const lorem = useLorem();

  return (
    <WorkspaceShell tool={tool} onClear={lorem.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div1}>
            <CardTitle className={styles.cardTitle1}>
              {t('生成設定', 'Generator settings')}
            </CardTitle>
            <Button size="sm" onClick={lorem.regenerate}>
              <Play className={styles.play1} />
              {dictionary.generate}
            </Button>
          </div>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div2}>
            <div className={styles.div3}>
              <Label>{t('単位', 'Unit')}</Label>
              <SegmentedControl<LoremUnit>
                value={lorem.unit}
                onChange={lorem.setUnit}
                label={t('単位', 'Unit')}
                options={[
                  { value: 'paragraphs', label: t('段落', 'Paragraphs') },
                  { value: 'sentences', label: t('文', 'Sentences') },
                  { value: 'words', label: t('単語', 'Words') },
                ]}
              />
            </div>
            <div className={styles.div3}>
              <Label>{t('言語', 'Language')}</Label>
              <SegmentedControl<LoremLanguage>
                value={lorem.language}
                onChange={lorem.setLanguage}
                label={t('言語', 'Language')}
                options={[
                  { value: 'la', label: 'Lorem Ipsum' },
                  { value: 'ja', label: t('日本語', 'Japanese') },
                ]}
              />
            </div>
            <div className={styles.div3}>
              <Label htmlFor={`${fieldId}-lorem-count`}>{t('個数', 'Count')}</Label>
              <Input
                id={`${fieldId}-lorem-count`}
                type="number"
                min={1}
                max={200}
                value={lorem.count}
                onChange={(event) => lorem.setCount(Number(event.target.value))}
              />
            </div>
            <div className={styles.div4}>
              <div className={styles.div5}>
                <ToggleRow
                  id={`${fieldId}-lorem-start`}
                  label={t('"Lorem ipsum" で開始', 'Start with “Lorem ipsum”')}
                  checked={lorem.startWithLorem}
                  onChange={lorem.setStartWithLorem}
                />
              </div>
            </div>
          </div>
          <div className={styles.div6}>
            <div className={styles.div7}>
              <span className={styles.span1}>{dictionary.output}</span>
              <CopyButton value={lorem.output} />
            </div>
            <Textarea
              readOnly
              value={lorem.output}
              aria-label={dictionary.output}
              className={styles.textarea1}
            />
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
