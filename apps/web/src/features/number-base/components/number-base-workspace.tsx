'use client';

import { useId } from 'react';

import { CopyButton } from '@/components/copy-button';
import { ToggleRow } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { maxBase, minBase } from '../functions/number-base';
import { useNumberBase } from '../hooks/use-number-base';
import styles from './number-base-workspace.module.css';

export const NumberBaseWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const numbers = useNumberBase();

  return (
    <WorkspaceShell tool={tool} onClear={numbers.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <CardTitle className={styles.cardTitle1}>
              {t('どの欄を編集しても連動します', 'Edit any field and the rest follow')}
            </CardTitle>
          </CardHeader>
          {numbers.error && (
            <ErrorBanner
              title={t('変換できませんでした', 'Conversion failed')}
              message={numbers.error}
            />
          )}
          <CardContent className={styles.cardContent1}>
            {numbers.rows.map((row) => (
              <div key={row.base} className={styles.div2}>
                <div className={styles.div3}>
                  <Label htmlFor={`base-${row.base}`} className={styles.label1}>
                    {row.label}
                    <span className={styles.span1}>base {row.base}</span>
                  </Label>
                  <CopyButton value={row.value} />
                </div>
                <Input
                  id={`base-${row.base}`}
                  value={row.value}
                  spellCheck={false}
                  autoComplete="off"
                  onChange={(event) => numbers.edit(row.base, event.target.value)}
                  className={styles.input1}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className={styles.div4}>
          <Card className={styles.card2}>
            <CardContent className={styles.cardContent1}>
              <div className={styles.div2}>
                <Label htmlFor={`${fieldId}-custom-base`}>{t('任意の基数', 'Custom base')}</Label>
                <Input
                  id={`${fieldId}-custom-base`}
                  type="number"
                  min={minBase}
                  max={maxBase}
                  value={numbers.customBase}
                  onChange={(event) => numbers.setCustomBase(Number(event.target.value))}
                />
              </div>
              <ToggleRow
                id={`${fieldId}-group-digits`}
                label={t('桁を区切って表示', 'Group digits')}
                checked={numbers.grouped}
                onChange={numbers.setGrouped}
              />
            </CardContent>
          </Card>

          <Card className={styles.card1}>
            <CardHeader className={styles.cardHeader1}>
              <CardTitle className={styles.cardTitle1}>
                {t('ビット表現', 'Bit representation')}
              </CardTitle>
            </CardHeader>
            <CardContent className={styles.cardContent2}>
              <div className={styles.div5}>
                <span className={styles.span2}>{t('ビット長', 'Bit length')}</span>
                <Badge variant="outline" className={styles.badge1}>
                  {numbers.bits}
                </Badge>
              </div>
              {numbers.complements.map((complement) => (
                <div key={complement.bits} className={styles.div6}>
                  <span className={styles.span3}>
                    {t(`${complement.bits}ビット`, `${complement.bits}-bit`)}
                  </span>
                  <span className={styles.span4}>
                    {complement.value ? (
                      `0x${complement.value}`
                    ) : (
                      <span className={styles.span5}>{t('範囲外', 'out of range')}</span>
                    )}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </WorkspaceShell>
  );
};
