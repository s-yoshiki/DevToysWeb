import { useEffect, useMemo, useState } from 'react';
import { useShareableSetting } from '@/hooks/use-shareable-setting';
import {
  isJwtAlgorithm,
  type JwtAlgorithm,
  parseJsonObject,
  setTimeClaim,
  signJwt,
} from '../functions/jwt-generator';

const samplePayload = `{
  "sub": "1234567890",
  "name": "John Doe",
  "iat": 1516239022
}`;

export const useJwtGenerator = () => {
  const [payload, setPayload] = useState(samplePayload);
  const [header, setHeader] = useState('');
  const [secret, setSecret] = useState('development-secret-for-testing-only');
  const [algorithm, setAlgorithm] = useShareableSetting<JwtAlgorithm>(
    'alg',
    'HS256',
    isJwtAlgorithm,
  );

  const payloadObject = useMemo(() => parseJsonObject(payload), [payload]);
  const headerObject = useMemo(() => (header.trim() ? parseJsonObject(header) : {}), [header]);
  const request = useMemo(
    () =>
      payloadObject && headerObject && secret
        ? { payload: payloadObject, header: headerObject, secret, algorithm }
        : null,
    [payloadObject, headerObject, secret, algorithm],
  );

  // The result remembers its request, so a stale or slow signature is never shown.
  const [result, setResult] = useState<{ request: object; token: string; error: string }>();
  useEffect(() => {
    if (!request) return;
    let cancelled = false;
    signJwt(request.payload, request.secret, request.algorithm, request.header)
      .then((token) => {
        if (!cancelled) setResult({ request, token, error: '' });
      })
      .catch((reason: unknown) => {
        const error = reason instanceof Error ? reason.message : 'Signing failed';
        if (!cancelled) setResult({ request, token: '', error });
      });
    return () => {
      cancelled = true;
    };
  }, [request]);
  const current = request && result?.request === request ? result : undefined;

  const applyClaim = (claim: 'iat' | 'exp', offsetSeconds: number) => {
    const next = setTimeClaim(payload, claim, offsetSeconds, Date.now());
    if (next !== null) setPayload(next);
  };

  return {
    payload,
    setPayload,
    header,
    setHeader,
    secret,
    setSecret,
    algorithm,
    setAlgorithm,
    payloadValid: payloadObject !== null,
    headerValid: headerObject !== null,
    headerHasAlg: headerObject !== null && Object.hasOwn(headerObject, 'alg'),
    token: current?.token ?? '',
    signError: current?.error ?? '',
    applyClaim,
    clear: () => {
      setPayload('{}');
      setHeader('');
      setSecret('');
    },
  };
};
