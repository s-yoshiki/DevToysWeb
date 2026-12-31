import assert from 'node:assert/strict';
import test from 'node:test';
import { diffJson, maxDepth } from './json-diff';

const diff = (a: string, b: string, ignoreOrder = false) =>
  diffJson(JSON.parse(a), JSON.parse(b), { ignoreOrder });

test('key order never matters', () => {
  assert.deepEqual(diff('{"a":1,"b":{"c":2,"d":3}}', '{"b":{"d":3,"c":2},"a":1}'), []);
});

test('reports added, removed and changed with paths', () => {
  assert.deepEqual(diff('{"a":{"b":[1,2]},"x":1}', '{"a":{"b":[1,3,4]},"y z":true}'), [
    { path: '$.a.b[1]', kind: 'changed', before: 2, after: 3 },
    { path: '$.a.b[2]', kind: 'added', after: 4 },
    { path: '$.x', kind: 'removed', before: 1 },
    { path: '$["y z"]', kind: 'added', after: true },
  ]);
});

test('distinguishes a missing key from null', () => {
  assert.deepEqual(diff('{"a":null}', '{}'), [{ path: '$.a', kind: 'removed', before: null }]);
  assert.deepEqual(diff('{}', '{"a":null}'), [{ path: '$.a', kind: 'added', after: null }]);
  assert.deepEqual(diff('{"a":null}', '{"a":null}'), []);
});

test('type changes are changes, including at the root', () => {
  for (const [a, b] of [
    ['1', '"1"'],
    ['[]', '{}'],
    ['{}', 'null'],
  ]) {
    assert.equal(diff(a!, b!)[0]?.kind, 'changed');
    assert.equal(diff(a!, b!)[0]?.path, '$');
  }
});

test('handles prototype-like keys as ordinary keys', () => {
  assert.deepEqual(diff('{"__proto__":1}', '{"__proto__":2}'), [
    { path: '$.__proto__', kind: 'changed', before: 1, after: 2 },
  ]);
  assert.equal(diff('{}', '{"constructor":1,"__proto__":{}}').length, 2);
  assert.deepEqual(diff('[{"__proto__":1}]', '[{}]', true).length, 2);
});

test('ignoreOrder compares arrays as multisets, recursively', () => {
  assert.deepEqual(diff('[1,[2,3],{"a":[4,5]}]', '[{"a":[5,4]},[3,2],1]', true), []);
  assert.deepEqual(diff('[1,1,2]', '[2,1,3]', true), [
    { path: '$[1]', kind: 'removed', before: 1 },
    { path: '$[2]', kind: 'added', after: 3 },
  ]);
  assert.equal(diff('[1e400]', '[null]', true).length, 2);
});

test('rejects excessive nesting instead of overflowing', () => {
  const deep = '['.repeat(maxDepth + 1) + ']'.repeat(maxDepth + 1);
  assert.throws(() => diff(deep, deep), RangeError);
});
