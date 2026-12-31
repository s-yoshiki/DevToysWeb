/*
 * A small strict DER reader, just enough for X.509. Every length is checked
 * against its parent, so malformed input throws `DerError` instead of reading
 * out of bounds or looping.
 */
export class DerError extends Error {}

export type DerNode = {
  tag: number;
  content: Uint8Array;
};

/** Reads the element at `offset`; `next` is where the following one starts. */
const readNode = (bytes: Uint8Array, offset: number) => {
  const tag = bytes[offset];
  const first = bytes[offset + 1];
  if (tag === undefined || first === undefined) throw new DerError('Unexpected end of data');
  if ((tag & 0x1f) === 0x1f) throw new DerError('Unsupported multi-byte tag');
  let length = first;
  let start = offset + 2;
  if (first & 0x80) {
    const count = first & 0x7f;
    if (count === 0) throw new DerError('Indefinite length is not DER');
    if (count > 4) throw new DerError('Length is too large');
    if (start + count > bytes.length) throw new DerError('Unexpected end of data');
    length = 0;
    for (const byte of bytes.subarray(start, start + count)) length = length * 256 + byte;
    if (length < 128 || bytes[start] === 0) throw new DerError('Length is not minimally encoded');
    start += count;
  }
  if (length > bytes.length - start) throw new DerError('Length exceeds the available data');
  return { node: { tag, content: bytes.subarray(start, start + length) }, next: start + length };
};

/** All elements that exactly fill `bytes`. */
export const readNodes = (bytes: Uint8Array): DerNode[] => {
  const nodes: DerNode[] = [];
  // Each element takes at least two bytes, so this always terminates.
  for (let offset = 0; offset < bytes.length;) {
    const { node, next } = readNode(bytes, offset);
    nodes.push(node);
    offset = next;
  }
  return nodes;
};

export const tags = {
  boolean: 0x01,
  integer: 0x02,
  bitString: 0x03,
  octetString: 0x04,
  oid: 0x06,
  utcTime: 0x17,
  generalizedTime: 0x18,
  sequence: 0x30,
  set: 0x31,
} as const;

export const expectTag = (node: DerNode | undefined, tag: number, what: string): DerNode => {
  if (!node || node.tag !== tag) throw new DerError(`Expected ${what}`);
  return node;
};

export const children = (node: DerNode | undefined, tag: number, what: string) =>
  readNodes(expectTag(node, tag, what).content);

/** A single element that fills `bytes` completely. */
export const readSingle = (bytes: Uint8Array, what: string) => {
  const nodes = readNodes(bytes);
  if (nodes.length !== 1) throw new DerError(`Expected exactly one ${what}`);
  return nodes[0]!;
};

export const readOid = (node: DerNode | undefined) => {
  const { content } = expectTag(node, tags.oid, 'an object identifier');
  if (content.length === 0 || content.length > 128) throw new DerError('Invalid object identifier');
  const arcs: bigint[] = [];
  let value = 0n;
  let pending = false;
  for (const byte of content) {
    if (!pending && byte === 0x80) throw new DerError('Invalid object identifier');
    value = (value << 7n) | BigInt(byte & 0x7f);
    pending = (byte & 0x80) !== 0;
    if (!pending) {
      arcs.push(value);
      value = 0n;
    }
  }
  if (pending) throw new DerError('Truncated object identifier');
  const [head = 0n, ...rest] = arcs;
  const root = head < 40n ? 0n : head < 80n ? 1n : 2n;
  return [root, head - root * 40n, ...rest].join('.');
};

/** Payload of a BIT STRING plus its number of unused trailing bits. */
export const readBitString = (node: DerNode | undefined) => {
  const { content } = expectTag(node, tags.bitString, 'a bit string');
  const unused = content[0];
  if (unused === undefined || unused > 7 || (content.length === 1 && unused > 0)) {
    throw new DerError('Invalid bit string');
  }
  return { bytes: content.subarray(1), unused };
};

export const readBoolean = (node: DerNode) => {
  if (node.content.length !== 1) throw new DerError('Invalid boolean');
  return node.content[0] !== 0;
};

const latin1 = (bytes: Uint8Array) => {
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return text;
};

const colonHex = (bytes: Uint8Array) =>
  [...bytes].map((byte) => byte.toString(16).padStart(2, '0').toUpperCase()).join(':');

export const readString = ({ tag, content }: DerNode) => {
  try {
    if (tag === 0x0c) return new TextDecoder('utf-8', { fatal: true }).decode(content);
    if (tag === 0x1e) return new TextDecoder('utf-16be', { fatal: true }).decode(content);
  } catch {
    throw new DerError('Invalid text encoding');
  }
  // Numeric, Printable, T61, IA5 and Visible strings.
  if ([0x12, 0x13, 0x14, 0x16, 0x1a].includes(tag)) return latin1(content);
  return colonHex(content);
};

/** UTCTime or GeneralizedTime in the `...Z` form RFC 5280 requires. */
export const readTime = (node: DerNode | undefined) => {
  if (!node || (node.tag !== tags.utcTime && node.tag !== tags.generalizedTime)) {
    throw new DerError('Expected a time');
  }
  const text = latin1(node.content);
  const yearDigits = node.tag === tags.utcTime ? 2 : 4;
  if (!new RegExp(`^\\d{${yearDigits + 10}}Z$`).test(text)) throw new DerError('Invalid time');
  let year = Number(text.slice(0, yearDigits));
  if (node.tag === tags.utcTime) year += year < 50 ? 2000 : 1900;
  const [month, day, hour, minute, second] = [0, 2, 4, 6, 8].map((at) =>
    Number(text.slice(yearDigits + at, yearDigits + at + 2)),
  ) as [number, number, number, number, number];
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second);
  if (
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    throw new DerError('Invalid time');
  }
  return date;
};
