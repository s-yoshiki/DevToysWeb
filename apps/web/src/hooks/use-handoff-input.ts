import { useEffect, useState } from 'react';
import { clearHandoff, peekHandoff } from '@/libs/domain/handoff';

/**
 * `useState` for a tool's main input that starts from text handed over by
 * another tool, or from `fallback`. The value travels in memory only.
 */
export const useHandoffInput = (slug: string, fallback: string) => {
  // Peek here and clear in the effect: StrictMode may run the initializer twice.
  const [input, setInput] = useState(() => peekHandoff(slug) ?? fallback);
  useEffect(() => clearHandoff(slug), [slug]);
  return [input, setInput] as const;
};
