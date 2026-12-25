import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Loader2, RefreshCw, AlertTriangle, Lightbulb, ChevronDown, Download, Upload, Gamepad2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { getLocalSpeedVerdict } from '@/data/countrySpeeds';
import type { SpeedTestResult } from '@/types/speedtest';

interface AiInsightsProps {
  result: SpeedTestResult;
  grade: string;
  score: number;
  className?: string;
}

type Status = 'idle' | 'loading' | 'done' | 'error';

interface TransferEstimate {
  label: string;
  time: string;
}

interface InsightsPayload {
  headline: string;
  realtime: string;
  capacity: string;
  tips: string[];
  transfers: TransferEstimate[];
}

const transferIcon = (label: string) => {
  const l = label.toLowerCase();
  if (l.includes('upload')) return Upload;
  if (l.includes('game')) return Gamepad2;
  return Download;
};

/**
 * AI Insights card.
 *
 * Calls the /api/insights serverless function (never OpenRouter directly —
 * the API key stays server-side in the OPENROUTER_API_KEY environment
 * variable). The card adds NEW information the results screen doesn't
 * already show: real-feel interpretation, capacity framing and exact
 * transfer-time estimates computed server-side. Auto-generates when a
 * fresh test completes; history results older than 5 minutes keep a
 * manual button.
 */
export function AiInsights({ result, grade, score, className }: AiInsightsProps) {
  const { t, language } = useLanguage();
  const [status, setStatus] = useState<Status>('idle');
  const [insights, setInsights] = useState<InsightsPayload | null>(null);
  const [errorText, setErrorText] = useState<string>('');
  const [expanded, setExpanded] = useState(true);

  const localVerdict = getLocalSpeedVerdict(result.download, result.client.country);

  // AUTO-GENERATE: insights run as soon as a fresh test completes — no click
  // needed. Results browsed from history (older than 5 minutes) keep the
  // manual button so idle browsing doesn't consume quota.
  const resultKey = `${result.id ?? ''}:${result.timestamp}`;
  const isFresh = Date.now() - result.timestamp < 5 * 60 * 1000;
  const autoRef = useRef('');
  useEffect(() => {
    if (!isFresh || autoRef.current === resultKey) return;
    autoRef.current = resultKey;
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultKey]);

  const generate = async () => {
    setStatus('loading');
    setErrorText('');
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          download: result.download,
          upload: result.upload,
          ping: result.ping,
          jitter: result.jitter,
          grade,
          score,
          isp: result.client.isp,
          serverName: result.server.name,
          country: result.client.country,
          countryName: localVerdict.countryName,
          countryMedian: localVerdict.median,
          connectionType: result.connectionType,
          locale: language,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Dev server (vite) has no /api function — it returns index.html
        throw new Error(t('aiUnavailableDev'));
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : t('aiFailed'));
      }

      setInsights({
        headline: typeof data.headline === 'string' ? data.headline : '',
        realtime: typeof data.realtime === 'string' ? data.realtime : '',
        capacity: typeof data.capacity === 'string' ? data.capacity : '',
        tips: Array.isArray(data.tips) ? data.tips.filter((x: unknown) => typeof x === 'string') : [],
        transfers: Array.isArray(data.transfers)
          ? data.transfers.filter(
              (x: unknown): x is TransferEstimate =>
                typeof x === 'object' && x !== null &&
                typeof (x as TransferEstimate).label === 'string' &&
                typeof (x as TransferEstimate).time === 'string'
            )
          : [],
      });
      setStatus('done');
      setExpanded(true);
    } catch (error) {
      setErrorText(error instanceof Error ? error.message : t('aiFailed'));
      setStatus('error');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className={cn(
        'relative p-4 rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 overflow-hidden',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">{t('aiTitle')}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t('aiSubtitle')}</p>
          </div>
        </div>
        {status === 'done' && (
          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className="p-1.5 rounded-lg hover:bg-muted/60 transition-colors"
            aria-label={expanded ? t('closeMenu') : t('aiTitle')}
          >
            <motion.span animate={{ rotate: expanded ? 180 : 0 }}>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </motion.span>
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {isFresh ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                  {t('aiGenerating')}
                </div>
                {[92, 78, 60].map((w, i) => (
                  <div key={i} className="h-3 rounded-full bg-muted/60 animate-pulse" style={{ width: `${w}%` }} />
                ))}
              </div>
            ) : (
              <button
                onClick={generate}
                className="mt-3 w-full py-2.5 rounded-xl bg-primary/10 border border-primary/25 text-primary text-sm font-semibold hover:bg-primary/15 transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {t('aiGenerate')}
              </button>
            )}
            <p className="mt-2 text-[10px] text-muted-foreground/70 text-center">{t('aiDisclaimer')}</p>
          </motion.div>
        )}

        {status === 'loading' && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              {t('aiGenerating')}
            </div>
            {[92, 78, 60].map((w, i) => (
              <div key={i} className="h-3 rounded-full bg-muted/60 animate-pulse" style={{ width: `${w}%` }} />
            ))}
          </motion.div>
        )}

        {status === 'done' && insights && expanded && (
          <motion.div
            key="done"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {insights.headline && (
              <span className="mt-3 inline-flex px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-xs font-bold">
                {insights.headline}
              </span>
            )}

            {insights.realtime && (
              <p className="mt-2.5 text-sm text-foreground leading-relaxed">{insights.realtime}</p>
            )}

            {insights.capacity && (
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{insights.capacity}</p>
            )}

            {insights.transfers.length > 0 && (
              <div className="mt-3 p-2.5 rounded-xl bg-background/50 border border-border/50">
                <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1.5">
                  {t('aiTransfersLabel')}
                </p>
                <ul className="space-y-1">
                  {insights.transfers.map((tr, i) => {
                    const Icon = transferIcon(tr.label);
                    return (
                      <li key={i} className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-1.5 text-muted-foreground min-w-0">
                          <Icon className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                          <span className="truncate">{tr.label}</span>
                        </span>
                        <span className="font-mono font-semibold text-foreground flex-shrink-0">{tr.time}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {insights.tips.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {insights.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Lightbulb className="w-3.5 h-3.5 text-speed-ping mt-0.5 flex-shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={generate}
              className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary hover:brightness-110 transition-all"
            >
              <RefreshCw className="w-3 h-3" />
              {t('aiRetry')}
            </button>
            <p className="mt-1.5 text-[10px] text-muted-foreground/60">{t('aiDisclaimer')}</p>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3">
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-destructive/5 border border-destructive/20">
              <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">{errorText}</p>
            </div>
            <button
              onClick={generate}
              className="mt-2.5 w-full py-2.5 rounded-xl bg-primary/10 border border-primary/25 text-primary text-sm font-semibold hover:bg-primary/15 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              {t('aiRetry')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
