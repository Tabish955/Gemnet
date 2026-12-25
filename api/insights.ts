/**
 * Vercel Serverless Function — AI Insights proxy for OpenRouter.
 *
 * SECURITY: the API key lives ONLY in the server-side environment
 * variable `OPENROUTER_API_KEY` (set in Vercel → Project → Settings →
 * Environment Variables). It is NEVER exposed to the browser bundle —
 * that is why this endpoint exists instead of calling OpenRouter from
 * the client. Optional `OPENROUTER_MODEL` overrides the default model.
 *
 * DESIGN NOTE: the results screen already shows download/upload/ping/
 * jitter numbers, the A+–F grade and the country-median comparison. The
 * model is therefore instructed to ADD value — experience-level
 * interpretation, capacity framing and metric-specific advice — instead
 * of restating what is on screen. Transfer-time estimates are computed
 * HERE (deterministic arithmetic, no hallucination) and merged into the
 * response.
 *
 * POST /api/insights   body: { measurements... }  →  insights JSON
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'meta-llama/llama-3.3-70b-instruct';
const FALLBACK_MODEL = 'meta-llama/llama-3.1-8b-instruct';
const REQUEST_TIMEOUT_MS = 25000;

// Best-effort in-memory rate limit (per serverless instance)
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 12;
const rateHits = new Map<string, number[]>();

interface InsightsRequest {
  download: number;
  upload: number;
  ping: number;
  jitter: number;
  grade?: string;
  score?: number;
  isp?: string;
  serverName?: string;
  country?: string;
  countryName?: string;
  countryMedian?: number;
  connectionType?: string;
  locale?: 'en' | 'ur';
}

interface TransferEstimate {
  label: string;
  time: string;
}

const clampNumber = (value: unknown, min: number, max: number): number => {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.min(max, Math.max(min, n));
};

const cleanString = (value: unknown, maxLength: number): string => {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>{}]/g, '').trim().slice(0, maxLength);
};

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const window = (rateHits.get(clientIp) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (window.length >= RATE_MAX_REQUESTS) {
    rateHits.set(clientIp, window);
    return true;
  }
  window.push(now);
  rateHits.set(clientIp, window);
  return false;
}

/** Decimal units (ISP convention): 1 GB = 8000 megabits. */
function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—';
  if (seconds < 1) return '<1 s';
  if (seconds < 90) return `${Math.round(seconds)} s`;
  if (seconds < 5400) {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return s > 0 ? `${m} min ${s} s` : `${m} min`;
  }
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
}

function computeTransfers(download: number, upload: number): TransferEstimate[] {
  const out: TransferEstimate[] = [];
  if (download > 0) {
    out.push({ label: '1 GB file (download)', time: formatDuration(8000 / download) });
    out.push({ label: '10 GB game (download)', time: formatDuration(80000 / download) });
  }
  if (upload > 0) {
    out.push({ label: '500 MB video (upload)', time: formatDuration(4000 / upload) });
  }
  return out;
}

function buildPrompt(body: InsightsRequest, hdStreams: number): { system: string; user: string } {
  const locale = body.locale === 'ur' ? 'ur' : 'en';
  const languageRule =
    locale === 'ur'
      ? 'Write the JSON string values in natural Urdu (Pakistan) script.'
      : 'Write the JSON string values in clear, simple English.';

  const system = [
    'You are the network analysis assistant for Gemnet, an internet service provider based in Hyderabad, Pakistan.',
    'IMPORTANT CONTEXT: the results screen the user is looking at ALREADY displays the raw numbers (download Mbps, upload Mbps, ping ms, jitter ms), an A+–F quality grade with score, and a card comparing the download speed with the country median.',
    'Your job is to ADD information the user cannot already see — NEVER restate the raw numbers, NEVER repeat the "above/typical/below median" comparison, and NEVER just describe what a grade already says. Repeating on-screen information is a failure.',
    'Instead, translate the measurements into EXPERIENCE and CAPACITY:',
    '- "headline": a punchy verdict (max 10 words) about what this connection FEELS like in daily use, e.g. smoothness of streaming, how gaming will feel, how uploads behave. Be concrete and honest; mention the strongest strength and the most noticeable weakness if there is one.',
    '- "realtime": 1–2 sentences interpreting ping + jitter as an EXPERIENCE for video calls and gaming (e.g. whether calls feel instant, whether competitive gaming is at a disadvantage, whether stutters are likely). Use feel-based language; you may reference a number only when interpreting it, never as a bare restatement.',
    '- "capacity": 1 sentence about how many simultaneous activities this connection supports, using the provided estimated_simultaneous_hd_streams (e.g. "3–4 HD Netflix streams at once, or two 4K streams with headroom").',
    '- "tips": exactly 3 short tips (max 16 words each), each an if→then tied to the weakest or strongest metric (router placement for high ping, wired connection for high jitter, off-peak testing for evening slowdowns, QoS for many devices, plan review only if capacity is genuinely limited). No filler like "restart your router regularly".',
    'Do NOT mention file transfer times — they are computed separately and rendered by the UI.',
    'Respond with ONLY a valid JSON object, no markdown fences, in this exact shape:',
    '{"headline": string, "realtime": string, "capacity": string, "tips": [string, string, string]}',
    languageRule,
  ].join(' ');

  const user = JSON.stringify({
    download_mbps: body.download,
    upload_mbps: body.upload,
    ping_ms: body.ping,
    jitter_ms: body.jitter,
    network_quality_grade: body.grade || 'unknown',
    network_score: body.score,
    isp: body.isp || 'unknown',
    test_server: body.serverName || 'unknown',
    client_country: body.country || 'unknown',
    country_name: body.countryName || 'unknown',
    approximate_country_median_download_mbps: body.countryMedian,
    connection_type: body.connectionType || 'unknown',
    estimated_simultaneous_hd_streams: hdStreams,
    note: 'Screen already shows: all raw numbers, grade + score, country-median comparison. Add only NEW interpretation.',
  });

  return { system, user };
}

