import type { AngleMode } from '../expression';

/** `?mode=scientific` is what the retired scientific calculator URL redirects to. */
export type CalculatorMode = 'basic' | 'scientific';

export const isCalculatorMode = (value: string) => value === 'basic' || value === 'scientific';

export const isAngleMode = (value: AngleMode) => value === 'deg' || value === 'rad';
