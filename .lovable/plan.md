## Changes

### 1. Remove sign in / sign up
- Remove `UserMenu` usage from the header in `src/components/SpeedTest.tsx` (and anywhere else it appears).
- Remove the `/auth` route from `src/App.tsx`.
- Delete `src/pages/Auth.tsx` and `src/components/UserMenu.tsx`.
- Keep `useAuth` hook untouched for now (harmless) or remove if no remaining imports.
- Test History stays available (it already works from localStorage without login).

### 2. Show Cloudflare server location in results
The speed test already fetches `https://speed.cloudflare.com/meta` which returns `colo` (airport code, e.g. "LHR"), `city`, and `country`. This is stored in `result.server` as:
- `name`: e.g. "Cloudflare LHR"
- `location`: e.g. "London, GB"

Currently this data isn't surfaced in the results UI. Update the results section in `src/components/SpeedTest.tsx` to display a small "Test server" card after the test completes, showing:
- Cloudflare logo / server icon
- Server name (colo code)
- City, Country
- Label: "Tested via Cloudflare edge server"

Add a small mapping of common colo codes → full airport/city name for nicer display (fallback to raw code). Add a translation key `testServer` to `src/i18n/translations.ts` (EN + UR).

### Files touched
- `src/App.tsx` — remove Auth route
- `src/components/SpeedTest.tsx` — remove UserMenu, add server location card in results
- `src/i18n/translations.ts` — add `testServer` label
- Delete: `src/pages/Auth.tsx`, `src/components/UserMenu.tsx`
