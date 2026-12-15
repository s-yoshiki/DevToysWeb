'use client';

import { Check, Dices, Search, Smile } from 'lucide-react';
import { useId } from 'react';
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
import type { Locale } from '@/i18n/dictionaries';
import type { WorkspaceProps } from '@/workspaces/types';
import type { KaomojiCategory, KaomojiEntry } from '../functions/kaomoji';
import {
  getKaomojiCodePoints,
  getKaomojiDisplayWidth,
  getKaomojiHtml,
  getKaomojiUnicodeEscape,
  kaomojiCategories,
} from '../functions/kaomoji';
import type { PairPart, SinglePart } from '../functions/kaomoji-parts';
import {
  kaomojiArms,
  kaomojiBrackets,
  kaomojiDecorations,
  kaomojiEyes,
  kaomojiMouths,
} from '../functions/kaomoji-parts';
import { type KaomojiMode, useKaomoji } from '../hooks/use-kaomoji';
import { useKaomojiGrid } from '../hooks/use-kaomoji-grid';
import styles from './kaomoji-workspace.module.css';

const categoryLabel = (
  category: KaomojiCategory | 'all',
  t: (ja: string, en: string) => string,
) => {
  const labels: Record<KaomojiCategory | 'all', string> = {
    all: t('すべて', 'All'),
    joy: t('喜び・笑い', 'Joy & laughter'),
    love: t('愛情・照れ', 'Love & bashful'),
    sad: t('悲しみ・涙', 'Sadness & tears'),
    anger: t('怒り', 'Anger'),
    surprise: t('驚き', 'Surprise'),
    greeting: t('挨拶・お辞儀', 'Greetings & bows'),
    celebrate: t('祝う・応援', 'Celebration & cheering'),
    trouble: t('困る・謝る', 'Trouble & apology'),
    action: t('動作・リアクション', 'Actions & reactions'),
    animal: t('動物', 'Animals'),
    misc: t('その他・装飾', 'Misc & decorated'),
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

/*
 * Kaomoji range from 3 to over 25 columns wide. Rather than clip the art, wide
 * entries shrink a step and claim a double-width cell so the whole face stays
 * on one line. Thresholds are in columns, not characters, because a short run
 * of full-width glyphs is far wider than the same number of ASCII ones.
 */
const tileLayout = (kaomoji: string) => {
  const width = getKaomojiDisplayWidth(kaomoji);
  if (width > 16) return { span: 'col-span-2', font: 'text-xs' };
  if (width > 10) return { span: '', font: 'text-sm' };
  return { span: '', font: 'text-base' };
};

const KaomojiTile = ({
  item,
  index,
  focused,
  registerRef,
  onFocus,
  selected,
  copied,
  onPick,
  locale,
  copiedLabel,
}: {
  item: KaomojiEntry;
  index: number;
  focused: boolean;
  registerRef: (element: HTMLButtonElement | null) => void;
  onFocus: (index: number) => void;
  selected: boolean;
  copied: boolean;
  onPick: (item: KaomojiEntry) => void;
  locale: Locale;
  copiedLabel: string;
}) => {
  const { span, font } = tileLayout(item.kaomoji);
  return (
    <button
      type="button"
      ref={registerRef}
      // Roving tabindex: the grid is a single tab stop, arrows move inside it.
      tabIndex={focused ? 0 : -1}
      onFocus={() => onFocus(index)}
      onClick={() => onPick(item)}
      className={`${styles.button1} ${span} ${selected ? styles.button2 : styles.button3}`}
      title={item.name[locale]}
    >
      <span className={`${styles.span2} ${font}`}>{item.kaomoji}</span>
      <span className={styles.span3}>{item.name[locale]}</span>
      {copied && (
        <span className={styles.span4}>
          <Check className={styles.check1} />
          {copiedLabel}
        </span>
      )}
    </button>
  );
};

const PartSelect = <Part extends PairPart | SinglePart>({
  id,
  label,
  parts,
  value,
  onChange,
  locale,
}: {
  id: string;
  label: string;
  parts: readonly Part[];
  value: string;
  onChange: (value: string) => void;
  locale: Locale;
}) => {
  const active = parts.find((part) => part.id === value) ?? parts[0];
  return (
    <div className={styles.div3}>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger id={id} className={styles.selectTrigger1}>
          <SelectValue>{active.label[locale]}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {parts.map((part) => (
            <SelectItem key={part.id} value={part.id}>
              {part.label[locale]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export const KaomojiWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { locale } = useLocale();
  const t = useTranslate();
  const kaomoji = useKaomoji();
  const grid = useKaomojiGrid(kaomoji.results.length);

  const modeOptions: { value: KaomojiMode; label: string }[] = [
    { value: 'list', label: t('一覧・検索', 'Browse & search') },
    { value: 'build', label: t('パーツ組み立て', 'Parts builder') },
  ];

  const copiedLabel = t('コピーしました', 'Copied');

  return (
    <WorkspaceShell tool={tool} onClear={kaomoji.clear}>
      {/*
       * `overflow-clip` rather than `overflow-hidden`: both clip to the rounded
       * corners, but only `hidden` establishes a scroll container, which would
       * leave the sticky selection panel below pinned to a box that never
       * scrolls — that is, not sticky at all.
       */}
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div4}>
            <CardTitle className={styles.cardTitle1}>
              <Smile className={styles.smile1} />
              {t('顔文字ツール', 'Kaomoji toolkit')}
            </CardTitle>
            <SegmentedControl
              value={kaomoji.mode}
              onChange={kaomoji.setMode}
              label={t('顔文字ツールのモード', 'Kaomoji tool mode')}
              options={modeOptions}
            />
          </div>
        </CardHeader>

        {kaomoji.mode === 'list' ? (
          /*
           * One column on small screens ordered controls -> selection -> grid, so
           * the outputs are not stranded behind 250 tiles. From `lg` it becomes
           * two columns with the selection pinned beside the scrolling grid.
           */
          <div className={styles.div5}>
            <CardContent className={styles.cardContent1}>
              <div className={styles.div3}>
                <Label htmlFor={`${fieldId}-kaomoji-search`}>
                  {t('名前・キーワード・顔文字で検索', 'Search by name, keyword, or kaomoji')}
                </Label>
                <div className={styles.div6}>
                  <Search className={styles.search1} />
                  <Input
                    id={`${fieldId}-kaomoji-search`}
                    value={kaomoji.query}
                    onChange={(event) => kaomoji.setQuery(event.target.value)}
                    placeholder={t('例：泣く、ネコ、shrug', 'e.g. cry, cat, shrug')}
                    className={styles.input1}
                  />
                </div>
              </div>

              <div className={styles.div3}>
                <p className={styles.p1}>{t('カテゴリ', 'Category')}</p>
                <div className={styles.div7}>
                  {kaomojiCategories.map((category) => {
                    const count = kaomoji.counts.get(category) ?? 0;
                    const active = category === kaomoji.category;
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={active}
                        disabled={count === 0 && !active}
                        onClick={() => kaomoji.setCategory(category)}
                        className={`${styles.button4} ${active ? styles.button5 : styles.button6}`}
                      >
                        {categoryLabel(category, t)}
                        <span className={active ? styles.span5 : styles.span6}>{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className={styles.p2}>
                {t(
                  'タイルをクリックするとコピーします。矢印キーで移動できます。',
                  'Click a tile to copy it. Arrow keys move around the grid.',
                )}
              </p>
            </CardContent>

            {/* Arrow keys are routed here and delegated to the focusable tiles inside. */}
            <CardContent className={styles.cardContent2} onKeyDown={grid.onKeyDown}>
              {kaomoji.groups.map((group) => (
                <section key={group.category} className={styles.div3}>
                  {kaomoji.category === 'all' && (
                    <h2 className={styles.span1}>
                      {categoryLabel(group.category, t)}
                      <span className={styles.span7}>{group.entries.length}</span>
                    </h2>
                  )}
                  <div className={styles.div8}>
                    {group.entries.map((item, index) => (
                      <KaomojiTile
                        key={`${item.category}-${item.kaomoji}`}
                        item={item}
                        index={group.offset + index}
                        focused={group.offset + index === grid.focusedIndex}
                        registerRef={grid.register(group.offset + index)}
                        onFocus={grid.setFocusedIndex}
                        selected={item.kaomoji === kaomoji.selected.kaomoji}
                        copied={item.kaomoji === kaomoji.copiedValue}
                        onPick={(picked) => void kaomoji.pick(picked)}
                        locale={locale}
                        copiedLabel={copiedLabel}
                      />
                    ))}
                  </div>
                </section>
              ))}
              {kaomoji.results.length === 0 && (
                <p className={styles.p3}>
                  {t(
                    '一致する顔文字がありません。検索語やカテゴリを変えてください。',
                    'No matching kaomoji. Try another query or category.',
                  )}
                </p>
              )}
            </CardContent>

            <div className={styles.div9}>
              <div className={styles.div10}>
                <p className={styles.span1}>{t('選択中', 'Selected')}</p>
                <div className={styles.div11}>
                  <p className={styles.p4}>{kaomoji.selected.kaomoji}</p>
                  <div className={styles.div12}>
                    <p className={styles.p5}>{kaomoji.selected.name[locale]}</p>
                    <div className={styles.div13}>
                      <Badge variant="outline">{categoryLabel(kaomoji.selected.category, t)}</Badge>
                      <Badge variant="secondary">
                        {Array.from(kaomoji.selected.kaomoji).length} {t('文字', 'chars')}
                      </Badge>
                    </div>
                  </div>
                </div>
                <p className={styles.p6}>
                  {t(
                    '顔文字は通常の文字の並びです。表示が崩れる場合はエスケープした出力を使ってください。',
                    'Kaomoji are ordinary character sequences. Use an escaped output when the raw text does not survive transport.',
                  )}
                </p>
              </div>
              <div>
                <OutputRow label={t('テキスト', 'Text')} value={kaomoji.selected.kaomoji} />
                <OutputRow label="Unicode" value={getKaomojiCodePoints(kaomoji.selected.kaomoji)} />
                <OutputRow
                  label={t('HTMLエンティティ', 'HTML entities')}
                  value={getKaomojiHtml(kaomoji.selected.kaomoji)}
                />
                <OutputRow
                  label={t('JS・JSONエスケープ', 'JS / JSON escape')}
                  value={getKaomojiUnicodeEscape(kaomoji.selected.kaomoji)}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.div14}>
            <CardContent className={styles.cardContent3}>
              <div className={styles.div15}>
                <PartSelect
                  id={`${fieldId}-kaomoji-eyes`}
                  label={t('目', 'Eyes')}
                  parts={kaomojiEyes}
                  value={kaomoji.parts.eyes}
                  onChange={(value) => kaomoji.setPart('eyes', value)}
                  locale={locale}
                />
                <PartSelect
                  id={`${fieldId}-kaomoji-mouth`}
                  label={t('口', 'Mouth')}
                  parts={kaomojiMouths}
                  value={kaomoji.parts.mouth}
                  onChange={(value) => kaomoji.setPart('mouth', value)}
                  locale={locale}
                />
                <PartSelect
                  id={`${fieldId}-kaomoji-brackets`}
                  label={t('輪郭・括弧', 'Outline')}
                  parts={kaomojiBrackets}
                  value={kaomoji.parts.brackets}
                  onChange={(value) => kaomoji.setPart('brackets', value)}
                  locale={locale}
                />
                <PartSelect
                  id={`${fieldId}-kaomoji-arms`}
                  label={t('腕', 'Arms')}
                  parts={kaomojiArms}
                  value={kaomoji.parts.arms}
                  onChange={(value) => kaomoji.setPart('arms', value)}
                  locale={locale}
                />
                <PartSelect
                  id={`${fieldId}-kaomoji-decoration`}
                  label={t('飾り', 'Decoration')}
                  parts={kaomojiDecorations}
                  value={kaomoji.parts.decoration}
                  onChange={(value) => kaomoji.setPart('decoration', value)}
                  locale={locale}
                />
              </div>

              <Button variant="outline" onClick={kaomoji.randomize}>
                <Dices className={styles.dices1} />
                {t('ランダムに組み立てる', 'Randomise the parts')}
              </Button>

              <p className={styles.p7}>
                {t(
                  'パーツは内側から順に、目・口・目を括弧で囲み、その外側に腕と飾りを付けて組み立てます。',
                  'Parts nest outward: eyes and mouth sit inside the outline, then the arms and decoration wrap around it.',
                )}
              </p>
            </CardContent>

            <div className={styles.div16}>
              <div className={styles.div10}>
                <div className={styles.div17}>
                  <p className={styles.span1}>{t('組み立て結果', 'Built kaomoji')}</p>
                  <CopyButton value={kaomoji.built} />
                </div>
                <p className={styles.p8}>{kaomoji.built}</p>
                <Badge variant="secondary" className={styles.badge1}>
                  {Array.from(kaomoji.built).length} {t('文字', 'chars')}
                </Badge>
              </div>
              <div>
                <OutputRow label={t('テキスト', 'Text')} value={kaomoji.built} />
                <OutputRow label="Unicode" value={getKaomojiCodePoints(kaomoji.built)} />
                <OutputRow
                  label={t('HTMLエンティティ', 'HTML entities')}
                  value={getKaomojiHtml(kaomoji.built)}
                />
                <OutputRow
                  label={t('JS・JSONエスケープ', 'JS / JSON escape')}
                  value={getKaomojiUnicodeEscape(kaomoji.built)}
                />
              </div>
            </div>
          </div>
        )}
      </Card>
    </WorkspaceShell>
  );
};
