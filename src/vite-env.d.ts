/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL (optional integration, from the original project) */
  readonly VITE_SUPABASE_URL?: string
  /** Supabase publishable (anon) key — never a service/secret key */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  /** Supabase project reference */
  readonly VITE_SUPABASE_PROJECT_ID?: string
  /** Base URL of the speed measurement API (no trailing slash) */
  readonly VITE_SPEEDTEST_API_URL?: string
  /** URL of the IP / ISP lookup service */
  readonly VITE_IPINFO_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
