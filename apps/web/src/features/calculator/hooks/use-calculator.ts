import { useMemo, useState } from 'react';
import { type AngleMode, evaluateExpression, formatResult } from '@/features/calculator/expression';
import { useShareableSetting } from '@/hooks/use-shareable-setting';
import { type CalculatorMode, isAngleMode, isCalculatorMode } from '../functions/settings';

export type HistoryEntry = { id: string; expression: string; result: string };

const historyLimit = 20;

/**
 * Shared by the basic and scientific modes: one expression string that both
 * the keypad and the keyboard edit, evaluated on every change so the
 * result is a preview until `commit` moves it into the history.
 */
export const useCalculator = (initialExpression = '') => {
  const [expression, setExpression] = useState(initialExpression);
  const [mode, setMode] = useShareableSetting<CalculatorMode>('mode', 'basic', isCalculatorMode);
  const [angleMode, setAngleMode] = useShareableSetting<AngleMode>('angle', 'deg', isAngleMode);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [memory, setMemory] = useState<number | null>(null);

  const evaluation = useMemo(() => {
    if (!expression.trim()) return { result: '', error: '' };
    try {
      return { result: formatResult(evaluateExpression(expression, angleMode)), error: '' };
    } catch (reason) {
      return { result: '', error: reason instanceof Error ? reason.message : 'Invalid expression' };
    }
  }, [angleMode, expression]);

  const insert = (text: string) => setExpression((previous) => previous + text);
  const backspace = () => setExpression((previous) => previous.slice(0, -1));

  /** Keeps the result as the next input so calculations can be chained. */
  const commit = () => {
    if (!evaluation.result) return;
    setHistory((previous) =>
      [{ id: crypto.randomUUID(), expression, result: evaluation.result }, ...previous].slice(
        0,
        historyLimit,
      ),
    );
    setExpression(evaluation.result);
  };

  const clear = () => setExpression('');

  const clearAll = () => {
    setExpression('');
    setHistory([]);
    setMemory(null);
  };

  /** `M+` and `M−` fold the current result into the stored value. */
  const applyMemory = (operation: 'add' | 'subtract' | 'recall' | 'clear') => {
    if (operation === 'clear') return setMemory(null);
    if (operation === 'recall') return memory === null ? undefined : insert(formatResult(memory));
    if (!evaluation.result) return;
    const value = Number(evaluation.result);
    setMemory((previous) => (previous ?? 0) + (operation === 'add' ? value : -value));
  };

  return {
    expression,
    setExpression,
    mode,
    setMode,
    angleMode,
    setAngleMode,
    result: evaluation.result,
    error: evaluation.error,
    history,
    memory,
    insert,
    backspace,
    commit,
    clear,
    clearAll,
    applyMemory,
  };
};

export type Calculator = ReturnType<typeof useCalculator>;
