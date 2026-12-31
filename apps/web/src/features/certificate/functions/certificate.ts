import {
  children,
  type DerNode,
  DerError,
  expectTag,
  readBitString,
  readBoolean,
  readOid,
  readSingle,
  readString,
  readTime,
  tags,
} from './der';

export type NameAttribute = { name: string; value: string };
export type SanKind = 'dns' | 'ip' | 'email' | 'uri' | 'other';
export type SubjectAltName = { kind: SanKind; value: string };

export type Certificate = {
  version: number;
  serialHex: string;
  signatureAlgorithm: string;
  issuer: NameAttribute[];
  subject: NameAttribute[];
  notBefore: Date;
  notAfter: Date;
  publicKey: { algorithm: string; bits?: number; curve?: string };
  subjectAltNames: SubjectAltName[];
  basicConstraints?: { ca: boolean; pathLength?: number };
  keyUsage?: string[];
  extendedKeyUsage?: string[];
};

const attributeNames: Record<string, string> = {
  '2.5.4.3': 'CN',
  '2.5.4.4': 'SN',
  '2.5.4.5': 'serialNumber',
  '2.5.4.6': 'C',
  '2.5.4.7': 'L',
  '2.5.4.8': 'ST',
  '2.5.4.9': 'street',
  '2.5.4.10': 'O',
  '2.5.4.11': 'OU',
  '2.5.4.12': 'title',
  '2.5.4.42': 'GN',
  '0.9.2342.19200300.100.1.1': 'UID',
  '0.9.2342.19200300.100.1.25': 'DC',
  '1.2.840.113549.1.9.1': 'email',
};

const signatureAlgorithms: Record<string, string> = {
  '1.2.840.113549.1.1.4': 'md5WithRSAEncryption',
  '1.2.840.113549.1.1.5': 'sha1WithRSAEncryption',
  '1.2.840.113549.1.1.10': 'RSASSA-PSS',
  '1.2.840.113549.1.1.11': 'sha256WithRSAEncryption',
  '1.2.840.113549.1.1.12': 'sha384WithRSAEncryption',
  '1.2.840.113549.1.1.13': 'sha512WithRSAEncryption',
  '1.2.840.10045.4.1': 'ecdsa-with-SHA1',
  '1.2.840.10045.4.3.2': 'ecdsa-with-SHA256',
  '1.2.840.10045.4.3.3': 'ecdsa-with-SHA384',
  '1.2.840.10045.4.3.4': 'ecdsa-with-SHA512',
  '1.3.101.112': 'Ed25519',
  '1.3.101.113': 'Ed448',
};

const publicKeyAlgorithms: Record<string, string> = {
  '1.2.840.113549.1.1.1': 'RSA',
  '1.2.840.113549.1.1.10': 'RSASSA-PSS',
  '1.2.840.10045.2.1': 'EC',
  '1.3.101.110': 'X25519',
  '1.3.101.111': 'X448',
  '1.3.101.112': 'Ed25519',
  '1.3.101.113': 'Ed448',
};

const curves: Record<string, string> = {
  '1.2.840.10045.3.1.7': 'P-256 (prime256v1)',
  '1.3.132.0.34': 'P-384 (secp384r1)',
  '1.3.132.0.35': 'P-521 (secp521r1)',
  '1.3.132.0.10': 'secp256k1',
};

const keyUsages = [
  'digitalSignature',
  'nonRepudiation',
  'keyEncipherment',
  'dataEncipherment',
  'keyAgreement',
  'keyCertSign',
  'cRLSign',
  'encipherOnly',
  'decipherOnly',
];

const extendedKeyUsages: Record<string, string> = {
  '1.3.6.1.5.5.7.3.1': 'serverAuth',
  '1.3.6.1.5.5.7.3.2': 'clientAuth',
  '1.3.6.1.5.5.7.3.3': 'codeSigning',
  '1.3.6.1.5.5.7.3.4': 'emailProtection',
  '1.3.6.1.5.5.7.3.8': 'timeStamping',
  '1.3.6.1.5.5.7.3.9': 'OCSPSigning',
  '2.5.29.37.0': 'anyExtendedKeyUsage',
};

/** Unknown identifiers are shown as their dotted form. */
const lookup = (table: Record<string, string>, oid: string) => table[oid] ?? oid;

const hex = (bytes: Uint8Array) =>
  [...bytes].map((byte) => byte.toString(16).padStart(2, '0').toUpperCase()).join(':');

const readName = (node: DerNode | undefined): NameAttribute[] =>
  children(node, tags.sequence, 'a name').flatMap((rdn) =>
    children(rdn, tags.set, 'a name component').map((attribute) => {
      const [type, value] = children(attribute, tags.sequence, 'a name attribute');
      if (!value) throw new DerError('Name attribute has no value');
      return { name: lookup(attributeNames, readOid(type)), value: readString(value) };
    }),
  );

const readAlgorithm = (node: DerNode | undefined) => {
  const [oid, parameters] = children(node, tags.sequence, 'an algorithm identifier');
  return { oid: readOid(oid), parameters };
};

