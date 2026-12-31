import assert from 'node:assert/strict';
import test from 'node:test';
import { maxCertificates, maxPemLength, parsePem } from './pem';

const block = (label: string, body: string) =>
  `-----BEGIN ${label}-----\n${body}\n-----END ${label}-----`;

test('extracts certificate blocks, including one-line CRLF pastes', () => {
  const { blocks } = parsePem(`-----BEGIN CERTIFICATE----- AQID -----END CERTIFICATE-----\r\n`);
  assert.deepEqual(blocks, [{ der: new Uint8Array([1, 2, 3]) }]);
});

test('flags private keys without decoding them', () => {
  for (const label of ['PRIVATE KEY', 'RSA PRIVATE KEY', 'ENCRYPTED PRIVATE KEY']) {
    const result = parsePem(block(label, 'AQID'));
    assert.equal(result.hasPrivateKey, true);
    assert.deepEqual(result.blocks, []);
  }
});

test('reports malformed input', () => {
  assert.deepEqual(parsePem(block('CERTIFICATE', '!!!')).blocks, [{ error: 'bad-base64' }]);
  assert.deepEqual(parsePem('-----BEGIN CERTIFICATE-----\nAQID').blocks, [
    { error: 'unterminated' },
  ]);
  assert.equal(parsePem('hello').error, 'no-certificate');
  assert.equal(parsePem('').error, undefined);
  assert.equal(parsePem('a'.repeat(maxPemLength + 1)).error, 'too-large');
  const many = block('CERTIFICATE', 'AQID').repeat(maxCertificates + 1);
  assert.equal(parsePem(many).error, 'too-many');
});
