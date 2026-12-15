'use client';

import { Eye, Search, Sparkles, Trash2 } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import type { InvisibleCharacter } from '../functions/invisible';
import { type InvisibleMode, useInvisible } from '../hooks/use-invisible';
import styles from './invisible-workspace.module.css';

const StatTile = ({ label, value }: { label: string; value: number }) => (
  <div className={styles.div1}>
    <div className={styles.div2}>{label}</div>
    <div className={styles.div3}>{value}</div>
  </div>
);

const CharacterRow = ({
  item,
  locale,
  t,
}: {
  item: InvisibleCharacter;
  locale: 'ja' | 'en';
  t: (ja: string, en: string) => string;
}) => (
  <div className={styles.div4}>
    <div className={styles.div5}>
      <Badge variant="outline" className={styles.badge1}>
        {item.marker}
      </Badge>
    </div>
    <div className={styles.div6}>
      <div>{item.unicode}</div>
      <div className={styles.div7}>{item.javascript}</div>
    </div>
    <div className={styles.div8}>
      <p className={styles.p1}>{item.name[locale]}</p>
      <p className={styles.p2}>{item.description[locale]}</p>
    </div>
    <div className={styles.div2}>{t('実体の1文字をコピー', 'Copy the actual character')}</div>
    <CopyButton value={item.character} />
  </div>
);

