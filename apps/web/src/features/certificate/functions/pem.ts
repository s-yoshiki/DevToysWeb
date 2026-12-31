/** Larger pastes are refused; real chains are a few kilobytes. */
export const maxPemLength = 1_000_000;
export const maxCertificates = 20;

export type PemError = 'too-large' | 'no-certificate' | 'too-many';

export type PemBlock = { der: Uint8Array } | { error: 'unterminated' | 'bad-base64' };

export type PemResult = {
  blocks: PemBlock[];
  /** A private key was pasted. It is never decoded. */
  hasPrivateKey: boolean;
  error?: PemError;
};

const decode = (body: string): PemBlock => {
  const base64 = body.replace(/\s+/g, '');
  if (!base64 || base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) {
    return { error: 'bad-base64' };
  }
  return { der: Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)) };
};

/** Extracts the certificate blocks of a PEM paste; other block types are skipped. */
export const parsePem = (text: string): PemResult => {
  if (text.length > maxPemLength) return { blocks: [], hasPrivateKey: false, error: 'too-large' };
  const hasPrivateKey = /-----BEGIN [A-Z0-9 ]{0,40}PRIVATE KEY[A-Z ]{0,10}-----/.test(text);
  const blocks: PemBlock[] = [];
  let body: string[] | null = null;
  // A line scan, so that many unmatched BEGIN markers stay linear.
  for (const line of text
    .replace(/(-----(?:BEGIN|END) [A-Z0-9 ]{0,60}-----)/g, '\n$1\n')
    .split('\n')) {
    const marker = /^-----(BEGIN|END) ([A-Z0-9 ]{0,60})-----$/.exec(line.trim());
    if (!marker) {
      body?.push(line);
      continue;
    }
    const [, edge, label] = marker;
    const isCertificate = label === 'CERTIFICATE' || label === 'X509 CERTIFICATE';
    if (body && (edge === 'BEGIN' || !isCertificate)) {
      blocks.push({ error: 'unterminated' });
      body = null;
    }
    if (edge === 'BEGIN' && isCertificate) body = [];
    else if (edge === 'END' && body) {
      blocks.push(decode(body.join('')));
      body = null;
    }
    if (blocks.length > maxCertificates) return { blocks: [], hasPrivateKey, error: 'too-many' };
  }
  if (body) blocks.push({ error: 'unterminated' });
  return blocks.length === 0 && text.trim()
    ? { blocks, hasPrivateKey, error: 'no-certificate' }
    : { blocks, hasPrivateKey };
};
