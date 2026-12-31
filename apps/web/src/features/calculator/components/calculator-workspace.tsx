import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import type { AngleMode } from '@/features/calculator/expression';
import { constantNames, functionNames } from '@/features/calculator/expression';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { basicKeys, scientificKeys } from '../functions/keypads';
import type { CalculatorMode } from '../functions/settings';
import { useCalculator } from '../hooks/use-calculator';
import { CalculatorDisplay, CalculatorHistory, CalculatorKeypad } from './calculator-panels';
import styles from './calculator-workspace.module.css';

const memoryKeys = [
  { label: 'MC', mode: 'clear' as const },
  { label: 'MR', mode: 'recall' as const },
  { label: 'M+', mode: 'add' as const },
  { label: 'M−', mode: 'subtract' as const },
];

export const CalculatorWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const calculator = useCalculator();
  const scientific = calculator.mode === 'scientific';

  return (
    <WorkspaceShell tool={tool} onClear={calculator.clearAll}>
      <div className={styles.layout}>
        <div className={styles.column}>
          <div className={styles.toolbar}>
            <SegmentedControl<CalculatorMode>
              value={calculator.mode}
              options={[
                { value: 'basic', label: t('標準', 'Basic') },
                { value: 'scientific', label: t('関数', 'Scientific') },
              ]}
              onChange={calculator.setMode}
              label={t('電卓の種類', 'Calculator mode')}
            />
            {scientific && (
              <SegmentedControl<AngleMode>
                value={calculator.angleMode}
                options={[
                  { value: 'deg', label: 'DEG' },
                  { value: 'rad', label: 'RAD' },
                ]}
                onChange={calculator.setAngleMode}
                label={t('角度の単位', 'Angle unit')}
              />
            )}
          </div>
          <CalculatorDisplay calculator={calculator} inputId="calculator-expression" />
          <Card>
            <CardContent className={styles.pad}>
              {scientific && (
                <>
                  <div className={styles.memory}>
                    {calculator.memory !== null && (
                      <Badge variant="outline" className={styles.memoryValue}>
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
                  <CalculatorKeypad calculator={calculator} keys={scientificKeys} columns={5} />
                </>
              )}
              <CalculatorKeypad calculator={calculator} keys={basicKeys} columns={4} />
              <p className={styles.hint}>
                {t(
                  'キーボードからも入力できます。Enterで確定します。',
                  'You can type directly as well; Enter commits the calculation.',
                )}
              </p>
            </CardContent>
          </Card>
        </div>
        <div className={styles.column}>
          <CalculatorHistory calculator={calculator} />
          {scientific && (
            <Card>
              <CardContent className={styles.reference}>
                <p className={styles.referenceTitle}>
                  {t('使える関数と定数', 'Functions and constants')}
                </p>
                <p className={styles.referenceList}>{functionNames.join(' · ')}</p>
                <p className={styles.referenceList}>{constantNames.join(' · ')}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
};
