import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import {
  buildHeader,
  jwtAlgorithms,
  parseJsonObject,
  setTimeClaim,
  signJwt,
} from './jwt-generator';

const payload = { sub: '1234567890', name: 'John Doe', iat: 1516239022 };

test('matches the jwt.io HS256 vector', async () => {
  assert.equal(
    await signJwt(payload, 'your-256-bit-secret', 'HS256'),
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
      'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.' +
      'SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
  );
});

test('signs every algorithm like node:crypto, with non-ASCII text', async () => {
  for (const algorithm of jwtAlgorithms) {
    const [header, body, signature] = (
      await signJwt({ name: '日本語' }, 'ひみつ', algorithm)
    ).split('.');
    const expected = createHmac(`sha${algorithm.slice(2)}`, 'ひみつ')
      .update(`${header}.${body}`)
      .digest('base64url');
    assert.equal(signature, expected);
    assert.deepEqual(JSON.parse(Buffer.from(body!, 'base64url').toString()), { name: '日本語' });
  }
});

test('extra header cannot override alg but may set typ and kid', () => {
  assert.deepEqual(buildHeader('HS512', { alg: 'none', typ: 'at+jwt', kid: '1' }), {
    alg: 'HS512',
    typ: 'at+jwt',
    kid: '1',
  });
});

test('accepts only JSON objects', () => {
  for (const text of ['', '[]', '1', 'null', '"a"', '{']) assert.equal(parseJsonObject(text), null);
  assert.deepEqual(parseJsonObject('{}'), {});
});

test('rejects an empty secret', async () => {
  await assert.rejects(signJwt(payload, '', 'HS256'));
});

test('sets time claims from the given clock', () => {
  assert.deepEqual(JSON.parse(setTimeClaim('{"a":1}', 'exp', 3600, 1_000_999)!), {
    a: 1,
    exp: 4600,
  });
  assert.equal(setTimeClaim('[]', 'iat', 0, 0), null);
});
