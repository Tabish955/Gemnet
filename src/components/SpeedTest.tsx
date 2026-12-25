import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSpeedTest } from '@/hooks/useSpeedTest';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useConnectionType } from '@/hooks/useConnectionType';
import { useSettings } from '@/hooks/useSettings';
import { useLanguage } from '@/i18n/LanguageContext';
import type { SpeedTestResult, ConnectionType } from '@/types/speedtest';

import { TestHistory } from './TestHistory';
import { ThemeToggle } from './ThemeToggle';
import { QualityRating } from './QualityRating';
import { NetworkProvider } from './NetworkProvider';
import { ShareButton } from './ShareButton';
import { LiveSpeedGraph } from './LiveSpeedGraph';
import { CelebrationEffect } from './CelebrationEffect';
import { SpeedComparison } from './SpeedComparison';
import { ConfirmDialog } from './ConfirmDialog';
import { ScheduledTest } from './ScheduledTest';
import { SettingsPanel } from './SettingsPanel';
import { FloatingParticles } from './FloatingParticles';
import { StabilityMonitor } from './StabilityMonitor';
import { NetworkScoreGauge } from './NetworkScoreGauge';
import { LanguageSwitcher } from './LanguageSwitcher';
import { 
  History, Wifi, Square, ArrowDown, ArrowUp, Clock, Activity, 
  RotateCcw, Zap, Globe, Settings, Sparkles, TrendingUp,
  Signal, Gauge, Shield, Timer, Cable
} from 'lucide-react';
import { cn } from '@/lib/utils';

const getConnectionLabel = (type: ConnectionType): string => {
  switch (type) {
    case 'wifi': return 'WiFi';
    case '5g': return '5G';
    case '4g': return '4G LTE';
    case '3g': return '3G';
    case '2g': return '2G';
    case 'ethernet': return 'Ethernet';
    default: return 'Unknown';
  }
};

