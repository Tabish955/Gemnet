/**
 * External service endpoints & credentials.
 *
 * Nothing in this file is hardcoded — every value comes from environment
 * variables (Vite `VITE_*` vars, injected at build time by Vercel or from
 * a local `.env` that is intentionally NOT committed to the repository).
 *
 * Copy `.env.example` → `.env` locally, or copy the values from the
 * Vercel project → Settings → Environment Variables.
 */

interface EndpointConfig {
  /** Base URL of the measurement API (no trailing slash). */
  speedTestApi: string;
  /** URL of the IP / ISP lookup service. */
  ipInfoApi: string;
}

const readEnv = (name: string): string => {
  const value = import.meta.env[name];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(
      `Missing environment variable "${name}". ` +
      `Copy .env.example to .env and fill it in, or add the variable in ` +
      `your hosting provider's environment settings (e.g. Vercel → Project → Settings → Environment Variables).`
    );
  }
  return value.trim().replace(/\/+$/, '');
};

/** Resolved at test start; a missing variable fails the test gracefully (see useSpeedTest). */
export function getEndpointConfig(): EndpointConfig {
  return {
    speedTestApi: readEnv('VITE_SPEEDTEST_API_URL'),
    ipInfoApi: readEnv('VITE_IPINFO_API_URL'),
  };
}
