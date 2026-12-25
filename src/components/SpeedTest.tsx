import { useState, useRef, useEffect, useMemo, memo, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useSpeedTest } from '@/hooks/useSpeedTest';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useSettings } from '@/hooks/useSettings';
import { useLanguage } from '@/i18n/LanguageContext';
import type { SpeedTestResult } from '@/types/speedtest';

import { TestHistory } from './TestHistory';
import { ThemeToggle } from './ThemeToggle';
import { QualityRating } from './QualityRating';
import { NetworkProvider } from './NetworkProvider';
import { CelebrationEffect } from './CelebrationEffect';
import { SpeedComparison } from './SpeedComparison';
import { ConfirmDialog } from './ConfirmDialog';
import { ScheduledTest } from './ScheduledTest';
import { SettingsPanel } from './SettingsPanel';
import { FloatingParticles } from './FloatingParticles';
import { StabilityMonitor } from './StabilityMonitor';
import { NetworkScoreGauge, getNetworkScore, getNetworkGrade } from './NetworkScoreGauge';
import { LocalContextCard } from './LocalContextCard';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { safeParseLocalStorage, SpeedTestHistorySchema } from '@/lib/localStorage';

/* Heavy, non-critical widgets are lazy-loaded to keep the first paint fast */
const LiveSpeedGraph = lazy(() =>
  import('./LiveSpeedGraph').then((m) => ({ default: m.LiveSpeedGraph }))
);
const ShareButton = lazy(() =>
  import('./ShareButton').then((m) => ({ default: m.ShareButton }))
);
const AiInsights = lazy(() =>
  import('./AiInsights').then((m) => ({ default: m.AiInsights }))
);
import {
  History, Wifi, Square, ArrowDown, ArrowUp, Clock, Activity,
  RotateCcw, Globe, Settings, Sparkles, TrendingUp, ArrowDownUp,
  Signal, Gauge, ShieldCheck, Share2, Timer, Menu, Phone,
  ArrowRight, Server, Zap, MousePointerClick, FileSearch, BarChart3,
  TrendingDown, Minus, Info,
} from 'lucide-react';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const OFFICIAL_SITE = 'https://www.ges.net.pk/';
const BOOK_CONNECTION = 'https://www.ges.net.pk/book-connection';
const USERS_PORTAL = 'https://users.ges.net.pk/';

/* Phase stepper — memoized so per-tick speed updates never re-diff it
   (fixes the stepper lagging/flickering behind the 150ms render storm) */
const STEPPER_PHASES = ['ping', 'download', 'upload'] as const;
const PhaseStepper = memo(function PhaseStepper({ phase, labels }: {
  phase: string;
  labels: [string, string, string];
}) {
  const currentIdx = STEPPER_PHASES.indexOf(phase as typeof STEPPER_PHASES[number]);
  return (
    <div className="flex items-start gap-2 w-full max-w-sm mb-3" aria-hidden="true">
      {STEPPER_PHASES.map((phaseKey, i) => {
        const isDone = currentIdx > i;
        const isActive = currentIdx === i;
        return (
          <div key={phaseKey} className="flex-1 flex flex-col items-center gap-1">
            <div className={cn(
              'h-1.5 w-full rounded-full transition-colors duration-300',
              isDone ? 'bg-speed-ping/60' : isActive ? 'bg-gradient-to-r from-primary to-accent' : 'bg-muted/60'
            )} />
            <span className={cn(
              'text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold',
              isActive ? 'text-foreground' : 'text-muted-foreground'
            )}>
              {labels[i]}
            </span>
          </div>
        );
      })}
    </div>
  );
});

/* Metric chip — memoized: value only changes when a phase completes, so the
   per-tick renders skip these entirely on low-end devices */
const MetricChip = memo(function MetricChip({ icon, value, unit, color, border }: {
  icon: React.ReactNode;
  value: string;
  unit: string;
  color: string;
  border: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn('flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-card/80 backdrop-blur-sm border rounded-full', border)}
    >
      {icon}
      <span className={cn('font-mono text-xs sm:text-sm font-semibold', color)}>
        {value}<span className="text-[10px] sm:text-xs text-muted-foreground ms-0.5">{unit}</span>
      </span>
    </motion.div>
  );
});

