import assert from 'node:assert/strict';
import test from 'node:test';
import { sampleCertificate } from '../components/sample-certificate';
import { type Certificate, formatIp, parseCertificate } from './certificate';
import { DerError } from './der';
import { fingerprint } from './fingerprint';
import { parsePem } from './pem';

// Throwaway self-signed certificates made with `openssl req -x509`; no private keys.
// Expected values come from `openssl x509 -text` and `-fingerprint`.
const rsaPem = `-----BEGIN CERTIFICATE-----
MIIEnzCCA4egAwIBAgIUZVGcgXVqoVqjgtxxGZEaDEF/EIgwDQYJKoZIhvcNAQEL
BQAwgZoxCzAJBgNVBAYTAkpQMQ4wDAYDVQQIDAVUb2t5bzEQMA4GA1UEBwwHQ2hp
eW9kYTEUMBIGA1UECgwLRXhhbXBsZSBPcmcxFTATBgNVBAsMDOODhuOCueODiOmD
qDEZMBcGA1UEAwwQcnNhLmV4YW1wbGUudGVzdDEhMB8GCSqGSIb3DQEJARYSYWRt
aW5AZXhhbXBsZS50ZXN0MB4XDTI2MTIzMTA5MTc0NFoXDTI3MTIzMTA5MTc0NFow
gZoxCzAJBgNVBAYTAkpQMQ4wDAYDVQQIDAVUb2t5bzEQMA4GA1UEBwwHQ2hpeW9k
YTEUMBIGA1UECgwLRXhhbXBsZSBPcmcxFTATBgNVBAsMDOODhuOCueODiOmDqDEZ
MBcGA1UEAwwQcnNhLmV4YW1wbGUudGVzdDEhMB8GCSqGSIb3DQEJARYSYWRtaW5A
ZXhhbXBsZS50ZXN0MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAx10x
WOuJck7/QNtlrlG75gCTVUfE3B+KGsiYW6bmK3LYK/kZleQWQHuKIJ1OU32M69dV
06UFq9R4/T2EU8zmjVrJyT6MVmIoeTvucqj7+LS1OekjjHL0kUEVHEwX9EGPvXSU
whQ+qBkcVGxFde43ANYphS4oe4X8D39vLqvGqpxIWXCJdcJVvvTZG0f8ZosUuxsd
Y/PD30O4Aw64H6/0bwh8Bm9oM+ncX5JiNkC8aepGtxxjY2PKJzBGW9I1Rc1BbclA
r3gfjipLF+vpw6Uock57xgEaWXMp+ealP4RLpeJfF/SPRSrRTvVF4qZ15zIQWXGH
mxxVTHa+3SvFNKrm2QIDAQABo4HaMIHXMB0GA1UdDgQWBBT1ofR4u3mi/8bTkNq/
6LNwrln4hTBuBgNVHREEZzBlghByc2EuZXhhbXBsZS50ZXN0gg4qLmV4YW1wbGUu
dGVzdIcEwAACCocQIAENuAAAAAAAAAAAAAAAAYEQc2FuQGV4YW1wbGUudGVzdIYX
aHR0cHM6Ly9leGFtcGxlLnRlc3QvaWQwDAYDVR0TAQH/BAIwADAOBgNVHQ8BAf8E
BAMCBaAwKAYDVR0lBCEwHwYIKwYBBQUHAwEGCCsGAQUFBwMCBgkrBgEEAYaNHwEw
DQYJKoZIhvcNAQELBQADggEBAKN4+2184Ouum/aPZJ10oAXCuIXh0BnWRJDKMUY1
ZOYsxAuKASU7glWeykV2AGS57t1vvIetnuybDbgVLhq4i2apEsE686M4hmyGAw9n
nMktJP40MpovZboy16oEXc2PLcWcePZdE+CrBWxEFPKhqXV35ygF2cx24ZYksGii
JlCBkWl6zIBHT4iA3b4oK4nvBDYBqN1qTx+XLEoN1a+s0rhYx3cn92mLg/MGJ3B3
ygNpIDFO+PzOahuJO7tlV3SFFYrZtX47vc0lhBxFguSA1GJRDx+IGkVIKmXl4d2e
r0lmOIKQCMSjCchBQ5VWRuKWRgmbMvy8ER5x2UQ7UAavd/0=
-----END CERTIFICATE-----`;
const ecPem = `-----BEGIN CERTIFICATE-----
MIIBpzCCAU2gAwIBAgIUDOgZw5QDYeGgNb/F6a9139sdfXMwCgYIKoZIzj0EAwMw
LzETMBEGA1UECgwKRXhhbXBsZSBDQTEYMBYGA1UEAwwPRXhhbXBsZSBFQyBSb290
MCAXDTI2MTIzMTA5MTc0NFoYDzIxMjYxMjA3MDkxNzQ0WjAvMRMwEQYDVQQKDApF
eGFtcGxlIENBMRgwFgYDVQQDDA9FeGFtcGxlIEVDIFJvb3QwWTATBgcqhkjOPQIB
BggqhkjOPQMBBwNCAARNFD9TwH3d5HyrBdMgoTOzm8licNf0NGbv75aPguh6tIA+
Sx/WIKfOSNinav+sfe/KggAPPLahlzxsmVEdx3lDo0UwQzAdBgNVHQ4EFgQUDp+H
bFeuc7TUEilHSczDiDsVzW4wEgYDVR0TAQH/BAgwBgEB/wIBATAOBgNVHQ8BAf8E
BAMCAQYwCgYIKoZIzj0EAwMDSAAwRQIgPWPwD2W0M0EWntGujERAedN0VNfZVAiL
4sOBFV9Fg1ACIQD6cgi3/4sd4/hAVyzc9uaJdwouuWWbtZTntW9VJYraVA==
-----END CERTIFICATE-----`;

