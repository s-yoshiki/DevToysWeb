'use client';

import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { unitFamilies } from '../functions/units';
import { useUnitConvert } from '../hooks/use-unit-convert';
import styles from './unit-convert-workspace.module.css';

export const UnitConvertWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const { locale } = useLocale();
  const converter = useUnitConvert();
  const valueId = `${fieldId}-value`;
  const unitId = `${fieldId}-unit`;

  return (
    <WorkspaceShell tool={tool} onClear={converter.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <div className={styles.div2}>
              <Label>{t('種類', 'Category')}</Label>
              <div className={styles.div3}>
                {unitFamilies.map((family) => (
                  <Button
                    key={family.id}
                    size="sm"
                    variant={family.id === converter.familyId ? 'default' : 'outline'}
                    onClick={() => converter.selectFamily(family.id)}
                  >
                    {family.name[locale]}
                  </Button>
                ))}
              </div>
            </div>

            <div className={styles.div4}>
              <div className={styles.div2}>
                <Label htmlFor={valueId}>{t('数値', 'Value')}</Label>
                <Input
                  id={valueId}
                  value={converter.input}
                  inputMode="decimal"
                  spellCheck={false}
                  onChange={(event) => converter.setInput(event.target.value)}
                  aria-invalid={!converter.valid && converter.input.trim() !== ''}
                  className={styles.input1}
                />
              </div>
              <div className={styles.div2}>
                <Label htmlFor={unitId}>{t('単位', 'Unit')}</Label>
                <select
                  id={unitId}
                  value={converter.unit.id}
                  onChange={(event) => converter.setUnitId(event.target.value)}
                  className={styles.select1}
                >
                  {converter.family.units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name[locale]} ({unit.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {!converter.valid && converter.input.trim() !== '' && (
              <p className={styles.p1}>{t('数値を入力してください', 'Enter a number')}</p>
            )}
          </CardContent>
        </Card>

        <Card className={styles.card2}>
          <CardHeader className={styles.cardHeader1}>
            <CardTitle className={styles.cardTitle1}>
              {t('換算結果', 'Converted values')} — {converter.family.name[locale]}
            </CardTitle>
          </CardHeader>
          <CardContent className={styles.cardContent2}>
            <ul className={styles.ul1}>
              {converter.rows.map((row) => (
                <li key={row.unit.id} className={cn(styles.li1, row.current && styles.li2)}>
                  <div className={styles.div5}>
                    <span className={styles.span1}>{row.unit.name[locale]}</span>
                    <Badge variant="outline" className={styles.badge1}>
                      {row.unit.symbol}
                    </Badge>
                    {row.current && (
                      <Badge variant="secondary" className={styles.badge2}>
                        {t('入力', 'Input')}
                      </Badge>
                    )}
                  </div>
                  <div className={styles.div6}>
                    <span className={styles.span2}>{row.text}</span>
                    <CopyButton value={row.text === '—' ? '' : row.text} />
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
