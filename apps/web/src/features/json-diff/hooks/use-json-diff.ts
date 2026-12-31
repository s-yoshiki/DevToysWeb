import { useMemo, useState } from 'react';
import { useHandoffInput } from '@/hooks/use-handoff-input';
import { useShareableSetting } from '@/hooks/use-shareable-setting';
import { diffJson, type JsonDiffEntry } from '../functions/json-diff';

const sampleBefore = `{
  "name": "DevToys",
  "version": 1,
  "tags": ["json", "diff"],
  "author": { "name": "alice", "email": null }
}`;

const sampleAfter = `{
  "name": "DevToys",
  "version": "2",
  "tags": ["diff", "json"],
  "author": { "name": "alice" },
  "license": "MIT"
}`;

const parse = (text: string): { value?: unknown; error?: string } => {
  if (!text.trim()) return {};
  try {
    return { value: JSON.parse(text) as unknown };
  } catch (reason) {
    return { error: reason instanceof Error ? reason.message : 'Invalid JSON' };
  }
};

export const useJsonDiff = () => {
  const [before, setBefore] = useHandoffInput('json-diff', sampleBefore);
  const [after, setAfter] = useState(sampleAfter);
  const [ignoreOrder, setIgnoreOrder] = useShareableSetting<boolean>(
    'ignoreOrder',
    false,
    () => true,
  );

  const left = useMemo(() => parse(before), [before]);
  const right = useMemo(() => parse(after), [after]);

  const result = useMemo((): {
    entries?: JsonDiffEntry[];
    json: string;
    error?: string;
  } => {
    if (left.value === undefined || right.value === undefined) return { json: '' };
    try {
      const entries = diffJson(left.value, right.value, { ignoreOrder });
      return { entries, json: JSON.stringify(entries, null, 2) };
    } catch (reason) {
      return { json: '', error: reason instanceof Error ? reason.message : 'Comparison failed' };
    }
  }, [left, right, ignoreOrder]);

  return {
    before,
    setBefore,
    after,
    setAfter,
    ignoreOrder,
    setIgnoreOrder,
    beforeError: left.error,
    afterError: right.error,
    ...result,
    clear: () => {
      setBefore('');
      setAfter('');
    },
  };
};