export function SpeedTest() {
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const { isRunning, progress, result, startTest, stopTest, resetTest, liveData } = useSpeedTest();
  const { playSound, setEnabled: setSoundEnabled } = useSoundEffects();
  const { settings } = useSettings();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState<SpeedTestResult | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showStopConfirm, setShowStopConfirm] = useState(false);
  const [showScheduled, setShowScheduled] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const prevPhaseRef = useRef(progress.phase);

  const displayResult = selectedResult || result;
  const resultScore = displayResult
    ? getNetworkScore(displayResult.download, displayResult.upload, displayResult.ping, displayResult.jitter)
    : 0;
  const resultGrade = displayResult ? getNetworkGrade(resultScore) : null;
  const previousResult = useMemo(() => {
    if (!displayResult) return null;
    const history = safeParseLocalStorage('speedtest-history', SpeedTestHistorySchema, []);
    return history.find(h => h.id !== displayResult.id && h.timestamp <= displayResult.timestamp) ?? null;
  }, [displayResult]);
  const showResults = displayResult && progress.phase === 'complete';

  useEffect(() => {
    setSoundEnabled(settings.soundEnabled);
  }, [settings.soundEnabled, setSoundEnabled]);

  useEffect(() => {
    if (progress.phase === 'connecting' && prevPhaseRef.current === 'idle') {
      playSound('start');
    }
    if (progress.phase === 'complete' && prevPhaseRef.current === 'upload') {
      playSound('celebration');
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 100);
    }
    prevPhaseRef.current = progress.phase;
  }, [progress.phase, playSound]);

  const runTest = () => {
    setSelectedResult(null);
    setShowComparison(false);
    resetTest();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    startTest();
  };

  // Preload the live-graph chunk during idle time so the chart renders from
  // the very first tick instead of popping in mid-test (which made the curve
  // look artificially steep).
  useEffect(() => {
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const kick = () => { import('./LiveSpeedGraph'); };
    if (typeof idle === 'function') idle(kick); else window.setTimeout(kick, 1500);
  }, []);

  // Keyboard shortcuts: Space/Enter starts a test when idle, R re-runs on results.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return;
      if (target && ['BUTTON', 'A'].includes(target.tagName)) return;
      // Ignore while any dialog/panel is open
      if (historyOpen || showStopConfirm || showScheduled || showSettings || mobileMenuOpen) return;
      if (!displayResult && progress.phase === 'idle' && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        runTest();
      } else if (showResults && (e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        runTest();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress.phase, showResults, historyOpen, showStopConfirm, showScheduled, showSettings, mobileMenuOpen, displayResult]);

  const handleReset = () => {
    setSelectedResult(null);
    setShowComparison(false);
    resetTest();
  };

  const handleStopTest = () => {
    setShowStopConfirm(true);
  };

  const confirmStopTest = () => {
    stopTest();
  };

  const formatSpeed = (speed: number) => {
    if (speed === 0) return '0';
    if (speed >= 100) return Math.round(speed).toString();
    if (speed >= 10) return speed.toFixed(1);
    return speed.toFixed(2);
  };

  const getPhaseLabel = () => {
    switch (progress.phase) {
      case 'connecting': return t('connecting');
      case 'ping': return t('measuringLatency');
      case 'download': return t('testingDownload');
      case 'upload': return t('testingUpload');
      default: return '';
    }
  };

  const getPhaseColor = () => {
    switch (progress.phase) {
      case 'download': return 'text-speed-download';
      case 'upload': return 'text-speed-upload';
      case 'ping': return 'text-speed-ping';
      default: return 'text-foreground';
    }
  };

  const getPhaseGradient = () => {
    switch (progress.phase) {
      case 'download': return 'from-speed-download to-primary';
      case 'upload': return 'from-speed-upload to-accent';
      case 'ping': return 'from-speed-ping to-orange-400';
      default: return 'from-primary to-primary';
    }
  };

  const getQuality = (): 'poor' | 'fair' | 'good' | 'excellent' => {
    if (!displayResult) return 'fair';
    if (displayResult.download >= 100 && displayResult.ping < 20) return 'excellent';
    if (displayResult.download >= 50 && displayResult.ping < 50) return 'good';
    if (displayResult.download >= 10) return 'fair';
    return 'poor';
  };

  const getResultText = () => {
    if (!displayResult) return '';
    return `🚀 ${t('brandName')} ${t('brandTag')} — ${t('testComplete')}\n↓ ${t('download')}: ${displayResult.download} Mbps\n↑ ${t('upload')}: ${displayResult.upload} Mbps\n📶 ${t('ping')}: ${displayResult.ping}ms | ${t('jitter')}: ${displayResult.jitter}ms\n🌐 ISP: ${displayResult.client.isp}\n🖥️ ${t('testServer')}: ${displayResult.server.name}`;
  };

  const navLinks = [
    { to: '/', label: t('navHome') },
    { to: '/methodology', label: t('navMethodology') },
    { to: '/privacy', label: t('navPrivacy') },
  ];

  const headerActions = (
    <>
      <LanguageSwitcher />
      <button
        onClick={() => navigate('/settings')}
        aria-label={t('settings')}
        className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-all duration-200 group"
      >
        <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
      </button>
      <button
        onClick={() => setShowScheduled(true)}
        aria-label={t('scheduledTests')}
        className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-all duration-200 group"
      >
        <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
      </button>
      <ThemeToggle />
      <button
        onClick={() => setHistoryOpen(true)}
        aria-label={t('history')}
        className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-all duration-200 group"
      >
        <History className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
      </button>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background bg-gradient-mesh transition-colors duration-500 overflow-x-hidden">
      <CelebrationEffect trigger={showCelebration} quality={getQuality()} />

      {/* ================= Header ================= */}
      <header className="sticky top-0 z-40 border-b border-border/40 backdrop-blur-md bg-background/85">
        <div className="section-shell flex items-center justify-between gap-2 py-2.5 sm:py-3">
          <Link to="/" className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring outline-none" aria-label={t('brandName')}>
            <Logo className="h-7 sm:h-8" />
            <span className="hidden md:inline-flex px-2 py-0.5 text-[10px] font-bold tracking-widest bg-gradient-primary text-primary-foreground rounded">
              {t('brandTag')}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/70 rounded-lg transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            {headerActions}
            {/* Mobile menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  className="md:hidden p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-colors"
                  aria-label={t('openMenu')}
                >
                  <Menu className="w-5 h-5 text-foreground" />
                </button>
              </SheetTrigger>
              <SheetContent side={isRTL ? 'left' : 'right'} className="w-72">
                <SheetHeader>
                  <SheetTitle className="flex items-center">
                    <Logo className="h-7" />
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 px-3 mt-2" aria-label="Mobile">
                  {navLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-3 text-sm font-semibold rounded-xl hover:bg-muted/70 transition-colors"
                    >
                      {link.label}
                      <ArrowRight className="w-4 h-4 text-muted-foreground rtl:rotate-180" />
                    </Link>
                  ))}
                  <div className="my-2 h-px bg-border" />
                  <a
                    href={OFFICIAL_SITE} target="_blank" rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-3 text-sm font-medium text-muted-foreground rounded-xl hover:bg-muted/70 transition-colors"
                  >
                    {t('footerOfficialSite')}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </a>
                  <a
                    href={BOOK_CONNECTION} target="_blank" rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-3 text-sm font-medium text-muted-foreground rounded-xl hover:bg-muted/70 transition-colors"
                  >
                    {t('footerBookConnection')}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </a>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* ================= Main ================= */}
      <main className="relative z-10 flex-1">
        {/* Hero + test console */}
        <section className="section-shell flex flex-col items-center pt-8 pb-10 sm:pt-12 sm:pb-14 text-center">
          {/* Decorative grid backdrop */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-grid" aria-hidden="true" />

          <AnimatePresence mode="wait">
            {/* ---------- Idle ---------- */}
            {progress.phase === 'idle' && !showResults && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="flex flex-col items-center w-full"
              >
                <motion.span
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="kicker bg-card/70 backdrop-blur-sm border border-accent/25 rounded-full px-4 py-1.5 shadow-sm"
                >
                  <Signal className="w-3.5 h-3.5" />
                  {t('heroKicker')}
                </motion.span>

                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 }}
                  className="mt-4 sm:mt-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-balance"
                >
                  {t('heroTitle1')}{' '}
                  <span className="text-gradient-primary">{t('heroTitle2')}</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.16 }}
                  className="mt-3 sm:mt-4 max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed"
                >
                  {t('heroSubtitle')}
                </motion.p>

                {/* GO button */}
                <div className="relative mt-8 sm:mt-10 mb-2">
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                    <motion.div
                      className="w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] rounded-full border border-primary/10"
                      animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.5, 0.3] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                  </div>

                  <motion.button
                    onClick={() => { runTest(); }}
                    className="relative w-44 h-44 sm:w-60 sm:h-60 rounded-full bg-gradient-primary text-primary-foreground flex flex-col items-center justify-center glow-primary transition-all duration-300 overflow-hidden"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    aria-label={t('startTest')}
                  >
                    {/* Compositor-only glow pulse (opacity on a dedicated layer) */}
                    <span className="glow-halo" aria-hidden="true" />
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-primary-foreground/30"
                      animate={{ scale: [1, 1.3], opacity: [0.6, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    />
                    <motion.div
                      className="absolute w-2 h-2 bg-primary-foreground rounded-full"
                      style={{ top: '50%', left: '50%', marginTop: '-4px', marginLeft: '-4px' }}
                      animate={{
                        rotate: 360,
                        x: [0, 80, 0, -80, 0],
                        y: [-80, 0, 80, 0, -80],
                      }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                    />
                    <Gauge className="w-9 h-9 sm:w-11 sm:h-11 mb-2 opacity-90 relative z-10" />
                    <span className={cn('font-extrabold tracking-tighter relative z-10', isRTL ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-6xl')}>{t('goButton')}</span>
                    <span className="text-xs sm:text-sm font-medium opacity-80 mt-1 relative z-10">{t('startTest')}</span>
                  </motion.button>
                </div>
                <p className="text-[10px] text-muted-foreground/70 mb-2">{t('pressSpaceToStart')}</p>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-xs text-muted-foreground/80"
                >
                  {t('heroNote')}
                </motion.p>

                <motion.div
                  className="mt-6 sm:mt-8 flex flex-wrap justify-center gap-2 sm:gap-3 max-w-md"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {[
                    { icon: Globe, label: t('multiServer'), color: 'text-speed-download' },
                    { icon: TrendingUp, label: t('liveGraph'), color: 'text-speed-upload' },
                    { icon: ShieldCheck, label: t('accurate'), color: 'text-speed-ping' },
                  ].map((badge, i) => (
                    <motion.div
                      key={badge.label}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.1 }}
                      className="feature-badge"
                    >
                      <badge.icon className={cn('w-3.5 h-3.5 sm:w-4 sm:h-4', badge.color)} />
                      <span className="text-[10px] sm:text-xs font-medium text-foreground">{badge.label}</span>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            )}

            {/* ---------- Testing ---------- */}
            {isRunning && (
              <motion.div
                key="testing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center w-full max-w-md px-2"
              >
                <motion.div className="flex items-center gap-2 mb-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className={cn('w-5 h-5', getPhaseColor())}
                  >
                    {progress.phase === 'download' && <ArrowDown className="w-5 h-5" />}
                    {progress.phase === 'upload' && <ArrowUp className="w-5 h-5" />}
                    {progress.phase === 'ping' && <Activity className="w-5 h-5" />}
                    {progress.phase === 'connecting' && <Wifi className="w-5 h-5" />}
                  </motion.div>
                  <span className="text-xs sm:text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    {getPhaseLabel()}
                  </span>
                </motion.div>

                <div className="relative mb-4">
                  <div className={cn('absolute inset-0 blur-3xl opacity-20 rounded-full bg-gradient-to-r', getPhaseGradient())} />
                  <div className="relative flex items-baseline justify-center gap-2">
                    <span
                      className={cn('font-mono text-6xl sm:text-8xl font-bold tabular-nums', getPhaseColor())}
                    >
                      {progress.phase === 'ping'
                        ? Math.round(progress.currentSpeed)
                        : formatSpeed(progress.currentSpeed)
                      }
                    </span>
                    <span className="text-lg sm:text-2xl text-muted-foreground font-medium">
                      {progress.phase === 'ping' ? 'ms' : 'Mbps'}
                    </span>
                  </div>
                </div>

                {(progress.phase === 'download' || progress.phase === 'upload') && liveData && (
                  <Suspense fallback={<div className="w-full h-32 sm:h-40 bg-card/50 border border-border/50 rounded-xl mb-4 animate-pulse" />}>
                    <LiveSpeedGraph
                      data={progress.phase === 'download' ? liveData.downloadData : liveData.uploadData}
                      currentSpeed={progress.currentSpeed}
                      phase={progress.phase}
                      className="mb-4"
                    />
                  </Suspense>
                )}

                {/* Phase stepper: Ping → Download → Upload (memoized —
                    re-renders only on phase change, never on speed ticks) */}
                <PhaseStepper phase={progress.phase} labels={[t('ping'), t('download'), t('upload')]} />

                <div className="w-full max-w-sm h-2 sm:h-3 bg-muted/50 rounded-full overflow-hidden mb-6 backdrop-blur-sm">
                  <motion.div
                    className={cn('h-full rounded-full bg-gradient-to-r', getPhaseGradient())}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress.progress}%` }}
                    transition={{ ease: 'linear' }}
                  />
                </div>

                <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6 sm:mb-8 flex-wrap">
                  {progress.ping !== undefined && (
                    <MetricChip
                      icon={<Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-speed-ping" />}
                      value={String(progress.ping)}
                      unit="ms"
                      color="text-speed-ping"
                      border="border-speed-ping/30"
                    />
                  )}
                  {progress.download !== undefined && (
                    <MetricChip
                      icon={<ArrowDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-speed-download" />}
                      value={formatSpeed(progress.download)}
                      unit="Mbps"
                      color="text-speed-download"
                      border="border-speed-download/30"
                    />
                  )}
                </div>

                <motion.button
                  onClick={handleStopTest}
                  className="flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-card border border-border text-muted-foreground text-sm font-semibold hover:bg-destructive/10 hover:border-destructive/50 hover:text-destructive transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Square className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                  {t('stopTest')}
                </motion.button>
              </motion.div>
            )}

            {/* ---------- Results ---------- */}
            {showResults && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="w-full max-w-lg px-2 text-start"
              >
                <div ref={resultsRef} className="bg-card/90 backdrop-blur-xl border border-border/50 p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl">
                  <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                      <span className="font-semibold text-xs sm:text-sm">{t('testComplete')}</span>
                    </div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">
                      {new Date(displayResult.timestamp).toLocaleTimeString()}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="relative p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-speed-download/5 border border-speed-download/20">
                      <div className={cn('absolute top-2 sm:top-3', isRTL ? 'left-2 sm:left-3' : 'right-2 sm:right-3')}>
                        <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5 text-speed-download" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-semibold text-speed-download uppercase tracking-wider">{t('download')}</span>
                        <span title={t('tipDownload')} className="inline-flex align-middle ms-1 cursor-help"><Info className="w-3 h-3 text-muted-foreground/60" aria-hidden="true" /></span>
                      <div className="mt-1 sm:mt-2 flex items-baseline gap-1">
                        <span className="font-mono text-2xl sm:text-4xl font-bold text-speed-download">
                          {formatSpeed(displayResult.download)}
                        </span>
                        <span className="text-[10px] sm:text-sm text-muted-foreground">Mbps</span>
                      </div>
                    </div>

                    <div className="relative p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-speed-upload/5 border border-speed-upload/20">
                      <div className={cn('absolute top-2 sm:top-3', isRTL ? 'left-2 sm:left-3' : 'right-2 sm:right-3')}>
                        <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 text-speed-upload" />
                      </div>
                      <span className="text-[10px] sm:text-xs font-semibold text-speed-upload uppercase tracking-wider">{t('upload')}</span>
                        <span title={t('tipUpload')} className="inline-flex align-middle ms-1 cursor-help"><Info className="w-3 h-3 text-muted-foreground/60" aria-hidden="true" /></span>
                      <div className="mt-1 sm:mt-2 flex items-baseline gap-1">
                        <span className="font-mono text-2xl sm:text-4xl font-bold text-speed-upload">
                          {formatSpeed(displayResult.upload)}
                        </span>
                        <span className="text-[10px] sm:text-sm text-muted-foreground">Mbps</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 sm:mb-6">
                    <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-muted/30 border border-border/50">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-speed-ping/10 flex items-center justify-center">
                        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-speed-ping" />
                      </div>
                      <div>
                        <span className="font-mono text-base sm:text-xl font-bold text-speed-ping">{displayResult.ping}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground ms-1">ms</span>
                        <p className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{t('ping')} <span title={t('tipPing')} className="inline-flex align-middle cursor-help"><Info className="w-2.5 h-2.5 text-muted-foreground/60" aria-hidden="true" /></span></p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-muted/30 border border-border/50">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-speed-jitter/10 flex items-center justify-center">
                        <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-speed-jitter" />
                      </div>
                      <div>
                        <span className="font-mono text-base sm:text-xl font-bold text-speed-jitter">{displayResult.jitter}</span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground ms-1">ms</span>
                        <p className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{t('jitter')} <span title={t('tipJitter')} className="inline-flex align-middle cursor-help"><Info className="w-2.5 h-2.5 text-muted-foreground/60" aria-hidden="true" /></span></p>
                      </div>
                    </div>
                  </div>

                  {previousResult && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-4 text-[10px] sm:text-xs">
                      <span className="text-muted-foreground">{t('vsPreviousTest')}:</span>
                      {([
                        { label: t('download'), now: displayResult.download, prev: previousResult.download, goodWhenUp: true },
                        { label: t('upload'), now: displayResult.upload, prev: previousResult.upload, goodWhenUp: true },
                        { label: t('ping'), now: displayResult.ping, prev: previousResult.ping, goodWhenUp: false },
                      ]).map((m) => {
                        const pct = m.prev > 0 ? Math.round(((m.now - m.prev) / m.prev) * 100) : null;
                        const improved = pct !== null && (m.goodWhenUp ? pct > 0 : pct < 0);
                        const worse = pct !== null && (m.goodWhenUp ? pct < 0 : pct > 0);
                        return (
                          <span
                            key={m.label}
                            className={cn(
                              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border bg-card/60 font-mono',
                              improved ? 'border-emerald-500/40 text-emerald-500'
                              : worse ? 'border-destructive/40 text-destructive'
                              : 'border-border text-muted-foreground'
                            )}
                          >
                            {m.label}
                            {pct !== null && (
                              <>
                                {pct > 0 ? <TrendingUp className="w-3 h-3" /> : pct < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                                {pct > 0 ? '+' : ''}{pct}%
                              </>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="mb-4 sm:mb-6">
                    <QualityRating
                      download={displayResult.download}
                      upload={displayResult.upload}
                      ping={displayResult.ping}
                      jitter={displayResult.jitter}
                    />

                    <NetworkScoreGauge
                      download={displayResult.download}
                      upload={displayResult.upload}
                      ping={displayResult.ping}
                      jitter={displayResult.jitter}
                      className="mt-4"
                    />

                    <LocalContextCard
                      download={displayResult.download}
                      countryCode={displayResult.client.country}
                      className="mt-4"
                    />
                  </div>

                  <motion.button
                    onClick={() => setShowComparison(!showComparison)}
                    className="w-full mb-3 sm:mb-4 flex items-center justify-between p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-muted/30 border border-border/50 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                      <span className="text-xs sm:text-sm font-medium">{t('whatCanYouDo')}</span>
                    </div>
                    <motion.div animate={{ rotate: showComparison ? 180 : 0 }}>
                      <ArrowDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
                    </motion.div>
                  </motion.button>

                  <AnimatePresence>
                    {showComparison && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden mb-3 sm:mb-4"
                      >
                        <SpeedComparison downloadSpeed={displayResult.download} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mb-3 sm:mb-4">
                    <NetworkProvider
                      isp={displayResult.client.isp}
                      location={displayResult.server.location}
                      ip={displayResult.client.ip}
                      connectionType={displayResult.connectionType}
                      hideIp={settings.hideIp}
                    />
                  </div>

                  <StabilityMonitor isActive={false} className="mb-3 sm:mb-4" />

                  <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Server className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider font-semibold">{t('testServer')}</p>
                        <p className="text-xs sm:text-sm font-semibold text-foreground">{displayResult.server.name}</p>
                      </div>
                    </div>
                    {displayResult.server.location && (
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-muted-foreground ms-9 sm:ms-10">
                        <span>📍</span>
                        <span>{displayResult.server.location}</span>
                      </div>
                    )}
                  </div>

                  <Suspense fallback={<div className="mt-3 h-24 rounded-2xl bg-muted/30 animate-pulse" />}>
                    <AiInsights
                      result={displayResult}
                      grade={resultGrade?.grade ?? ''}
                      score={resultScore}
                    />
                  </Suspense>
                </div>

                <div className="flex flex-col gap-2 sm:gap-3 mt-4 sm:mt-6">
                  <motion.button
                    onClick={() => { runTest(); }}
                    className="w-full py-3 sm:py-4 rounded-xl sm:rounded-2xl btn-primary flex items-center justify-center gap-2 text-sm sm:text-base"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t('testAgain')}
                  </motion.button>
                  <p className="text-center text-[10px] text-muted-foreground/70 mt-1">{t('pressRToRetest')}</p>
                  <Suspense fallback={<div className="w-full py-3 rounded-2xl border border-border bg-card/50 flex items-center justify-center text-sm text-muted-foreground">…</div>}>
                    <ShareButton
                      targetRef={resultsRef as React.RefObject<HTMLDivElement>}
                      resultText={getResultText()}
                    />
                  </Suspense>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ================= Info sections (hidden while measuring) ================= */}
        {!isRunning && (
          <>
            {/* Features */}
            <section className="cv-auto section-shell py-10 sm:py-16" aria-labelledby="features-title">
              <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
                <span className="kicker">{t('featuresKicker')}</span>
                <h2 id="features-title" className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">
                  {t('featuresTitle')}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground">{t('featuresSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {[
                  { icon: Globe, color: 'text-speed-download', bg: 'bg-speed-download/10', title: t('feature1Title'), desc: t('feature1Desc') },
                  { icon: ArrowDownUp, color: 'text-speed-upload', bg: 'bg-speed-upload/10', title: t('feature2Title'), desc: t('feature2Desc') },
                  { icon: Activity, color: 'text-speed-ping', bg: 'bg-speed-ping/10', title: t('feature3Title'), desc: t('feature3Desc') },
                  { icon: ShieldCheck, color: 'text-primary', bg: 'bg-primary/10', title: t('feature4Title'), desc: t('feature4Desc') },
                  { icon: Gauge, color: 'text-speed-jitter', bg: 'bg-speed-jitter/10', title: t('feature5Title'), desc: t('feature5Desc') },
                  { icon: Share2, color: 'text-accent', bg: 'bg-accent/10', title: t('feature6Title'), desc: t('feature6Desc') },
                ].map((f, i) => (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ delay: (i % 3) * 0.08, duration: 0.4 }}
                    className="card-elevated-hover p-5 sm:p-6"
                  >
                    <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center mb-4', f.bg)}>
                      <f.icon className={cn('w-5 h-5', f.color)} />
                    </div>
                    <h3 className="font-bold text-base sm:text-lg mb-1.5">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* How it works */}
            <section className="cv-auto py-10 sm:py-16" aria-labelledby="steps-title">
              <div className="section-shell">
                <div className="panel-navy relative overflow-hidden rounded-3xl border border-white/10 px-5 py-10 sm:px-10 sm:py-14">
                  <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" aria-hidden="true" />
                  <div className="relative">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                      <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-gemnet-cyan">
                        <Zap className="w-3.5 h-3.5" />
                        {t('stepsKicker')}
                      </span>
                      <h2 id="steps-title" className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                        {t('stepsTitle')}
                      </h2>
                    </div>
                    <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-6">
                      {[
                        { icon: MousePointerClick, title: t('step1Title'), desc: t('step1Desc') },
                        { icon: FileSearch, title: t('step2Title'), desc: t('step2Desc') },
                        { icon: BarChart3, title: t('step3Title'), desc: t('step3Desc') },
                      ].map((s, i) => (
                        <motion.li
                          key={s.title}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.12, duration: 0.4 }}
                          className="relative flex flex-col items-center text-center"
                        >
                          <div className="relative mb-4">
                            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-center">
                              <s.icon className="w-7 h-7 text-gemnet-cyan" />
                            </div>
                            <span className="absolute -top-2 -end-2 w-7 h-7 rounded-full bg-gemnet-cyan text-[13px] font-extrabold text-[#061033] flex items-center justify-center">
                              {i + 1}
                            </span>
                          </div>
                          <h3 className="font-bold text-white text-base sm:text-lg mb-1.5">{s.title}</h3>
                          <p className="text-sm text-white/65 leading-relaxed max-w-[26ch] sm:max-w-none">{s.desc}</p>
                        </motion.li>
                      ))}
                    </ol>
                    <p className="mt-10 text-center text-sm font-medium text-white/60">{t('stepsCta')}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* FAQ */}
            <section className="cv-auto section-shell py-10 sm:py-16" aria-labelledby="faq-title">
              <div className="max-w-3xl mx-auto">
                <div className="text-center mb-8 sm:mb-10">
                  <span className="kicker">{t('faqKicker')}</span>
                  <h2 id="faq-title" className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight">
                    {t('faqTitle')}
                  </h2>
                </div>
                <Accordion type="single" collapsible className="card-elevated px-4 sm:px-6">
                  {[
                    { q: t('faq1Q'), a: t('faq1A') },
                    { q: t('faq2Q'), a: t('faq2A') },
                    { q: t('faq3Q'), a: t('faq3A') },
                    { q: t('faq4Q'), a: t('faq4A') },
                    { q: t('faq5Q'), a: t('faq5A') },
                  ].map((item, i) => (
                    <AccordionItem value={`item-${i}`} className={i === 0 ? 'border-b' : i === 4 ? 'border-b-0' : 'border-b'}>
                      <AccordionTrigger className="text-start text-sm sm:text-base font-semibold py-4 hover:no-underline">
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed pb-4">
                        {item.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </section>

            {/* CTA */}
            <section className="cv-auto section-shell pb-12 sm:pb-20" aria-labelledby="cta-title">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="panel-navy relative overflow-hidden rounded-3xl border border-white/10 px-6 py-10 sm:px-12 sm:py-14 text-center"
              >
                <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" aria-hidden="true" />
                <div className="relative flex flex-col items-center">
                  <img src="/gemnet-logo-white.png" alt="Gemnet" className="h-10 sm:h-12 w-auto mb-5" width={462} height={104} loading="lazy" />
                  <h2 id="cta-title" className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white max-w-xl text-balance">
                    {t('ctaTitle')}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm sm:text-base text-white/70 leading-relaxed">
                    {t('ctaSubtitle')}
                  </p>
                  <div className="mt-7 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                    <a
                      href={BOOK_CONNECTION}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gemnet-cyan text-[#061033] font-bold text-sm sm:text-base hover:brightness-110 transition-all shadow-lg shadow-cyan-500/25"
                    >
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      {t('ctaPrimary')}
                    </a>
                    <a
                      href={OFFICIAL_SITE}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 text-white font-semibold text-sm sm:text-base hover:bg-white/10 transition-colors"
                    >
                      {t('ctaSecondary')}
                    </a>
                  </div>
                  <a
                    href="tel:+92224177777"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-mono font-semibold text-gemnet-cyan hover:brightness-110 transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    {t('ctaPhone')}
                  </a>
                </div>
              </motion.div>
            </section>
          </>
        )}
      </main>

      {/* ================= Footer ================= */}
      <footer className="relative z-10 panel-navy border-t border-white/10">
        <div className="section-shell py-10 sm:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <img src="/gemnet-logo-white.png" alt="Gemnet Enterprise Solutions" className="h-9 w-auto" width={462} height={104} loading="lazy" />
              <p className="mt-4 text-sm text-white/60 leading-relaxed max-w-xs">
                {t('footerAbout')}
              </p>
            </div>

            {/* Product */}
            <nav aria-label={t('footerProduct')}>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/80 mb-4">{t('footerProduct')}</h3>
              <ul className="space-y-2.5">
                <li><Link to="/" className="footer-link">{t('navHome')}</Link></li>
                <li><Link to="/methodology" className="footer-link">{t('navMethodology')}</Link></li>
                <li><Link to="/privacy" className="footer-link">{t('navPrivacy')}</Link></li>
                <li><Link to="/settings" className="footer-link">{t('settings')}</Link></li>
              </ul>
            </nav>

            {/* Company */}
            <nav aria-label={t('footerCompany')}>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/80 mb-4">{t('footerCompany')}</h3>
              <ul className="space-y-2.5">
                <li><a href={OFFICIAL_SITE} target="_blank" rel="noopener noreferrer" className="footer-link">{t('footerOfficialSite')}</a></li>
                <li><a href={USERS_PORTAL} target="_blank" rel="noopener noreferrer" className="footer-link">{t('footerUsersPortal')}</a></li>
                <li><a href={BOOK_CONNECTION} target="_blank" rel="noopener noreferrer" className="footer-link">{t('footerBookConnection')}</a></li>
              </ul>
            </nav>

            {/* Contact */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white/80 mb-4">{t('footerContact')}</h3>
              <ul className="space-y-2.5 text-sm text-white/60">
                <li>
                  <a href="tel:+92224177777" className="flex items-center gap-2 hover:text-white transition-colors font-mono" dir="ltr">
                    <Phone className="w-3.5 h-3.5 text-gemnet-cyan" />
                    022-4177777
                  </a>
                </li>
                <li>
                  <a href="mailto:info@ges.net.pk" className="flex items-center gap-2 hover:text-white transition-colors">
                    <Globe className="w-3.5 h-3.5 text-gemnet-cyan" />
                    info@ges.net.pk
                  </a>
                </li>
                <li className="flex items-start gap-2 leading-relaxed">
                  <Server className="w-3.5 h-3.5 text-gemnet-cyan mt-1 flex-shrink-0" />
                  <span>{t('footerAddress')}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-white/45 text-center sm:text-start">
              © {new Date().getFullYear()} Gemnet Enterprise Solutions (Pvt.) Ltd. {t('footerRights')}
            </p>
            <p className="text-[11px] text-white/35 text-center sm:text-end max-w-md">
              {t('footerDisclaimer')}
            </p>
          </div>
        </div>
      </footer>

      {/* ================= Overlays & dialogs (unchanged functionality) ================= */}
      <TestHistory
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelectResult={(res) => {
          setSelectedResult(res);
          setHistoryOpen(false);
        }}
      />

      <ConfirmDialog
        isOpen={showStopConfirm}
        onClose={() => setShowStopConfirm(false)}
        onConfirm={confirmStopTest}
        title={t('stopTitle')}
        message={t('stopMessage')}
        confirmText={t('stopConfirm')}
        cancelText={t('stopCancel')}
        variant="warning"
      />

      <ScheduledTest
        isOpen={showScheduled}
        onClose={() => setShowScheduled(false)}
        onStartTest={startTest}
      />

      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {/* Ambient particles: hidden in lite mode AND while measuring so the
          test UI gets every bit of headroom on mid-range devices */}
      {!settings.liteMode && !isRunning && <FloatingParticles />}

      {/* Screen-reader only live region for test phase announcements */}
      <span className="sr-only" aria-live="polite">{getPhaseLabel()}</span>
    </div>
  );
}