export const InvisibleWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { locale } = useLocale();
  const t = useTranslate();
  const invisible = useInvisible();
  const modeOptions: { value: InvisibleMode; label: string }[] = [
    { value: 'inspect', label: t('検出・可視化', 'Inspect & visualize') },
    { value: 'catalog', label: t('文字一覧', 'Character catalog') },
  ];

  return (
    <WorkspaceShell tool={tool} onClear={invisible.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div9}>
            <CardTitle className={styles.cardTitle1}>
              <Eye className={styles.eye1} />
              {t('見えない文字ツール', 'Invisible character toolkit')}
            </CardTitle>
            <SegmentedControl
              value={invisible.mode}
              onChange={invisible.setMode}
              label={t('見えない文字ツールのモード', 'Invisible character tool mode')}
              options={modeOptions}
            />
          </div>
        </CardHeader>

        {invisible.mode === 'inspect' ? (
          <div className={styles.div10}>
            <Card className={styles.card2}>
              <CardHeader className={styles.cardHeader2}>
                <div className={styles.div9}>
                  <CardTitle className={styles.cardTitle2}>
                    {t('調べるテキスト', 'Text to inspect')}
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={invisible.loadSample}>
                    <Sparkles className={styles.sparkles1} />
                    {t('サンプル', 'Sample')}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className={styles.cardContent1}>
                <Textarea
                  value={invisible.input}
                  onChange={(event) => invisible.setInput(event.target.value)}
                  aria-label={t('調べるテキスト', 'Text to inspect')}
                  placeholder={t('テキストを貼り付け…', 'Paste text to inspect…')}
                  className={styles.textarea1}
                />
              </CardContent>
            </Card>

            <div className={styles.div11}>
              <StatTile label={t('検出数', 'Detected')} value={invisible.occurrences.length} />
              <StatTile
                label={t('種類数', 'Unique types')}
                value={new Set(invisible.occurrences.map((item) => item.unicode)).size}
              />
              <StatTile
                label={t('空白文字', 'Whitespace')}
                value={
                  invisible.occurrences.filter((item) => item.category === 'whitespace').length
                }
              />
              <StatTile
                label={t('制御・その他', 'Controls & other')}
                value={
                  invisible.occurrences.filter((item) => item.category !== 'whitespace').length
                }
              />
            </div>

            <div className={styles.div12}>
              <Card className={styles.card2}>
                <CardHeader className={styles.cardHeader2}>
                  <div className={styles.div13}>
                    <CardTitle className={styles.cardTitle2}>
                      {t('可視化プレビュー', 'Visualized preview')}
                    </CardTitle>
                    <CopyButton value={invisible.visualized} />
                  </div>
                </CardHeader>
                <CardContent className={styles.cardContent2}>
                  <pre className={styles.pre1}>
                    {invisible.visualized || t('入力なし', 'No input')}
                  </pre>
                  <p className={styles.p3}>
                    {t(
                      '空白や制御文字を記号・名前に置き換えて表示しています。',
                      'Whitespace and control characters are shown as visible markers.',
                    )}
                  </p>
                </CardContent>
              </Card>

              <Card className={styles.card2}>
                <CardHeader className={styles.cardHeader2}>
                  <div className={styles.div9}>
                    <CardTitle className={styles.cardTitle2}>
                      {t('検出文字を除いた結果', 'Text without detected characters')}
                    </CardTitle>
                    <div className={styles.div5}>
                      <CopyButton value={invisible.cleaned} />
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!invisible.occurrences.length}
                        onClick={invisible.removeDetected}
                      >
                        <Trash2 className={styles.sparkles1} />
                        {t('反映', 'Apply')}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className={styles.cardContent3}>
                  <Textarea
                    readOnly
                    value={invisible.cleaned}
                    aria-label={t('検出文字を除いた結果', 'Text without detected characters')}
                    className={styles.textarea2}
                  />
                  <p className={styles.p4}>
                    {t(
                      '注意: 結合文字・方向制御・絵文字に必要な文字まで削除すると表示や意味が壊れることがあります。',
                      'Caution: removing joiners or direction controls can break text, language shaping, or emoji.',
                    )}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className={styles.card2}>
              <CardHeader className={styles.cardHeader3}>
                <CardTitle className={styles.cardTitle2}>
                  {t('検出した文字', 'Detected characters')}
                </CardTitle>
              </CardHeader>
              {invisible.occurrences.length ? (
                <CardContent className={styles.cardContent4}>
                  {invisible.occurrences.map((item) => (
                    <div key={`${item.index}-${item.codePoint}`} className={styles.div14}>
                      <span className={styles.span1}>
                        {t(`${item.line}行${item.column}列`, `Ln ${item.line}, Col ${item.column}`)}
                      </span>
                      <Badge variant="secondary" className={styles.badge2}>
                        {item.marker}
                      </Badge>
                      <code className={styles.code1}>{item.unicode}</code>
                      <div className={styles.div8}>
                        <p className={styles.p5}>{item.name[locale]}</p>
                        <p className={styles.p6}>{item.javascript}</p>
                      </div>
                      <CopyButton value={item.character} />
                    </div>
                  ))}
                </CardContent>
              ) : (
                <CardContent className={styles.cardContent5}>
                  {t('見えない文字は検出されませんでした。', 'No invisible characters detected.')}
                </CardContent>
              )}
            </Card>
          </div>
        ) : (
          <div className={styles.div10}>
            <div className={styles.div15}>
              <div className={styles.div16}>
                <Label htmlFor={`${fieldId}-invisible-search`}>
                  {t('名前・Unicode・用途で検索', 'Search by name, Unicode, or purpose')}
                </Label>
                <div className={styles.div17}>
                  <Search className={styles.search1} />
                  <Input
                    id={`${fieldId}-invisible-search`}
                    value={invisible.query}
                    onChange={(event) => invisible.setQuery(event.target.value)}
                    placeholder={t('例：ゼロ幅、U+200B、BOM', 'e.g. zero width, U+200B, BOM')}
                    className={styles.input1}
                  />
                </div>
              </div>
              <div className={styles.div16}>
                <Label>{t('カテゴリ', 'Category')}</Label>
                <SegmentedControl
                  value={invisible.category}
                  onChange={invisible.setCategory}
                  label={t('見えない文字のカテゴリ', 'Invisible character category')}
                  options={[
                    { value: 'all', label: t('すべて', 'All') },
                    { value: 'whitespace', label: t('空白', 'Whitespace') },
                    { value: 'format', label: t('制御', 'Controls') },
                    { value: 'blank', label: t('空白風', 'Blank-looking') },
                  ]}
                />
              </div>
            </div>
            <p className={styles.div2}>
              {invisible.catalogResults.length} / {invisible.total}{' '}
              {t(
                '文字を表示中。コピーはコード表記ではなく実体の1文字です。',
                'characters shown. Copy buttons copy the actual character, not the code notation.',
              )}
            </p>
            <Card className={styles.card2}>
              <CardContent className={styles.cardContent4}>
                {invisible.catalogResults.map((item) => (
                  <CharacterRow key={item.unicode} item={item} locale={locale} t={t} />
                ))}
                {!invisible.catalogResults.length && (
                  <div className={styles.cardContent5}>
                    {t('一致する文字がありません。', 'No matching characters.')}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </Card>
    </WorkspaceShell>
  );
};