const ConnectionIcon = ({ type }: { type: ConnectionType }) => {
  switch (type) {
    case 'wifi':
      return <Wifi className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
    case 'ethernet':
      return <Cable className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
    default:
      return <Signal className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  }
};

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
  const resultsRef = useRef<HTMLDivElement>(null);
  const prevPhaseRef = useRef(progress.phase);
  
  const displayResult = selectedResult || result;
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

  const handleReset = () => {
    setSelectedResult(null);
    setShowComparison(false);
    resetTest();
  };

  const handleStartNew = () => {
    setSelectedResult(null);
    setShowComparison(false);
    resetTest();
    startTest();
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
    return `🚀 Speed Test Results\n↓ ${t('download')}: ${displayResult.download} Mbps\n↑ ${t('upload')}: ${displayResult.upload} Mbps\n📶 ${t('ping')}: ${displayResult.ping}ms | ${t('jitter')}: ${displayResult.jitter}ms\n🌐 ISP: ${displayResult.client.isp}\n🖥️ Server: ${displayResult.server.name}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background bg-gradient-mesh transition-colors duration-500 overflow-x-hidden">
      <CelebrationEffect trigger={showCelebration} quality={getQuality()} />

      {/* Header */}
      <header className="relative flex items-center justify-between px-3 sm:px-5 py-3 sm:py-4 border-b border-border/30 backdrop-blur-sm bg-background/80">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-primary rounded-lg sm:rounded-xl blur-lg opacity-50" />
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-primary flex items-center justify-center">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-foreground text-sm sm:text-lg tracking-tight">{t('brandName')}</span>
              <span className="px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[10px] font-bold bg-gradient-primary text-primary-foreground rounded">{t('brandTag')}</span>
            </div>
            <span className="text-[10px] sm:text-xs text-muted-foreground block -mt-0.5 hidden sm:block">{t('brandSubtitle')}</span>
          </div>
        </div>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <LanguageSwitcher />
          <button
            onClick={() => navigate('/settings')}
            className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-all duration-200 group"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </button>
          <button
            onClick={() => setShowScheduled(true)}
            className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-all duration-200 group"
          >
            <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </button>
          <ThemeToggle />
          <button
            onClick={() => setHistoryOpen(true)}
            className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-all duration-200 group"
          >
            <History className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-5 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          {/* Idle State */}
          {progress.phase === 'idle' && !showResults && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex flex-col items-center"
            >
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                <motion.div 
                  className="w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] rounded-full border border-primary/10"
                  animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.5, 0.3] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
              </div>
              
              <motion.button
                onClick={() => { startTest(); }}
                className="relative w-44 h-44 sm:w-64 sm:h-64 rounded-full bg-gradient-primary text-primary-foreground flex flex-col items-center justify-center glow-primary transition-all duration-300 overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-primary-foreground/30"
                  animate={{ scale: [1, 1.3], opacity: [0.6, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                />
                <motion.div
                  className="absolute inset-0 rounded-full border border-primary-foreground/20"
                  animate={{ scale: [1, 1.5], opacity: [0.4, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
                />
                <motion.div
                  className="absolute inset-0 rounded-full border border-primary-foreground/10"
                  animate={{ scale: [1, 1.7], opacity: [0.3, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeOut", delay: 1 }}
                />
                <motion.div
                  className="absolute w-2 h-2 bg-primary-foreground rounded-full"
                  style={{ top: '50%', left: '50%', marginTop: '-4px', marginLeft: '-4px' }}
                  animate={{ 
                    rotate: 360,
                    x: [0, 80, 0, -80, 0],
                    y: [-80, 0, 80, 0, -80],
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
                  }}
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", repeatDelay: 3 }}
                />
                <Gauge className="w-10 h-10 sm:w-12 sm:h-12 mb-2 opacity-90 relative z-10" />
                <span className={cn("font-bold tracking-tighter relative z-10", isRTL ? "text-3xl sm:text-5xl" : "text-4xl sm:text-6xl")}>{t('goButton')}</span>
                <span className="text-xs sm:text-sm font-medium opacity-80 mt-1 relative z-10">{t('startTest')}</span>
              </motion.button>

              <motion.div 
                className="mt-8 sm:mt-10 flex flex-wrap justify-center gap-2 sm:gap-3 max-w-xs sm:max-w-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {[
                  { icon: Signal, label: t('multiServer'), color: 'text-speed-download' },
                  { icon: TrendingUp, label: t('liveGraph'), color: 'text-speed-upload' },
                  { icon: Shield, label: t('accurate'), color: 'text-speed-ping' },
                ].map((badge, i) => (
                  <motion.div
                    key={badge.label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="feature-badge"
                  >
                    <badge.icon className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", badge.color)} />
                    <span className="text-[10px] sm:text-xs font-medium text-foreground">{badge.label}</span>
                  </motion.div>
                ))}
              </motion.div>
              
              <motion.div 
                className="mt-4 sm:mt-6 flex items-center gap-2 text-[10px] sm:text-xs text-muted-foreground/70"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>{t('poweredBy')}</span>
              </motion.div>
            </motion.div>
          )}

          {/* Testing State */}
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
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className={cn("w-5 h-5", getPhaseColor())}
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
                <div className={cn("absolute inset-0 blur-3xl opacity-20 rounded-full bg-gradient-to-r", getPhaseGradient())} />
                <div className="relative flex items-baseline justify-center gap-2">
                  <motion.span
                    key={progress.currentSpeed}
                    className={cn("font-mono text-6xl sm:text-9xl font-bold tabular-nums", getPhaseColor())}
                  >
                    {progress.phase === 'ping' 
                      ? Math.round(progress.currentSpeed)
                      : formatSpeed(progress.currentSpeed)
                    }
                  </motion.span>
                  <span className="text-lg sm:text-2xl text-muted-foreground font-medium">
                    {progress.phase === 'ping' ? 'ms' : 'Mbps'}
                  </span>
                </div>
              </div>

              {(progress.phase === 'download' || progress.phase === 'upload') && liveData && (
                <LiveSpeedGraph
                  data={progress.phase === 'download' ? liveData.downloadData : liveData.uploadData}
                  currentSpeed={progress.currentSpeed}
                  phase={progress.phase}
                  className="mb-4"
                />
              )}

              <div className="w-full max-w-sm h-2 sm:h-3 bg-muted/50 rounded-full overflow-hidden mb-6 backdrop-blur-sm">
                <motion.div
                  className={cn("h-full rounded-full bg-gradient-to-r", getPhaseGradient())}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.progress}%` }}
                  transition={{ ease: "linear" }}
                />
              </div>

              <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6 sm:mb-8 flex-wrap">
                {progress.ping !== undefined && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-card/80 backdrop-blur-sm border border-speed-ping/30 rounded-full"
                  >
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-speed-ping" />
                    <span className="font-mono text-xs sm:text-sm font-semibold text-speed-ping">{progress.ping}<span className="text-[10px] sm:text-xs text-muted-foreground ms-0.5">ms</span></span>
                  </motion.div>
                )}
                {progress.download !== undefined && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-card/80 backdrop-blur-sm border border-speed-download/30 rounded-full"
                  >
                    <ArrowDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-speed-download" />
                    <span className="font-mono text-xs sm:text-sm font-semibold text-speed-download">{formatSpeed(progress.download)}<span className="text-[10px] sm:text-xs text-muted-foreground ms-0.5">Mbps</span></span>
                  </motion.div>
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

          {/* Results State */}
          {showResults && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-full max-w-lg px-2"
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
                    <div className={cn("absolute top-2 sm:top-3", isRTL ? "left-2 sm:left-3" : "right-2 sm:right-3")}>
                      <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5 text-speed-download" />
                    </div>
                    <span className="text-[10px] sm:text-xs font-semibold text-speed-download uppercase tracking-wider">{t('download')}</span>
                    <div className="mt-1 sm:mt-2 flex items-baseline gap-1">
                      <span className="font-mono text-2xl sm:text-4xl font-bold text-speed-download">
                        {formatSpeed(displayResult.download)}
                      </span>
                      <span className="text-[10px] sm:text-sm text-muted-foreground">Mbps</span>
                    </div>
                  </div>

                  <div className="relative p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-speed-upload/5 border border-speed-upload/20">
                    <div className={cn("absolute top-2 sm:top-3", isRTL ? "left-2 sm:left-3" : "right-2 sm:right-3")}>
                      <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 text-speed-upload" />
                    </div>
                    <span className="text-[10px] sm:text-xs font-semibold text-speed-upload uppercase tracking-wider">{t('upload')}</span>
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
                      <p className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{t('ping')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-muted/30 border border-border/50">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-speed-jitter/10 flex items-center justify-center">
                      <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-speed-jitter" />
                    </div>
                    <div>
                      <span className="font-mono text-base sm:text-xl font-bold text-speed-jitter">{displayResult.jitter}</span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground ms-1">ms</span>
                      <p className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{t('jitter')}</p>
                    </div>
                  </div>
                </div>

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
                      <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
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
              </div>

              <div className="flex flex-col gap-2 sm:gap-3 mt-4 sm:mt-6">
                <motion.button
                  onClick={handleStartNew}
                  className="w-full py-3 sm:py-4 rounded-xl sm:rounded-2xl btn-primary flex items-center justify-center gap-2 text-sm sm:text-base"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <RotateCcw className="w-4 h-4" />
                  {t('testAgain')}
                </motion.button>
                <ShareButton 
                  targetRef={resultsRef as React.RefObject<HTMLDivElement>}
                  resultText={getResultText()}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="text-center py-3 sm:py-4 border-t border-border/30">
        <p className="text-[10px] sm:text-xs text-muted-foreground/70">
          {t('footerPowered')} <span className="text-foreground font-medium">{t('footerCloudflare')}</span> · {t('footerReliable')}
        </p>
      </footer>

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

      {!settings.liteMode && <FloatingParticles />}
    </div>
  );
}
