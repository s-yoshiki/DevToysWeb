'use client';

import { ExternalLink } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl } from '@/components/segmented-control';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { BadgeStyle } from '@/workspaces/badge/badge';
import type { WorkspaceProps } from '@/workspaces/types';
import { useBadge } from './use-badge';
import s from './badge-workspace.module.css';

const styles: BadgeStyle[] = ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social'];

const Field = ({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) => (
  <div className={s.div1}>
    <Label htmlFor={id}>{label}</Label>
    <Input
      id={id}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
);

const Output = ({ label, value }: { label: string; value: string }) => (
  <div className={s.div2}>
    <div className={s.div3}>
      <span className={s.span1}>{label}</span>
      <CopyButton value={value} />
    </div>
    <Textarea readOnly value={value} aria-label={label} className={s.textarea1} />
  </div>
);

export const BadgeWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { dictionary } = useLocale();
  const t = useTranslate();
  const badge = useBadge();
  const { options } = badge;

  const categories = [
    ['language', t('プログラミング言語', 'Programming languages')],
    ['framework', t('フレームワーク', 'Frameworks')],
    ['database', t('データベース', 'Databases')],
    ['cloud', t('クラウド', 'Cloud')],
    ['tool', t('開発ツール', 'Developer tools')],
  ] as const;

  return (
    <WorkspaceShell tool={tool} onClear={badge.clear}>
      <div className={s.div4}>
        <Card className={s.card1}>
          <CardHeader className={s.cardHeader1}>
            <CardTitle className={s.cardTitle1}>{t('バッジ設定', 'Badge settings')}</CardTitle>
          </CardHeader>
          <CardContent className={s.cardContent1}>
            <div className={s.div1}>
              <Label>{t('サービス', 'Service')}</Label>
              <SegmentedControl
                value={options.provider}
                onChange={badge.setProvider}
                label={t('バッジサービス', 'Badge service')}
                options={[
                  { value: 'shields', label: 'Shields.io' },
                  { value: 'badgen', label: 'Badgen.net' },
                ]}
              />
            </div>

            <div className={s.div1}>
              <Label>{t('md-badges 技術プリセット', 'md-badges tech preset')}</Label>
              <Select
                onValueChange={(value) => {
                  const preset = badge.presets.find((item) => item.name === value);
                  if (preset) badge.applyPreset(preset);
                }}
              >
                <SelectTrigger className={s.selectTrigger1}>
                  <SelectValue placeholder={t('技術を選択…', 'Choose a technology…')} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(([category, label]) => (
                    <SelectGroup key={category}>
                      <SelectLabel>{label}</SelectLabel>
                      {badge.presets
                        .filter((preset) => preset.category === category)
                        .map((preset) => (
                          <SelectItem key={preset.name} value={preset.name}>
                            {preset.name}
                          </SelectItem>
                        ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
              <p className={s.p1}>
                {t(
                  'プリセット適用後も、すべての値を自由に編集できます。',
                  'Every value remains editable after applying a preset.',
                )}
              </p>
            </div>

            <div className={s.div5}>
              <Field
                id={`${fieldId}-badge-label`}
                label={t('ラベル（左）', 'Label (left)')}
                value={options.label}
                onChange={(value) => badge.set('label', value)}
              />
              <Field
                id={`${fieldId}-badge-message`}
                label={t('メッセージ（右）', 'Message (right)')}
                value={options.message}
                onChange={(value) => badge.set('message', value)}
              />
              <Field
                id={`${fieldId}-badge-color`}
                label={t('メッセージ色', 'Message color')}
                value={options.color}
                placeholder="22c55e / brightgreen"
                onChange={(value) => badge.set('color', value)}
              />
              <Field
                id={`${fieldId}-badge-label-color`}
                label={t('ラベル色', 'Label color')}
                value={options.labelColor}
                placeholder="555555"
                onChange={(value) => badge.set('labelColor', value)}
              />
              <Field
                id={`${fieldId}-badge-logo`}
                label={t('ロゴ名', 'Logo slug')}
                value={options.logo}
                placeholder="github"
                onChange={(value) => badge.set('logo', value)}
              />
              <Field
                id={`${fieldId}-badge-logo-color`}
                label={t('ロゴ色', 'Logo color')}
                value={options.logoColor}
                placeholder="white"
                onChange={(value) => badge.set('logoColor', value)}
              />
            </div>

            {options.provider === 'shields' && (
              <div className={s.div1}>
                <Label>{t('スタイル', 'Style')}</Label>
                <SegmentedControl
                  value={options.style}
                  onChange={badge.setStyle}
                  label={t('バッジスタイル', 'Badge style')}
                  options={styles.map((style) => ({ value: style, label: style }))}
                />
              </div>
            )}

            <Field
              id={`${fieldId}-badge-link`}
              label={t('リンク先（任意）', 'Destination URL (optional)')}
              value={options.link}
              placeholder="https://example.com"
              onChange={(value) => badge.set('link', value)}
            />
          </CardContent>
        </Card>

        <div className={s.div6}>
          <Card className={s.card1}>
            <CardHeader className={s.cardHeader1}>
              <CardTitle className={s.cardTitle1}>{t('プレビュー', 'Preview')}</CardTitle>
            </CardHeader>
            <CardContent className={s.cardContent2}>
              {/* The generated URL is user-controlled and intentionally loaded as an image only. */}
              {/* dynamic third-party SVG dimensions are unknown. */}
              <img src={badge.output.url} alt={options.label || options.message || 'badge'} />
            </CardContent>
          </Card>

          <Card className={s.card1}>
            <CardHeader className={s.cardHeader1}>
              <div className={s.div7}>
                <CardTitle className={s.cardTitle1}>{dictionary.output}</CardTitle>
                <a href={badge.output.url} target="_blank" rel="noreferrer" className={s.a1}>
                  {t('画像を開く', 'Open image')}
                  <ExternalLink className={s.externalLink1} />
                </a>
              </div>
            </CardHeader>
            <CardContent className={s.cardContent3}>
              <Output label="Markdown" value={badge.output.markdown} />
              <Output label="HTML" value={badge.output.html} />
              <Output label="URL" value={badge.output.url} />
            </CardContent>
          </Card>
        </div>
      </div>
    </WorkspaceShell>
  );
};
