import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { useHandoffInput } from '@/hooks/use-handoff-input';
import { useShareableSetting } from '@/hooks/use-shareable-setting';
import { generate, transform } from '@/features/converter/transformers';
import type { ToolDefinition } from '@/libs/domain/catalog';
import { formatNames, reversibleSlugs, sampleInputs } from '../functions/constants';

export type ConverterOptions = { count: number; length: number };

const inRange = (value: number, min: number, max: number) =>
  Number.isInteger(value) && value >= min && value <= max;

/** `hash` is catalogued as a generator but behaves like a one-way conversion. */
const isGeneratorTool = (tool: ToolDefinition) => tool.mode === 'generate' && tool.slug !== 'hash';

/**
 * Drives the generic input → output workspace: transformation, generator
 * settings, and which format sits on each side of the arrow.
 */
export const useConverter = (tool: ToolDefinition) => {
  const { dictionary } = useLocale();
  const isGenerator = isGeneratorTool(tool);

  const [input, setInput] = useHandoffInput(tool.slug, sampleInputs[tool.slug] ?? '');
  const supportsReverse = !isGenerator && reversibleSlugs.includes(tool.slug);
  const [reverse, setReverse] = useShareableSetting<boolean>(
    'reverse',
    false,
    () => supportsReverse,
  );
  const [error, setError] = useState('');
  const [count, setCount] = useShareableSetting<number>('count', 5, (value) =>
    inRange(value, 1, 50),
  );
  const [length, setLength] = useShareableSetting<number>('length', 20, (value) =>
    inRange(value, 8, 128),
  );
  const options: ConverterOptions = { count, length };
  const [output, setOutput] = useState(() =>
    isGenerator ? generate(tool.slug, count, length) : '',
  );

  const run = useCallback(() => {
    try {
      setError('');
      setOutput(
        isGenerator ? generate(tool.slug, count, length) : transform(tool.slug, input, reverse),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Invalid input');
      setOutput('');
    }
  }, [count, input, isGenerator, length, reverse, tool.slug]);

  useEffect(() => {
    if (tool.mode !== 'generate' && input) run();
  }, [run, tool.mode, input]);

  const formats = useMemo<[string, string]>(
    () => formatNames[tool.slug] ?? [dictionary.input, dictionary.output],
    [dictionary.input, dictionary.output, tool.slug],
  );

  /** Moving the result back into the input makes the round trip verifiable. */
  const changeDirection = (nextReverse: boolean) => {
    if (nextReverse === reverse) return;
    if (output) setInput(output);
    setReverse(nextReverse);
  };

  const clear = () => {
    setInput('');
    setOutput('');
    setError('');
  };

  const updateOptions = (patch: Partial<ConverterOptions>) => {
    if (patch.count !== undefined) setCount(patch.count);
    if (patch.length !== undefined) setLength(patch.length);
  };

  return {
    input,
    setInput,
    output,
    error,
    reverse,
    options,
    updateOptions,
    run,
    clear,
    isGenerator,
    supportsReverse,
    formats,
    inputFormat: reverse ? formats[1] : formats[0],
    outputFormat: reverse ? formats[0] : formats[1],
    changeDirection,
  };
};

export type Converter = ReturnType<typeof useConverter>;
