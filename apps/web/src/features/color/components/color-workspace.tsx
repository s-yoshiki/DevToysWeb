'use client';

import { useId } from 'react';

import { CopyButton } from '@/components/copy-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { toHex, toHslString, toOklchString, toRgbString } from '@/features/color/functions/color';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useColor } from '../hooks/use-color';
import { ContrastCard } from './contrast-card';
import styles from './color-workspace.module.css';

const ColorRow = ({ format, value }: { format: string; value: string }) => (
  <div className={styles.div1}>
    <span className={styles.span1}>{format}</span>
    <code className={styles.code1}>{value}</code>
    <CopyButton value={value} />
  </div>
);

export const ColorWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const color = useColor();

  return (
    <WorkspaceShell tool={tool} onClear={color.clear}>
      <div className={styles.div2}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <CardTitle className={styles.cardTitle1}>{t('カラー値', 'Colour value')}</CardTitle>
          </CardHeader>
          <CardContent className={styles.cardContent1}>
            <div className={styles.div3}>
              <div className={styles.div4}>
                <Label htmlFor={`${fieldId}-color-input`}>HEX / RGB / HSL</Label>
                <Input
                  id={`${fieldId}-color-input`}
                  value={color.input}
                  onChange={(event) => color.setInput(event.target.value)}
                  className={styles.input1}
                  placeholder="#3b82f6"
                />
              </div>
              <input
                type="color"
                aria-label={t('カラーピッカー', 'Colour picker')}
                value={color.color ? toHex({ ...color.color, a: 1 }) : '#000000'}
                onChange={(event) => color.setInput(event.target.value)}
                className={styles.input2}
              />
            </div>
            {color.error ? (
              <p className={styles.p1}>{color.error}</p>
            ) : (
              color.color && (
                <>
                  <div
                    className={styles.div5}
                    style={{ backgroundColor: toRgbString(color.color) }}
                    aria-hidden="true"
                  />
                  <ColorRow format="HEX" value={toHex(color.color)} />
                  <ColorRow format="RGB" value={toRgbString(color.color)} />
                  <ColorRow format="HSL" value={toHslString(color.color)} />
                  <ColorRow format="OKLCH" value={toOklchString(color.color)} />
                </>
              )
            )}
          </CardContent>
        </Card>
        <ContrastCard color={color} />
      </div>
    </WorkspaceShell>
  );
};
