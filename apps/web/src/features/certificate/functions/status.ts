export type ValidityStatus = {
  state: 'valid' | 'expired' | 'not-yet-valid';
  /** Whole days until expiry, since expiry, or until validity starts. */
  days: number;
};

const day = 86_400_000;

export const validityStatus = (notBefore: Date, notAfter: Date, now: number): ValidityStatus => {
  if (now < notBefore.getTime()) {
    return { state: 'not-yet-valid', days: Math.floor((notBefore.getTime() - now) / day) };
  }
  const remaining = notAfter.getTime() - now;
  return remaining < 0
    ? { state: 'expired', days: Math.floor(-remaining / day) }
    : { state: 'valid', days: Math.floor(remaining / day) };
};
