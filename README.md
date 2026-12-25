# Gemnet Speed Test

A professional, white-label internet speed test portal branded for **Gemnet Enterprise
Solutions (Pvt.) Ltd.** — the leading ISP of Hyderabad, Sindh, Pakistan
([ges.net.pk](https://www.ges.net.pk/)).

The application is built on the original SpeedChecker source (React 19 + Vite 7 +
TypeScript + Tailwind CSS 3 + shadcn/ui) and measures **real** download / upload / ping /
jitter values through a public edge-network measurement backend (configured via
environment variables — see below). No simulated or hardcoded results are used anywhere.

> **Authorization note** — this project is prepared for Gemnet branding, but it is **not**
> an officially authorized Gemnet web property until written authorization and the final
> production domain are provided by Gemnet Enterprise Solutions. Update the canonical/OG
> URLs (see below) before going live.

## Features

- ⚡ Real download & upload measurement (8 download / 6 upload parallel streams, 10s each)
- 📶 Ping & jitter from 10 latency samples
- 📈 Live speed graph (Recharts), A+–F network quality score, connection stability monitor
- 🕐 Test history (localStorage, last 50 tests), CSV/JSON export, scheduled tests
- 🌐 English / اردو (RTL) interface, light/dark/system theme
- 🔊 Sound effects, celebrations, lite-mode for low-power devices
- 📱 Mobile-first responsive layout (small phones → large desktops)
- 🔍 SEO: semantic HTML, Open Graph, JSON-LD (WebApplication, Organization, FAQPage),
  `sitemap.xml`, `robots.txt`, code-split vendor chunks

## Getting started

```bash
npm install
cp .env.example .env   # fill in your own Supabase values
npm run dev            # http://localhost:8080
```

Production build & preview:

```bash
npm run build
npm run preview
```

## Environment variables

**No API endpoints or credentials are hardcoded in the source code.** All external
services are configured exclusively through environment variables — set them locally
in a git-ignored `.env` (copy `.env.example`) and in
**Vercel → Project → Settings → Environment Variables** for deployments.

| Variable | Required | Purpose |
|---|---|---|
| `VITE_SPEEDTEST_API_URL` | **yes** | Base URL of the measurement API used for ping/download/upload tests (no trailing slash) |
| `VITE_IPINFO_API_URL` | **yes** | IP / ISP lookup endpoint for the results card |
| `VITE_SUPABASE_PROJECT_ID` | optional | Supabase project ref (kept from the original project) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | optional | Supabase **publishable/anon** key only — never a service key |
| `VITE_SUPABASE_URL` | optional | Supabase project URL |
| `OPENROUTER_API_KEY` | optional | **Server-side only.** Enables the AI Insights card via `/api/insights` (OpenRouter). Must NOT be `VITE_`-prefixed — it would leak into the browser bundle. Optional `OPENROUTER_MODEL` overrides the default model. |

If a required variable is missing, the speed test fails gracefully with a descriptive
error in the browser console instead of silently misbehaving. Real values are never
committed to the repository — copy them from your Vercel project settings or your
local `.env`.

## Before launch (deployment checklist)

1. Replace every `https://speedtest.ges.net.pk/` URL in `index.html`, `public/sitemap.xml`
   and `public/robots.txt` with the final production domain.
2. Refresh `public/og-image.png` if a different social banner is wanted.
3. Obtain written authorization from Gemnet Enterprise Solutions for official use.
4. Deploy to Vercel (or any static host): build command `npm run build`, output `dist`.
   SPA fallback/rewrite (`/* → /index.html`) is required for `/methodology`, `/privacy`.
5. Keep `VITE_*` values in the host's environment settings rather than in the repo.

## Project structure

```
src/
  components/       # SpeedTest console + feature widgets + shadcn/ui
  hooks/            # useSpeedTest (test engine), settings, sounds, i18n helpers
  i18n/             # translations (en / ur)
  integrations/     # supabase client (optional, from original project)
  pages/            # Index, Methodology, Privacy, Settings, NotFound
  types/            # speedtest types
public/             # brand assets (favicon set, logos, og-image), robots, sitemap
```

## Measurement methodology (summary)

- **Ping/Jitter:** 10 sequential zero-byte requests to the measurement API → mean & standard deviation
- **Download:** 8 parallel streams, progressive chunk sizes (1 MB → 25 MB), 10 s window,
  bytes counted from every stream reader chunk
- **Upload:** 6 parallel POST streams, 256 KB → 2 MB chunks, 10 s window
- Accuracy is within roughly ±5–10 % of line capability under normal conditions.
  See the in-app **Methodology** page for details.
