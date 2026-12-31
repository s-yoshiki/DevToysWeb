export const fingerprint = async (der: Uint8Array, algorithm: 'SHA-256' | 'SHA-1') => {
  const digest = await crypto.subtle.digest(algorithm, Uint8Array.from(der));
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0').toUpperCase())
    .join(':');
};
