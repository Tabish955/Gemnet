import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import { cn } from '@/lib/utils';
import { getEndpointConfig } from '@/config/endpoints';

interface StabilityData {
  timestamp: number;
  latency: number;
  packetLoss: boolean;
}

interface StabilityMonitorProps {
  isActive: boolean;
  className?: string;
}

const QUALITY_LABEL: Record<'excellent' | 'good' | 'fair' | 'poor', TranslationKey> = {
  excellent: 'stabilityExcellent',
  good: 'stabilityGood',
  fair: 'stabilityFair',
  poor: 'stabilityPoor',
};

export function StabilityMonitor({ isActive, className }: StabilityMonitorProps) {
  const { t } = useLanguage();
  const [history, setHistory] = useState<StabilityData[]>([]);
  const [currentLatency, setCurrentLatency] = useState<number | null>(null);
  const [packetLossCount, setPacketLossCount] = useState(0);
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'fair' | 'poor'>('excellent');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxDataPoints = 30;

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const measureLatency = async () => {
      const start = performance.now();
      try {
        // Resolve the measurement API from environment variables
        const { speedTestApi } = getEndpointConfig();
        // Use a small fetch to measure latency
        await fetch(`${speedTestApi}/__down?bytes=0`, {
          method: 'HEAD',
          cache: 'no-store',
          mode: 'cors',
        });
        const latency = Math.round(performance.now() - start);
        const data: StabilityData = {
          timestamp: Date.now(),
          latency,
          packetLoss: false,
        };
        
        setCurrentLatency(latency);
        setHistory(prev => [...prev.slice(-(maxDataPoints - 1)), data]);
      } catch {
        const data: StabilityData = {
          timestamp: Date.now(),
          latency: 0,
          packetLoss: true,
        };
        setPacketLossCount(prev => prev + 1);
        setHistory(prev => [...prev.slice(-(maxDataPoints - 1)), data]);
      }
    };

    measureLatency();
    intervalRef.current = setInterval(measureLatency, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive]);

  // Calculate connection quality
  useEffect(() => {
    if (history.length < 5) return;
    
    const recentHistory = history.slice(-10);
    const avgLatency = recentHistory.reduce((sum, d) => sum + d.latency, 0) / recentHistory.length;
    const lossRate = recentHistory.filter(d => d.packetLoss).length / recentHistory.length;
    const jitter = calculateJitter(recentHistory);
    
    if (lossRate > 0.1 || avgLatency > 200 || jitter > 50) {
      setConnectionQuality('poor');
    } else if (lossRate > 0.05 || avgLatency > 100 || jitter > 25) {
      setConnectionQuality('fair');
    } else if (avgLatency > 50 || jitter > 10) {
      setConnectionQuality('good');
    } else {
      setConnectionQuality('excellent');
    }
  }, [history]);

  const calculateJitter = (data: StabilityData[]): number => {
    if (data.length < 2) return 0;
    const validData = data.filter(d => !d.packetLoss);
    if (validData.length < 2) return 0;
    
    let totalDiff = 0;
    for (let i = 1; i < validData.length; i++) {
      totalDiff += Math.abs(validData[i].latency - validData[i - 1].latency);
    }
    return totalDiff / (validData.length - 1);
  };

  const getQualityConfig = () => {
    switch (connectionQuality) {
      case 'excellent':
        return { color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', icon: Wifi };
      case 'good':
        return { color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500/30', icon: Wifi };
      case 'fair':
        return { color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/30', icon: AlertTriangle };
      case 'poor':
        return { color: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500/30', icon: WifiOff };
    }
  };

  const config = getQualityConfig();
  const QualityIcon = config.icon;

  // Calculate chart dimensions
  const chartHeight = 60;
  const chartWidth = 200;
  const maxLatency = Math.max(...history.map(d => d.latency), 100);
  
  const getPath = () => {
    if (history.length < 2) return '';
    
    const points = history.map((d, i) => {
      const x = (i / (maxDataPoints - 1)) * chartWidth;
      const y = d.packetLoss ? chartHeight : chartHeight - (d.latency / maxLatency) * (chartHeight - 10);
      return `${x},${y}`;
    });
    
    return `M ${points.join(' L ')}`;
  };

  const totalPackets = history.length;
  const lossPercentage = totalPackets > 0 ? ((packetLossCount / totalPackets) * 100).toFixed(1) : '0.0';

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={cn(
          "p-4 rounded-2xl border backdrop-blur-sm",
          config.bg,
          config.border,
          className
        )}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className={cn("w-4 h-4", config.color)} />
            <span className="text-sm font-medium text-foreground">{t('stabilityTitle')}</span>
          </div>
          <div className="flex items-center gap-2">
            <QualityIcon className={cn("w-4 h-4", config.color)} />
            <span className={cn("text-xs font-semibold uppercase", config.color)}>
              {t(QUALITY_LABEL[connectionQuality])}
            </span>
          </div>
        </div>

        {/* Real-time chart */}
        <div className="relative h-[60px] mb-3">
          <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
            {/* Grid lines */}
            <line x1="0" y1={chartHeight / 2} x2={chartWidth} y2={chartHeight / 2} stroke="currentColor" strokeOpacity="0.1" />
            <line x1="0" y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="currentColor" strokeOpacity="0.2" />
            
            {/* Latency line */}
            <motion.path
              d={getPath()}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={config.color}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3 }}
            />
            
            {/* Packet loss indicators */}
            {history.map((d, i) => d.packetLoss && (
              <circle
                key={i}
                cx={(i / (maxDataPoints - 1)) * chartWidth}
                cy={chartHeight / 2}
                r="3"
                className="fill-red-500"
              />
            ))}
          </svg>
          
          {/* Current latency indicator */}
          {currentLatency !== null && (
            <motion.div
              className={cn("absolute right-0 top-0 text-xs font-mono", config.color)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {currentLatency}ms
            </motion.div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 rounded-lg bg-background/50">
            <div className="text-[10px] uppercase text-muted-foreground">{t('ping')}</div>
            <div className={cn("text-sm font-mono font-bold", config.color)}>
              {currentLatency ?? '--'}ms
            </div>
          </div>
          <div className="p-2 rounded-lg bg-background/50">
            <div className="text-[10px] uppercase text-muted-foreground">{t('jitter')}</div>
            <div className={cn("text-sm font-mono font-bold", config.color)}>
              {calculateJitter(history.slice(-10)).toFixed(1)}ms
            </div>
          </div>
          <div className="p-2 rounded-lg bg-background/50">
            <div className="text-[10px] uppercase text-muted-foreground">{t('stabilityPacketLoss')}</div>
            <div className={cn("text-sm font-mono font-bold", packetLossCount > 0 ? "text-red-400" : config.color)}>
              {lossPercentage}%
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
