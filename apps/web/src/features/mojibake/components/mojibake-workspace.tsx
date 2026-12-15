'use client';

import { Sparkles, Wand2 } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useMojibake } from '../hooks/use-mojibake';
import styles from './mojibake-workspace.module.css';

export const MojibakeWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const mojibake = useMojibake();

  return (
    <WorkspaceShell tool={tool} onClear={mojibake.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <div className={styles.div2}>
              <CardTitle className={styles.cardTitle1}>
                {t('文字化けした文字列', 'Garbled text')}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={mojibake.loadSample}>
                <Sparkles className={styles.sparkles1} />
                {t('サンプル', 'Sample')}
              </Button>
            </div>
          </CardHeader>
          <CardContent className={styles.cardContent1}>
            <Textarea
              value={mojibake.input}
              onChange={(event) => mojibake.setInput(event.target.value)}
              aria-label={t('文字化けした文字列', 'Garbled text')}
              placeholder={t('文字化けした文字列を貼り付け…', 'Paste garbled text…')}
              className={styles.textarea1}
            />
          </CardContent>
        </Card>

        {mojibake.best && (
          <Card className={styles.card2}>
            <CardHeader className={styles.cardHeader2}>
              <CardTitle className={styles.cardTitle2}>
                <Wand2 className={styles.wand21} />
                {t('最有力の復元候補', 'Best restoration')}
                <span className={styles.span1}>{mojibake.best.label}</span>
              </CardTitle>
              <CopyButton value={mojibake.best.text} />
            </CardHeader>
            <CardContent className={styles.cardContent2}>
              <p className={styles.p1}>{mojibake.best.text}</p>
            </CardContent>
          </Card>
        )}

        {mojibake.input && mojibake.candidates.length === 0 && (
          <Card className={styles.card3}>
            <CardContent className={styles.cardContent3}>
              {t(
                '復元候補が見つかりませんでした。この方式で戻せる文字化けではない可能性があります（例: 元がUTF-8として不可逆に壊れている）。',
                'No restoration found. This may not be a byte-recoverable mojibake (e.g. the original bytes were irreversibly lost).',
              )}
            </CardContent>
          </Card>
        )}

        {mojibake.candidates.length > 1 && (
          <Card className={styles.card1}>
            <CardHeader className={styles.cardHeader1}>
              <CardTitle className={styles.cardTitle1}>
                {t('他の候補', 'Other candidates')}
              </CardTitle>
            </CardHeader>
            <CardContent className={styles.cardContent4}>
              {mojibake.candidates.slice(1).map((candidate) => (
                <div key={`${candidate.encoding}-${candidate.text}`} className={styles.div3}>
                  <div className={styles.div4}>
                    <p className={styles.p2}>{candidate.label}</p>
                    <p className={styles.p3}>{candidate.text}</p>
                  </div>
                  <CopyButton value={candidate.text} />
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </WorkspaceShell>
  );
};
