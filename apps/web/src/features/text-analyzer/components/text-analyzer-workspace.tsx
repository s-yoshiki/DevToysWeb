'use client';

import { CopyButton } from '@/components/copy-button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useTextAnalyzer } from '../hooks/use-text-analyzer';
import styles from './text-analyzer-workspace.module.css';

const StatTile = ({ label, value }: { label: string; value: number }) => (
  <div className={styles.div1}>
    <div className={styles.div2}>{label}</div>
    <div className={styles.div3}>{value}</div>
  </div>
);

export const TextAnalyzerWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const analyzer = useTextAnalyzer();
  const tiles = [
    { label: t('文字数', 'Characters'), value: analyzer.stats.characters },
    { label: t('単語数', 'Words'), value: analyzer.stats.words },
    { label: t('行数', 'Lines'), value: analyzer.stats.lines },
    { label: t('UTF-8バイト', 'UTF-8 bytes'), value: analyzer.stats.bytes },
  ];

  return (
    <WorkspaceShell tool={tool} onClear={analyzer.clear}>
      <Card className={styles.card1}>
        <CardContent className={styles.cardContent1}>
          <Textarea
            value={analyzer.input}
            onChange={(event) => analyzer.setInput(event.target.value)}
            aria-label={t('テキスト', 'Text')}
            className={styles.textarea1}
          />
          <div className={styles.div4}>
            {tiles.map((tile) => (
              <StatTile key={tile.label} label={tile.label} value={tile.value} />
            ))}
          </div>
          <div className={styles.div5}>
            {Object.entries(analyzer.conversions).map(([label, value]) => (
              <div key={label} className={styles.div6}>
                <div className={styles.div7}>
                  <Label>{label}</Label>
                  <CopyButton value={value} />
                </div>
                <div className={styles.div8}>{value}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
