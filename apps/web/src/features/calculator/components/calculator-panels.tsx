'use client';

import { History } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { CalculatorKey } from '../functions/keypads';
import type { Calculator } from '../hooks/use-calculator';
import styles from './calculator-panels.module.css';

const toneClasses: Record<NonNullable<CalculatorKey['tone']>, string> = {
  digit: styles.digit1,
  operator: styles.operator1,
  control: styles.control1,
  equals: styles.equals1,
};

/** The expression line, its live result, and any parse failure. */
export const CalculatorDisplay = ({
  calculator,
  inputId,
}: {
  calculator: Calculator;
  inputId: string;
}) => {
  const t = useTranslate();
  return (
    <Card className={styles.card1}>
      <CardContent className={styles.cardContent1}>
        <Label htmlFor={inputId} className={styles.label1}>
          {t('式', 'Expression')}
        </Label>
        <Input
          id={inputId}
          value={calculator.expression}
          spellCheck={false}
          autoComplete="off"
          inputMode="text"
          placeholder="12 * (3 + 4)"
          onChange={(event) => calculator.setExpression(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            calculator.commit();
          }}
          className={styles.input1}
        />
        <div className={styles.div1}>
          {calculator.error ? (
            <p className={styles.p1}>{calculator.error}</p>
          ) : (
            <p className={styles.p2}>{calculator.result || '0'}</p>
          )}
          <CopyButton value={calculator.result} />
        </div>
      </CardContent>
    </Card>
  );
};

export const CalculatorKeypad = ({
  calculator,
  keys,
  columns,
  className,
}: {
  calculator: Calculator;
  keys: CalculatorKey[];
  columns: 4 | 5;
  className?: string;
}) => (
  <div className={cn(styles.div2, columns === 4 ? styles.div3 : styles.div4, className)}>
    {keys.map((key) => (
      <Button
        key={key.label}
        variant="outline"
        onClick={() => {
          if (key.action === 'clear') return calculator.clear();
          if (key.action === 'backspace') return calculator.backspace();
          if (key.action === 'equals') return calculator.commit();
          if (key.insert) calculator.insert(key.insert);
        }}
        className={cn(
          styles.button1,
          key.tone && toneClasses[key.tone],
          key.span === 2 && styles.button2,
        )}
      >
        {key.label}
      </Button>
    ))}
  </div>
);

/** Past evaluations, newest first; selecting one puts it back in the input. */
export const CalculatorHistory = ({ calculator }: { calculator: Calculator }) => {
  const t = useTranslate();
  return (
    <Card className={styles.card1}>
      <CardHeader className={styles.cardHeader1}>
        <CardTitle className={styles.cardTitle1}>
          <History className={styles.history1} />
          {t('計算履歴', 'History')}
        </CardTitle>
      </CardHeader>
      <CardContent className={styles.cardContent2}>
        {calculator.history.length ? (
          <ul className={styles.ul1}>
            {calculator.history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => calculator.setExpression(entry.expression)}
                  className={styles.button3}
                >
                  <span className={styles.span1}>{entry.expression}</span>
                  <span className={styles.span2}>= {entry.result}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.p3}>
            {t('計算するとここに残ります', 'Calculations you run appear here')}
          </p>
        )}
      </CardContent>
    </Card>
  );
};
