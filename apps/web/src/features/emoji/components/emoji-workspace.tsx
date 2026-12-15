'use client';

import { Dices, ListChecks, Search, Sparkles } from 'lucide-react';
import { useId, useMemo } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import type { EmojiCategory, EmojiEntry } from '../functions/emoji';
import {
  emojiCategories,
  formatEmojiList,
  getEmojiCodePoints,
  getEmojiHtml,
  getEmojiHtmlDecimal,
  isZwjSequence,
} from '../functions/emoji';
import { type EmojiMode, useEmoji } from '../hooks/use-emoji';
import styles from './emoji-workspace.module.css';

const categoryLabel = (category: EmojiCategory | 'all', t: (ja: string, en: string) => string) => {
  const labels: Record<EmojiCategory | 'all', string> = {
    all: t('すべて', 'All'),
    smileys: t('顔・感情', 'Smileys & emotion'),
    people: t('人・体', 'People & body'),
    animals: t('動物・自然', 'Animals & nature'),
    food: t('食べ物・飲み物', 'Food & drink'),
    travel: t('旅行・場所', 'Travel & places'),
    activities: t('活動', 'Activities'),
    objects: t('物', 'Objects'),
    symbols: t('記号', 'Symbols'),
    flags: t('旗', 'Flags'),
  };
  return labels[category];
};

const OutputRow = ({ label, value }: { label: string; value: string }) => (
  <div className={styles.div1}>
    <div className={styles.div2}>
      <span className={styles.span1}>{label}</span>
      <CopyButton value={value} />
    </div>
    <Textarea readOnly value={value} aria-label={label} className={styles.textarea1} />
  </div>
);

const EmojiTile = ({
  item,
  selected,
  onSelect,
  locale,
}: {
  item: EmojiEntry;
  selected: boolean;
  onSelect: (item: EmojiEntry) => void;
  locale: 'ja' | 'en';
}) => (
  <button
    type="button"
    onClick={() => onSelect(item)}
    className={`${styles.button1} ${selected ? styles.button2 : styles.button3}`}
    title={item.name[locale]}
  >
    <span className={styles.span2} aria-hidden="true">
      {item.emoji}
    </span>
    <span className={styles.span3}>{item.name[locale]}</span>
  </button>
);

