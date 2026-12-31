export type SettingValue = string | number | boolean;

/** Reads one shared setting, falling back to `initial` when absent or invalid. */
export const parseSetting = <Value extends SettingValue>(
  raw: string | null,
  initial: Value,
  isValid: (value: Value) => boolean,
): Value => {
  if (raw === null) return initial;
  let parsed: SettingValue = raw;
  if (typeof initial === 'number') parsed = raw.trim() === '' ? Number.NaN : Number(raw);
  if (typeof initial === 'boolean') {
    if (raw !== 'true' && raw !== 'false') return initial;
    parsed = raw === 'true';
  }
  if (typeof parsed === 'number' && !Number.isFinite(parsed)) return initial;
  return isValid(parsed as Value) ? (parsed as Value) : initial;
};
