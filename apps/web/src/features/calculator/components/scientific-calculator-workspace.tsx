'use client';

import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import type { AngleMode } from '@/features/calculator/expression';
import { constantNames, functionNames } from '@/features/calculator/expression';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { basicKeys, scientificKeys } from '../functions/keypads';
import { useCalculator } from '../hooks/use-calculator';
import { CalculatorDisplay, CalculatorHistory, CalculatorKeypad } from './calculator-panels';
import styles from './scientific-calculator-workspace.module.css';

const memoryKeys = [
  { label: 'MC', mode: 'clear' as const },
  { label: 'MR', mode: 'recall' as const },
  { label: 'M+', mode: 'add' as const },
  { label: 'M−', mode: 'subtract' as const },
];

export const ScientificCalculatorWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const calculator = useCalculator();

  return (
    <WorkspaceShell tool={tool} onClear={calculator.clearAll}>
      <div className={styles.div1}>
        <div className={styles.div2}>
          <CalculatorDisplay calculator={calculator} inputId="scientific-expression" />
          <Card className={styles.card1}>
            <CardContent className={styles.cardContent1}>
              <div className={styles.div3}>
                <div className={styles.div4}>
                  <Label>{t('角度の単位', 'Angle unit')}</Label>
                  <SegmentedControl<AngleMode>
                    value={calculator.angleMode}
                    options={[
                      { value: 'deg', label: 'DEG' },
                      { value: 'rad', label: 'RAD' },
                    ]}
                    onChange={calculator.setAngleMode}
                    label={t('角度の単位', 'Angle unit')}
                  />
                </div>
                <div className={styles.div5}>
                  {calculator.memory !== null && (
                    <Badge variant="outline" className={styles.badge1}>
                      M = {calculator.memory}
                    </Badge>
                  )}
                  {memoryKeys.map((key) => (
                    <Button
                      key={key.label}
                      variant="ghost"
                      size="sm"
                      onClick={() => calculator.applyMemory(key.mode)}
                    >
                      {key.label}
                    </Button>
                  ))}
                </div>
              </div>
              <CalculatorKeypad calculator={calculator} keys={scientificKeys} columns={5} />
              <CalculatorKeypad calculator={calculator} keys={basicKeys} columns={4} />
            </CardContent>
          </Card>
        </div>
        <div className={styles.div2}>
          <CalculatorHistory calculator={calculator} />
          <Card className={styles.card1}>
            <CardContent className={styles.cardContent2}>
              <p className={styles.p1}>{t('使える関数と定数', 'Functions and constants')}</p>
              <p className={styles.p2}>{functionNames.join(' · ')}</p>
              <p className={styles.p2}>{constantNames.join(' · ')}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </WorkspaceShell>
  );
};
