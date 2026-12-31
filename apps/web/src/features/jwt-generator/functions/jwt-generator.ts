import { signHmac } from '@/features/hmac/functions/hmac';
import { bytesToBase64 } from '@/libs/domain/base64';

export const jwtAlgorithms = ['HS256', 'HS384', 'HS512'] as const;
export type JwtAlgorithm = (typeof jwtAlgorithms)[number];

export const isJwtAlgorithm = (value: string): value is JwtAlgorithm =>
  (jwtAlgorithms as readonly string[]).includes(value);

const hashes = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' } as const;

/** RFC 7518 §3.2: the key should be at least as long as the hash output. */
export const minimumSecretBytes: Record<JwtAlgorithm, number> = {
  HS256: 32,
  HS384: 48,
  HS512: 64,
};

export type JsonObject = Record<string, unknown>;

/** `null` unless the text is a JSON object (not an array or a primitive). */
export const parseJsonObject = (text: string): JsonObject | null => {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? (value as JsonObject)
      : null;
  } catch {
    return null;
  }
};

/** `alg` always follows the selected algorithm; `typ` defaults to JWT. */
export const buildHeader = (algorithm: JwtAlgorithm, extra: JsonObject = {}): JsonObject => {
  const { alg: _ignored, ...rest } = extra;
  return { alg: algorithm, typ: 'JWT', ...rest };
};

const toUrl = (base64: string) => base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const encodeSegment = (value: JsonObject) =>
  toUrl(bytesToBase64(new TextEncoder().encode(JSON.stringify(value))));

export const signJwt = async (
  payload: JsonObject,
  secret: string,
  algorithm: JwtAlgorithm,
  extraHeader: JsonObject = {},
) => {
  if (!secret) throw new Error('Secret is empty');
  const input = `${encodeSegment(buildHeader(algorithm, extraHeader))}.${encodeSegment(payload)}`;
  const { base64 } = await signHmac(input, secret, hashes[algorithm]);
  return `${input}.${toUrl(base64)}`;
};

/** Returns the payload text with a time claim set, or `null` if it is not an object. */
export const setTimeClaim = (
  payload: string,
  claim: 'iat' | 'exp',
  offsetSeconds: number,
  nowMs: number,
) => {
  const value = parseJsonObject(payload);
  if (!value) return null;
  return JSON.stringify({ ...value, [claim]: Math.floor(nowMs / 1000) + offsetSeconds }, null, 2);
};
