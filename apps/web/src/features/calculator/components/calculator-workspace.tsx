'use client';

import { Card, CardContent } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { basicKeys } from '../functions/keypads';
import { useCalculator } from '../hooks/use-calculator';
import { CalculatorDisplay, CalculatorHistory, CalculatorKeypad } from './calculator-panels';
import styles from './calculator-workspace.module.css';

export const CalculatorWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const calculator = useCalculator();

  return (
    <WorkspaceShell tool={tool} onClear={calculator.clearAll}>
      <div className={styles.div1}>
        <div className={styles.div2}>
          <CalculatorDisplay calculator={calculator} inputId="calculator-expression" />
          <Card className={styles.card1}>
            <CardContent className={styles.cardContent1}>
              <CalculatorKeypad calculator={calculator} keys={basicKeys} columns={4} />
              <p className={styles.p1}>
                {t(
                  'キーボードからも入力できます。Enterで確定します。',
                  'You can type directly as well; Enter commits the calculation.',
                )}
              </p>
            </CardContent>
          </Card>
        </div>
        <CalculatorHistory calculator={calculator} />
      </div>
    </WorkspaceShell>
  );
};