const der = (pem: string) => {
  const [block] = parsePem(pem).blocks;
  assert.ok(block && 'der' in block);
  return block.der;
};
const pairs = (names: Certificate['subject']) => names.map((n) => `${n.name}=${n.value}`);

test('decodes an RSA certificate like openssl', () => {
  const cert = parseCertificate(der(rsaPem));
  const name = [
    'C=JP',
    'ST=Tokyo',
    'L=Chiyoda',
    'O=Example Org',
    'OU=テスト部',
    'CN=rsa.example.test',
    'email=admin@example.test',
  ];
  assert.equal(cert.version, 3);
  assert.equal(cert.serialHex, '65:51:9C:81:75:6A:A1:5A:A3:82:DC:71:19:91:1A:0C:41:7F:10:88');
  assert.equal(cert.signatureAlgorithm, 'sha256WithRSAEncryption');
  assert.deepEqual(pairs(cert.subject), name);
  assert.deepEqual(pairs(cert.issuer), name);
  assert.equal(cert.notBefore.toISOString(), '2026-12-31T09:17:44.000Z');
  assert.equal(cert.notAfter.toISOString(), '2027-12-31T09:17:44.000Z');
  assert.deepEqual(cert.publicKey, { algorithm: 'RSA', bits: 2048 });
  assert.deepEqual(
    cert.subjectAltNames.map((san) => `${san.kind}:${san.value}`),
    [
      'dns:rsa.example.test',
      'dns:*.example.test',
      'ip:192.0.2.10',
      'ip:2001:db8::1',
      'email:san@example.test',
      'uri:https://example.test/id',
    ],
  );
  assert.deepEqual(cert.basicConstraints, { ca: false });
  assert.deepEqual(cert.keyUsage, ['digitalSignature', 'keyEncipherment']);
  assert.deepEqual(cert.extendedKeyUsage, ['serverAuth', 'clientAuth', '1.3.6.1.4.1.99999.1']);
});

test('decodes an EC CA certificate with a GeneralizedTime expiry', () => {
  const cert = parseCertificate(der(ecPem));
  assert.equal(cert.serialHex, '0C:E8:19:C3:94:03:61:E1:A0:35:BF:C5:E9:AF:75:DF:DB:1D:7D:73');
  assert.equal(cert.signatureAlgorithm, 'ecdsa-with-SHA384');
  assert.deepEqual(pairs(cert.subject), ['O=Example CA', 'CN=Example EC Root']);
  assert.equal(cert.notAfter.toISOString(), '2126-12-07T09:17:44.000Z');
  assert.deepEqual(cert.publicKey, { algorithm: 'EC', curve: 'P-256 (prime256v1)' });
  assert.deepEqual(cert.basicConstraints, { ca: true, pathLength: 1 });
  assert.deepEqual(cert.keyUsage, ['keyCertSign', 'cRLSign']);
  assert.deepEqual(cert.subjectAltNames, []);
});

test('computes fingerprints like openssl', async () => {
  assert.equal(
    await fingerprint(der(rsaPem), 'SHA-256'),
    'DE:52:9C:B5:35:B1:FE:83:0B:F4:69:49:C4:C8:03:DC:' +
      '1C:B0:F7:3C:DA:97:7F:87:D2:48:D5:6D:73:43:26:9A',
  );
  assert.equal(
    await fingerprint(der(ecPem), 'SHA-1'),
    'CE:91:42:BB:C1:8B:56:3D:CF:BE:C1:09:D4:59:56:FE:69:57:D2:B0',
  );
});

test('the sample certificate decodes', () => {
  assert.equal(parseCertificate(der(sampleCertificate)).notAfter.getUTCFullYear(), 2126);
});

test('reads a chain', () => {
  assert.equal(parsePem(`${rsaPem}\ntext between\n${ecPem}`).blocks.length, 2);
});

test('formats IPv6 addresses', () => {
  const bytes = new Uint8Array(16);
  assert.equal(formatIp(bytes), '::');
  bytes[15] = 1;
  assert.equal(formatIp(bytes), '::1');
});

test('every truncation and byte corruption fails cleanly', () => {
  const original = der(ecPem);
  for (let length = 0; length < original.length; length += 1) {
    assert.throws(() => parseCertificate(original.subarray(0, length)), DerError);
  }
  for (const source of [original, der(rsaPem)]) {
    for (let index = 0; index < source.length; index += 1) {
      for (const value of [0x00, 0x7f, 0x80, 0x84, 0xff]) {
        const copy = source.slice();
        copy[index] = value;
        try {
          parseCertificate(copy);
        } catch (reason) {
          assert.ok(reason instanceof DerError, `byte ${index}=${value}: ${String(reason)}`);
        }
      }
    }
  }
});
