import { useMemo } from 'react';
import { useHandoffInput } from '@/hooks/use-handoff-input';
import { useShareableSetting } from '@/hooks/use-shareable-setting';
import {
  type EscapeTarget,
  escapeTargets,
  escapeString,
  unescapeString,
} from '@/libs/domain/text-tools';

export const useStringEscape = () => {
  const [target, setTarget] = useShareableSetting<EscapeTarget>('target', 'json', (value) =>
    escapeTargets.includes(value),
  );
  const [reverse, setReverse] = useShareableSetting<boolean>('reverse', false, () => true);
  const [input, setInput] = useHandoffInput(
    'string-escape',
    'He said "hello"\tand left.\nPath: C:\\tmp',
  );

  const result = useMemo(() => {
    if (!input) return { output: '', error: '' };
    try {
      return {
        output: reverse ? unescapeString(input, target) : escapeString(input, target),
        error: '',
      };
    } catch (reason) {
      return { output: '', error: reason instanceof Error ? reason.message : 'Invalid input' };
    }
  }, [input, reverse, target]);

  return {
    target,
    setTarget,
    reverse,
    setReverse,
    input,
    setInput,
    ...result,
    clear: () => setInput(''),
  };
};
