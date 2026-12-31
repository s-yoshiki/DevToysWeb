import { useMemo } from 'react';
import { useHandoffInput } from '@/hooks/use-handoff-input';
import { analyzeText, convertCases } from '@/features/text-analyzer/functions/text-case';

export const useTextAnalyzer = () => {
  const [input, setInput] = useHandoffInput('text-analyzer', 'hello DevToys web toolkit');

  const stats = useMemo(() => analyzeText(input), [input]);
  const conversions = useMemo(() => convertCases(input), [input]);

  return { input, setInput, stats, conversions, clear: () => setInput('') };
};
