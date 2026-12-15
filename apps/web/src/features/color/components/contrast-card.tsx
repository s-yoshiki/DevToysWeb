'use client';

import { useId } from 'react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toRgbString, wcagLevels } from '@/features/color/functions/color';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { useColor } from '../hooks/use-color';
import styles from './contrast-card.module.css';

/** WCAG pass/fail badges for the four text-size and level combinations. */
const ContrastLevels = ({ ratio }: { ratio: number }) => {
  const t = useTranslate();
  const levels = wcagLevels(ratio);
  const badges = [
    { label: t('AA 通常', 'AA normal'), pass: levels.aaNormal },
    { label: t('AA 大', 'AA large'), pass: levels.aaLarge },
    { label: t('AAA 通常', 'AAA normal'), pass: levels.aaaNormal },
    { label: t('AAA 大', 'AAA large'), pass: levels.aaaLarge },
  ];
  return (
    <div className={styles.div1}>
      {badges.map((level) => (
        <Badge
          key={level.label}
          variant={level.pass ? 'default' : 'outline'}
          className={cn(styles.badge1, level.pass ? styles.badge2 : styles.badge3)}
        >
          {level.pass ? '✓' : '✕'} {level.label}
        </Badge>
      ))}
    </div>
  );
};

export const ContrastCard = ({ color }: { color: ReturnType<typeof useColor> }) => {
  const fieldId = useId();
  const t = useTranslate();
  return (
    <Card className={styles.card1}>
      <CardHeader className={styles.cardHeader1}>
        <CardTitle className={styles.cardTitle1}>
          {t('コントラスト比 (WCAG)', 'Contrast ratio (WCAG)')}
        </CardTitle>
      </CardHeader>
      <CardContent className={styles.cardContent1}>
        <div className={styles.div2}>
          <Label htmlFor={`${fieldId}-color-background`}>{t('背景色', 'Background')}</Label>
          <Input
            id={`${fieldId}-color-background`}
            value={color.background}
            onChange={(event) => color.setBackground(event.target.value)}
            className={styles.input1}
          />
        </div>
        {color.color && color.backgroundColor && color.ratio !== null ? (
          <>
            <div
              className={styles.div3}
              style={{
                backgroundColor: toRgbString(color.backgroundColor),
                color: toRgbString(color.color),
              }}
            >
              {t('サンプル文字', 'Sample text')}
            </div>
            <p className={styles.p1}>{color.ratio.toFixed(2)}:1</p>
            <ContrastLevels ratio={color.ratio} />
          </>
        ) : (
          <p className={styles.p2}>
            {t('有効な2色を入力してください', 'Enter two valid colours to compare')}
          </p>
        )}
      </CardContent>
    </Card>
  );
};
