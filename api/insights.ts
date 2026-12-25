/**
 * Vercel Serverless Function — AI Insights proxy for OpenRouter.
 *
 * SECURITY: the API key lives ONLY in the server-side environment
 * variable `OPENROUTER_API_KEY` (set in Vercel → Project → Settings →
 * Environment Variables). It is NEVER exposed to the browser bundle —
 * that is why this endpoint exists instead of calling OpenRouter from
 * the client. Optional `OPENROUTER_MODEL` overrides the default model.
 *
 * (This endpoint previously proxied Groq: its llama models were retired
 * for free/developer tiers on 2026-08-16 and its gpt-oss models often
 * returned empty `message.content`, producing "Empty completion" errors.
 * OpenRouter's hosted instruct models avoid both problems.)
 *
 * POST /api/insights   body: { measurements... }  →  { summary, verdict, tips }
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

function buildPrompt(body: InsightsRequest): { system: string; user: string } {
  const locale = body.locale === 'ur' ? 'ur' : 'en';
  const languageRule =
    locale === 'ur'
      ? 'Write the JSON string values in natural Urdu (Pakistan) script.'
      : 'Write the JSON string values in clear, simple English.';

  const system = [
    'You are the network analysis assistant for Gemnet, an internet service provider based in Hyderabad, Pakistan.',
    'You interpret internet speed-test measurements for everyday users.',
    'Base every conclusion ONLY on the numbers provided — never invent measurements.',
    'Be specific and quantitative: the summary MUST cite the user\'s actual figures (download Mbps, upload Mbps, ping ms) and, when a country median is provided, express the download speed as an approximate percentage of that median.',
    'Give at least two DISTINCT observations drawn from different metrics — e.g. what the download speed supports (streaming quality, download times) versus what the ping/jitter means for video calls or gaming.',
    'State concrete activities this connection handles well and poorly at these exact numbers.',
    'NEVER reply with a single generic sentence such as "your speed is below the country median" — always explain what the numbers mean in practice.',
    'Respond with ONLY a valid JSON object, no markdown fences, in this exact shape:',
    '{"summary": string, "verdict": string, "tips": [string, string, string]}',
    'Rules: summary = 2-4 sentences (<= 90 words) referencing the actual numbers; verdict <= 8 words (an overall judgement like "Great for 4K streaming, laggy for competitive gaming"); exactly 3 tips, each <= 16 words, each tied to a SPECIFIC metric (router placement for high ping, wired connection for high jitter, plan upgrade if download is far below the country median, off-peak testing for evening slowdowns).',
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
  });

  return { system, user };
}

function extractJson(content: string): { summary: string; verdict: string; tips: string[] } | null {
  const cleaned = content.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    if (typeof parsed.summary === 'string') {
      return {
        summary: cleanString(parsed.summary, 600),
        verdict: cleanString(parsed.verdict, 80),
        tips: Array.isArray(parsed.tips)
          ? parsed.tips.slice(0, 3).map((tip) => cleanString(tip, 120)).filter(Boolean)
          : [],
      };
    }
  } catch {
    // fall through to raw-text fallback
  }
  if (cleaned.length > 0) {
    return { summary: cleanString(cleaned, 600), verdict: '', tips: [] };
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
        temperature: 0.4,
        max_tokens: 700,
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

  const { system, user } = buildPrompt(body);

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

  return res.status(200).json(parsed);
}
