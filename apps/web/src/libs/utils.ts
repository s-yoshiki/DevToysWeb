import { type ClassValue, clsx } from 'clsx';

/** Joins class names; falsy values are skipped. Styles live in CSS Modules, so nothing needs merging. */
export const cn = (...inputs: ClassValue[]) => clsx(inputs);