function extractJson(
  content: string
): { headline: string; realtime: string; capacity: string; tips: string[] } | null {
  const cleaned = content.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    if (typeof parsed.headline === 'string' || typeof parsed.realtime === 'string') {
      return {
        headline: cleanString(parsed.headline, 120),
        realtime: cleanString(parsed.realtime, 400),
        capacity: cleanString(parsed.capacity, 220),
        tips: Array.isArray(parsed.tips)
          ? parsed.tips.slice(0, 3).map((tip) => cleanString(tip, 120)).filter(Boolean)
          : [],
      };
    }
  } catch {
    // fall through to raw-text fallback
  }
  if (cleaned.length > 0) {
    return { headline: '', realtime: cleanString(cleaned, 600), capacity: '', tips: [] };
  }
  return null;
}

async function callOpenRouter(
  model: string,
  system: string,
  user: string,
  apiKey: string
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'X-Title': 'Gemnet Speed Test',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        temperature: 0.6,
        max_tokens: 450,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      const code =
        response.status === 401
          ? 'AUTH'
          : response.status === 402
          ? 'CREDITS'
          : response.status === 429
          ? 'RATE'
          : response.status === 404
          ? 'MODEL'
          : 'UPSTREAM';
      throw Object.assign(
        new Error(`OpenRouter API error ${response.status}: ${text.slice(0, 200)}`),
        { code }
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null; reasoning?: string | null } }>;
      error?: { message?: string };
    };

    if (data.error?.message) {
      throw Object.assign(new Error(`OpenRouter API error: ${data.error.message.slice(0, 200)}`), {
        code: 'UPSTREAM',
      });
    }

    // Some routed models split output between `content` and `reasoning`;
    // prefer real content, fall back to reasoning text rather than failing.
    const message = data.choices?.[0]?.message;
    const content = (message?.content || message?.reasoning || '').trim();
    if (!content) throw Object.assign(new Error('Empty completion'), { code: 'EMPTY' });
    return content;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp = cleanString(req.headers['x-forwarded-for'] as string, 64).split(',')[0] || 'unknown';
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Too many requests — please try again in a few minutes.' });
  }

  const raw = typeof req.body === 'string' ? (JSON.parse(req.body || '{}') as Record<string, unknown>) : (req.body || {});
  const body: InsightsRequest = {
    download: clampNumber(raw.download, 0, 100000),
    upload: clampNumber(raw.upload, 0, 100000),
    ping: clampNumber(raw.ping, 0, 60000),
    jitter: clampNumber(raw.jitter, 0, 60000),
    grade: cleanString(raw.grade, 8),
    score: clampNumber(raw.score, 0, 100),
    isp: cleanString(raw.isp, 80),
    serverName: cleanString(raw.serverName, 80),
    country: cleanString(raw.country, 8),
    countryName: cleanString(raw.countryName, 60),
    countryMedian: clampNumber(raw.countryMedian, 0, 100000),
    connectionType: cleanString(raw.connectionType, 16),
    locale: raw.locale === 'ur' ? 'ur' : 'en',
  };

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error:
        'AI insights are not configured yet. Add the OPENROUTER_API_KEY environment variable in Vercel (Settings → Environment Variables) and redeploy.',
    });
  }

  const hdStreams = Math.floor(body.download / 5); // ≈5 Mbps per HD stream
  const { system, user } = buildPrompt(body, hdStreams);

  // Try models in order; a 404 model_not_found or transient upstream error
  // moves to the next candidate automatically so a future model retirement
  // degrades gracefully instead of breaking the card.
  const primary = (process.env.OPENROUTER_MODEL || DEFAULT_MODEL).trim();
  const candidates = Array.from(new Set([primary, DEFAULT_MODEL, FALLBACK_MODEL]));

  let content: string | null = null;
  let lastError: (Error & { code?: string }) | null = null;
  for (const model of candidates) {
    try {
      content = await callOpenRouter(model, system, user, apiKey);
      break;
    } catch (error) {
      const err = error as Error & { code?: string };
      lastError = err;
      if (err.code === 'MODEL' || err.code === 'UPSTREAM' || err.code === 'EMPTY') continue;
      break; // AUTH / CREDITS / RATE: no point trying other models
    }
  }

  if (!content) {
    const err = lastError as (Error & { code?: string }) | null;
    if (err?.code === 'AUTH') {
      return res
        .status(401)
        .json({ error: 'OpenRouter rejected the API key. Check the OPENROUTER_API_KEY value in Vercel.' });
    }
    if (err?.code === 'CREDITS') {
      return res
        .status(402)
        .json({ error: 'OpenRouter account has no credits for this model. Add credits or set OPENROUTER_MODEL to a free model.' });
    }
    if (err?.code === 'RATE') {
      return res.status(429).json({ error: 'OpenRouter rate limit reached — try again shortly.' });
    }
    return res.status(502).json({ error: `AI request failed: ${err?.message ?? 'unknown error'}` });
  }

  const parsed = extractJson(content);
  if (!parsed) {
    return res.status(502).json({ error: 'AI returned an unreadable response.' });
  }

  // Merge deterministic transfer-time estimates (computed here, exact math)
  return res.status(200).json({
    ...parsed,
    transfers: computeTransfers(body.download, body.upload),
  });
}
