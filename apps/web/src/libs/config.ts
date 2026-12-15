/**
 * Build-time configuration. Vite inlines `import.meta.env.VITE_*`; the Node test
 * runner has no such object, so it falls back to `process.env`.
 */
const read = (name: 'VITE_API_MOCKS' | 'VITE_DIAGNOSTICS_API_URL'): string | undefined =>
  (import.meta as { env?: Record<string, string | undefined> }).env?.[name] ??
  (typeof process === 'undefined' ? undefined : process.env[name]);

export const diagnosticsApiUrl = () => read('VITE_DIAGNOSTICS_API_URL');
export const apiMocksEnabled = () => read('VITE_API_MOCKS') === 'enabled';
