import assert from 'node:assert/strict';
import test from 'node:test';
import { validityStatus } from './status';

test('classifies the validity window', () => {
  const from = new Date('2026-01-01T00:00:00Z');
  const to = new Date('2026-01-11T00:00:00Z');
  const at = (iso: string) => validityStatus(from, to, Date.parse(iso));
  assert.deepEqual(at('2025-12-30T00:00:00Z'), { state: 'not-yet-valid', days: 2 });
  assert.deepEqual(at('2026-01-01T00:00:00Z'), { state: 'valid', days: 10 });
  assert.deepEqual(at('2026-01-11T00:00:00Z'), { state: 'valid', days: 0 });
  assert.deepEqual(at('2026-01-13T00:00:00Z'), { state: 'expired', days: 2 });
});
