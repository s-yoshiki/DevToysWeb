import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseSetting } from './setting-query';

describe('parseSetting', () => {
  it('restores a value of the same type as the default', () => {
    assert.equal(
      parseSetting('rad', 'deg', (value) => ['deg', 'rad'].includes(value)),
      'rad',
    );
    assert.equal(
      parseSetting('12', 5, (value) => value <= 50),
      12,
    );
    assert.equal(
      parseSetting('true', false, () => true),
      true,
    );
  });

  it('falls back for missing, malformed or rejected values', () => {
    const upTo50 = (value: number) => value >= 1 && value <= 50;
    for (const raw of [null, '', 'abc', 'Infinity', '9999']) {
      assert.equal(parseSetting(raw, 5, upTo50), 5);
    }
    assert.equal(
      parseSetting('1', false, () => true),
      false,
    );
  });
});
