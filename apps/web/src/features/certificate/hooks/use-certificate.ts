import { useEffect, useMemo, useState } from 'react';
import { sampleCertificate } from '../components/sample-certificate';
import { type Certificate, parseCertificate } from '../functions/certificate';
import { fingerprint } from '../functions/fingerprint';
import { type PemBlock, parsePem } from '../functions/pem';

export type CertificateItem =
  | { certificate: Certificate; der: Uint8Array }
  | { error: 'unterminated' | 'bad-base64' | 'bad-der'; detail?: string };

const decode = (block: PemBlock): CertificateItem => {
  if ('error' in block) return block;
  try {
    return { certificate: parseCertificate(block.der), der: block.der };
  } catch (reason) {
    return { error: 'bad-der', detail: reason instanceof Error ? reason.message : '' };
  }
};

export const useCertificate = () => {
  const [input, setInput] = useState('');
  const pem = useMemo(() => parsePem(input), [input]);
  const items = useMemo(() => pem.blocks.map(decode), [pem]);

  // Read the clock only after input changes, never during prerender.
  const [now, setNow] = useState<number>();
  useEffect(() => setNow(Date.now()), [input]);

  return {
    input,
    setInput,
    items,
    now,
    hasPrivateKey: pem.hasPrivateKey,
    error: pem.error,
    loadSample: () => setInput(sampleCertificate),
    clear: () => setInput(''),
  };
};

export const useFingerprints = (der: Uint8Array) => {
  const [result, setResult] = useState<{ der: Uint8Array; sha256: string; sha1: string }>();
  useEffect(() => {
    let cancelled = false;
    Promise.all([fingerprint(der, 'SHA-256'), fingerprint(der, 'SHA-1')])
      .then(([sha256, sha1]) => {
        if (!cancelled) setResult({ der, sha256, sha1 });
      })
      .catch(() => {
        if (!cancelled) setResult({ der, sha256: '—', sha1: '—' });
      });
    return () => {
      cancelled = true;
    };
  }, [der]);
  return result?.der === der ? result : undefined;
};
