import { useEffect } from 'react';
import { apiMocksEnabled } from '@/libs/config';

/**
 * Both flags are inlined at build time, so a production export drops this branch
 * — and the dynamic import with it — leaving no MSW code in the shipped bundle.
 */
const enabled = import.meta.env.DEV && apiMocksEnabled();

let started = false;

/**
 * Starts the mock service worker so the server-backed tools (site diagnostics,
 * WHOIS, OGP, SEO, JWT) can be exercised without `apps/api`. Children always
 * render: the worker registers during hydration, well before a tool is run.
 */
export const ApiMockProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    // StrictMode runs effects twice, and the worker rejects a second start.
    if (!enabled || started) return;
    started = true;
    void import('./browser').then(({ startWorker }) => startWorker());
  }, []);

  return children;
};