export const EmojiWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { locale } = useLocale();
  const t = useTranslate();
  const emoji = useEmoji();
  const resultsList = useMemo(
    () => formatEmojiList(emoji.results, locale),
    [emoji.results, locale],
  );

  const modeOptions: { value: EmojiMode; label: string }[] = [
    { value: 'list', label: t('一覧・検索', 'Browse & search') },
    { value: 'generate', label: t('ランダム生成', 'Random generate') },
  ];

  return (
    <WorkspaceShell tool={tool} onClear={emoji.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div3}>
            <CardTitle className={styles.cardTitle1}>
              <Sparkles className={styles.sparkles1} />
              {t('絵文字ツール', 'Emoji toolkit')}
            </CardTitle>
            <SegmentedControl
              value={emoji.mode}
              onChange={emoji.setMode}
              label={t('絵文字ツールのモード', 'Emoji tool mode')}
              options={modeOptions}
            />
          </div>
        </CardHeader>

        {emoji.mode === 'list' ? (
          <div className={styles.div4}>
            <CardContent className={styles.cardContent1}>
              <div className={styles.div5}>
                <div className={styles.div6}>
                  <Label htmlFor={`${fieldId}-emoji-search`}>
                    {t('名前・キーワード・絵文字で検索', 'Search by name, keyword, or emoji')}
                  </Label>
                  <div className={styles.div7}>
                    <Search className={styles.search1} />
                    <Input
                      id={`${fieldId}-emoji-search`}
                      value={emoji.query}
                      onChange={(event) => emoji.setQuery(event.target.value)}
                      placeholder={t('例：犬、rocket、❤️', 'e.g. dog, rocket, ❤️')}
                      className={styles.input1}
                    />
                  </div>
                </div>
                <div className={styles.div6}>
                  <Label>{t('カテゴリ', 'Category')}</Label>
                  <Select
                    value={emoji.category}
                    onValueChange={(value) =>
                      value && emoji.setCategory(value as EmojiCategory | 'all')
                    }
                  >
                    <SelectTrigger className={styles.selectTrigger1}>
                      <SelectValue>{categoryLabel(emoji.category, t)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {emojiCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {categoryLabel(category, t)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className={styles.div8}>
                <p className={styles.p1}>
                  {emoji.results.length} / {emoji.total} {t('件', 'matches')}
                </p>
                <Badge variant="secondary">{categoryLabel(emoji.category, t)}</Badge>
              </div>

              <div className={styles.div9}>
                <p className={styles.p2}>
                  <ListChecks className={styles.listChecks1} aria-hidden="true" />
                  {t(
                    '表示中の絵文字を「絵文字・名前・Unicode・HTML」の一覧としてコピー',
                    'Copy the emoji shown here as a list of emoji, name, Unicode, and HTML',
                  )}
                </p>
                <CopyButton value={resultsList} />
              </div>

              <div className={styles.div10}>
                {emoji.results.map((item) => (
                  <EmojiTile
                    key={`${item.category}-${item.emoji}`}
                    item={item}
                    selected={item.emoji === emoji.selected.emoji}
                    onSelect={emoji.select}
                    locale={locale}
                  />
                ))}
              </div>
              {emoji.results.length === 0 && (
                <p className={styles.p3}>
                  {t(
                    '一致する絵文字がありません。検索語やカテゴリを変えてください。',
                    'No matching emoji. Try another query or category.',
                  )}
                </p>
              )}
            </CardContent>

            <div className={styles.div11}>
              <div className={styles.div12}>
                <p className={styles.span1}>{t('選択中', 'Selected')}</p>
                <div className={styles.div13}>
                  <span className={styles.span4} aria-hidden="true">
                    {emoji.selected.emoji}
                  </span>
                  <div className={styles.div14}>
                    <p className={styles.p4}>{emoji.selected.name[locale]}</p>
                    <div className={styles.div15}>
                      <Badge variant="outline">{categoryLabel(emoji.selected.category, t)}</Badge>
                      {isZwjSequence(emoji.selected.emoji) && (
                        <Badge variant="secondary">{t('ZWJ接合', 'ZWJ sequence')}</Badge>
                      )}
                    </div>
                  </div>
                </div>
                {isZwjSequence(emoji.selected.emoji) && (
                  <p className={styles.p5}>
                    {t(
                      '複数の絵文字をゼロ幅接合子（U+200D）でつないだシーケンスです。',
                      'A sequence that joins multiple emoji with the zero-width joiner (U+200D).',
                    )}
                  </p>
                )}
              </div>
              <div>
                <OutputRow label={t('テキスト', 'Text')} value={emoji.selected.emoji} />
                <OutputRow label="Unicode" value={getEmojiCodePoints(emoji.selected.emoji)} />
                <OutputRow
                  label={t('HTML（16進）', 'HTML (hex)')}
                  value={getEmojiHtml(emoji.selected.emoji)}
                />
                <OutputRow
                  label={t('HTML（10進）', 'HTML (decimal)')}
                  value={getEmojiHtmlDecimal(emoji.selected.emoji)}
                />
              </div>
            </div>
          </div>
        ) : (
          <CardContent className={styles.cardContent2}>
            <div className={styles.div16}>
              <div className={styles.div17}>
                <div className={styles.div6}>
                  <Label>{t('生成するカテゴリ', 'Generation category')}</Label>
                  <Select
                    value={emoji.category}
                    onValueChange={(value) =>
                      value && emoji.setCategory(value as EmojiCategory | 'all')
                    }
                  >
                    <SelectTrigger className={styles.selectTrigger1}>
                      <SelectValue>{categoryLabel(emoji.category, t)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {emojiCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {categoryLabel(category, t)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className={styles.div6}>
                  <Label htmlFor={`${fieldId}-emoji-count`}>
                    {t('個数（最大30）', 'Count (max 30)')}
                  </Label>
                  <Input
                    id={`${fieldId}-emoji-count`}
                    type="number"
                    min={1}
                    max={30}
                    value={emoji.count}
                    onChange={(event) => emoji.setCount(Number(event.target.value))}
                  />
                </div>
              </div>
              <Button onClick={emoji.generate}>
                <Dices className={styles.dices1} />
                {t('絵文字を生成', 'Generate emoji')}
              </Button>
              <p className={styles.p1}>
                {t(
                  'Unicode絵文字をカテゴリからランダムに選びます。',
                  'Randomly pick Unicode emoji from the selected category.',
                )}
              </p>
            </div>

            <Card className={styles.card2}>
              <CardHeader className={styles.cardHeader2}>
                <div className={styles.div18}>
                  <CardTitle className={styles.cardTitle2}>
                    {t('生成結果', 'Generated result')}
                  </CardTitle>
                  <CopyButton value={emoji.generatedOutput} />
                </div>
              </CardHeader>
              <CardContent className={styles.cardContent3}>
                <div className={styles.div19}>{emoji.generatedOutput}</div>
                <Textarea
                  readOnly
                  value={emoji.generatedOutput}
                  aria-label={t('生成結果', 'Generated result')}
                  className={styles.textarea2}
                />
                <div className={styles.div20}>
                  {emoji.generatedTiles.map(({ item, key }) => (
                    <Button
                      key={key}
                      variant="outline"
                      size="sm"
                      title={item.name[locale]}
                      onClick={() => emoji.select(item)}
                    >
                      <span className={styles.span5} aria-hidden="true">
                        {item.emoji}
                      </span>
                      {item.name[locale]}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </CardContent>
        )}
      </Card>
    </WorkspaceShell>
  );
};