const readPublicKey = (node: DerNode | undefined): Certificate['publicKey'] => {
  const [algorithmNode, keyNode] = children(node, tags.sequence, 'the public key');
  const { oid, parameters } = readAlgorithm(algorithmNode);
  const algorithm = lookup(publicKeyAlgorithms, oid);
  const { bytes } = readBitString(keyNode);
  if (algorithm === 'EC') {
    const curve =
      parameters?.tag === tags.oid ? lookup(curves, readOid(parameters)) : 'explicit parameters';
    return { algorithm, curve };
  }
  if (algorithm === 'RSA' || algorithm === 'RSASSA-PSS') {
    const [modulus] = children(readSingle(bytes, 'RSA key'), tags.sequence, 'an RSA key');
    const content = expectTag(modulus, tags.integer, 'the RSA modulus').content;
    const first = content.findIndex((byte) => byte !== 0);
    const bits =
      first < 0 ? 0 : (content.length - first - 1) * 8 + content[first]!.toString(2).length;
    return { algorithm, bits };
  }
  return { algorithm };
};

/** RFC 5952 form: longest run of two or more zero groups becomes `::`. */
export const formatIp = (bytes: Uint8Array) => {
  if (bytes.length === 4) return bytes.join('.');
  if (bytes.length !== 16) throw new DerError('Invalid IP address length');
  const groups = Array.from({ length: 8 }, (_, i) => (bytes[i * 2]! << 8) | bytes[i * 2 + 1]!);
  let best = { start: -1, length: 1 };
  for (let start = 0; start < 8; start += 1) {
    let end = start;
    while (end < 8 && groups[end] === 0) end += 1;
    if (end - start > best.length) best = { start, length: end - start };
  }
  const text = (from: number, to?: number) =>
    groups
      .slice(from, to)
      .map((group) => group.toString(16))
      .join(':');
  return best.start < 0 ? text(0) : `${text(0, best.start)}::${text(best.start + best.length)}`;
};

const readSubjectAltName = ({ tag, content }: DerNode): SubjectAltName => {
  const ascii = () => readString({ tag: 0x16, content });
  if (tag === 0x81) return { kind: 'email', value: ascii() };
  if (tag === 0x82) return { kind: 'dns', value: ascii() };
  if (tag === 0x86) return { kind: 'uri', value: ascii() };
  if (tag === 0x87) return { kind: 'ip', value: formatIp(content) };
  return { kind: 'other', value: `[${tag & 0x1f}] ${hex(content)}` };
};

const readExtensions = (node: DerNode, certificate: Certificate) => {
  const seen = new Set<string>();
  const list = children(readSingle(node.content, 'extension list'), tags.sequence, 'extensions');
  for (const extension of list) {
    const parts = children(extension, tags.sequence, 'an extension');
    const oid = readOid(parts[0]);
    if (seen.has(oid)) throw new DerError(`Duplicate extension ${oid}`);
    seen.add(oid);
    const data = expectTag(parts.at(-1), tags.octetString, 'an extension value').content;
    const value = () => readSingle(data, 'extension value');
    if (oid === '2.5.29.17') {
      certificate.subjectAltNames = children(value(), tags.sequence, 'alternative names').map(
        readSubjectAltName,
      );
    } else if (oid === '2.5.29.19') {
      const fields = children(value(), tags.sequence, 'basic constraints');
      const ca = fields[0]?.tag === tags.boolean ? readBoolean(fields.shift()!) : false;
      const length = fields[0];
      certificate.basicConstraints = { ca };
      if (length) {
        const bytes = expectTag(length, tags.integer, 'a path length').content;
        certificate.basicConstraints.pathLength = bytes.reduce((sum, byte) => sum * 256 + byte, 0);
      }
    } else if (oid === '2.5.29.15') {
      const { bytes } = readBitString(value());
      certificate.keyUsage = keyUsages.filter(
        (_, bit) => ((bytes[bit >> 3] ?? 0) & (0x80 >> (bit & 7))) !== 0,
      );
    } else if (oid === '2.5.29.37') {
      certificate.extendedKeyUsage = children(value(), tags.sequence, 'key purposes').map(
        (purpose) => lookup(extendedKeyUsages, readOid(purpose)),
      );
    }
  }
};

/** Decodes one DER encoded X.509 certificate. The signature is not verified. */
export const parseCertificate = (der: Uint8Array): Certificate => {
  const outer = children(readSingle(der, 'certificate'), tags.sequence, 'a certificate');
  if (outer.length !== 3) throw new DerError('Not an X.509 certificate');
  const [tbs, signatureNode, signatureValue] = outer;
  readBitString(signatureValue);

  const fields = children(tbs, tags.sequence, 'the certificate body');
  let version = 1;
  if (fields[0]?.tag === 0xa0) {
    const value = expectTag(
      readSingle(fields.shift()!.content, 'version'),
      tags.integer,
      'the version',
    ).content;
    if (value.length !== 1 || value[0]! > 2) throw new DerError('Unsupported certificate version');
    version = value[0]! + 1;
  }
  const [serial, , issuer, validity, subject, publicKey, ...optional] = fields;
  let serialBytes = expectTag(serial, tags.integer, 'the serial number').content;
  if (serialBytes.length === 0) throw new DerError('Empty serial number');
  if (serialBytes.length > 1 && serialBytes[0] === 0) serialBytes = serialBytes.subarray(1);
  const [notBefore, notAfter] = children(validity, tags.sequence, 'the validity period');

  const certificate: Certificate = {
    version,
    serialHex: hex(serialBytes),
    signatureAlgorithm: lookup(signatureAlgorithms, readAlgorithm(signatureNode).oid),
    issuer: readName(issuer),
    subject: readName(subject),
    notBefore: readTime(notBefore),
    notAfter: readTime(notAfter),
    publicKey: readPublicKey(publicKey),
    subjectAltNames: [],
  };
  const extensions = optional.find((node) => node.tag === 0xa3);
  if (extensions) readExtensions(extensions, certificate);
  return certificate;
};
