'use client';

import { Type } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useFancyText } from '../hooks/use-fancy-text';
import s from './fancy-text-workspace.module.css';

export const FancyTextWorkspace = ({ tool }: WorkspaceProps) => {
  const { locale } = useLocale();
  const t = useTranslate();
  const fancyText = useFancyText();

  return (
    <WorkspaceShell tool={tool} onClear={fancyText.clear}>
      <div className={s.div1}>
        <Card className={s.card1}>
          <CardHeader className={s.cardHeader1}>
            <CardTitle className={s.cardTitle1}>
              <Type className={s.type1} />
              {t('変換したいテキスト', 'Text to decorate')}
            </CardTitle>
          </CardHeader>
          <CardContent className={s.cardContent1}>
            <Textarea
              value={fancyText.input}
              onChange={(event) => fancyText.setInput(event.target.value)}
              aria-label={t('変換したいテキスト', 'Text to decorate')}
              placeholder={fancyText.placeholder}
              className={s.textarea1}
            />
          </CardContent>
        </Card>

        <Card className={s.card1}>
          <CardHeader className={s.cardHeader1}>
            <div className={s.div2}>
              <CardTitle className={s.cardTitle2}>
                {t('装飾スタイル', 'Decorated styles')}
              </CardTitle>
              <div className={s.div3}>
                {fancyText.isPlaceholder && (
                  <Badge variant="secondary">{t('プレビュー', 'Preview')}</Badge>
                )}
                <CopyButton value={fancyText.allOutput} />
              </div>
            </div>
          </CardHeader>
          <CardContent className={s.cardContent2}>
            {fancyText.results.map((result) => (
              <div key={result.id} className={s.div4}>
                <div className={s.div5}>
                  <p className={s.p1}>{result.name[locale]}</p>
                  <p className={s.p2}>{result.output}</p>
                </div>
                <CopyButton value={result.output} />
              </div>
            ))}
          </CardContent>
        </Card>

        <p className={s.p3}>
          {t(
            '装飾文字はフォントではなく別のUnicode文字です。読み上げソフトでは正しく読まれず、検索にも一致しません。見出しや本文には使わないでください。',
            'These are different Unicode characters, not a font. Screen readers will not announce them correctly and search will not match them, so avoid using them for headings or body copy.',
          )}
        </p>
      </div>
    </WorkspaceShell>
  );
};
