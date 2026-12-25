import { motion } from 'framer-motion';
import { Zap, Gauge, Signal, WifiOff, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QualityRatingProps {
  download: number;
  upload: number;
  ping: number;
  jitter: number;
}

type QualityLevel = 'excellent' | 'good' | 'fair' | 'poor';

interface QualityInfo {
  level: QualityLevel;
  label: string;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  Icon: typeof Zap;
}

function getQualityInfo(download: number, upload: number, ping: number, jitter: number): QualityInfo {
  // Scoring based on common speed test benchmarks
  let score = 0;
  
  // Download scoring (0-40 points)
  if (download >= 100) score += 40;
  else if (download >= 50) score += 35;
  else if (download >= 25) score += 28;
  else if (download >= 10) score += 20;
  else if (download >= 5) score += 12;
  else score += 5;
  
  // Upload scoring (0-25 points)
  if (upload >= 50) score += 25;
  else if (upload >= 20) score += 20;
  else if (upload >= 10) score += 15;
  else if (upload >= 5) score += 10;
  else score += 5;
  
  // Ping scoring (0-25 points)
  if (ping <= 10) score += 25;
  else if (ping <= 20) score += 22;
  else if (ping <= 50) score += 18;
  else if (ping <= 100) score += 12;
  else score += 5;
  
  // Jitter scoring (0-10 points)
  if (jitter <= 2) score += 10;
  else if (jitter <= 5) score += 8;
  else if (jitter <= 10) score += 6;
  else if (jitter <= 20) score += 4;
  else score += 2;

  if (score >= 85) {
    return {
      level: 'excellent',
      label: 'Excellent',
      description: 'Perfect for 4K streaming, gaming & video calls',
      color: 'text-emerald-400',
      bgColor: 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10',
      borderColor: 'border-emerald-500/30',
      glowColor: 'shadow-emerald-500/20',
      Icon: Sparkles,
    };
  } else if (score >= 65) {
    return {
      level: 'good',
      label: 'Good',
      description: 'Great for HD streaming & remote work',
      color: 'text-blue-400',
      bgColor: 'bg-gradient-to-r from-blue-500/20 to-indigo-500/10',
      borderColor: 'border-blue-500/30',
      glowColor: 'shadow-blue-500/20',
      Icon: Zap,
    };
  } else if (score >= 45) {
    return {
      level: 'fair',
      label: 'Fair',
      description: 'Suitable for browsing & SD streaming',
      color: 'text-amber-400',
      bgColor: 'bg-gradient-to-r from-amber-500/20 to-orange-500/10',
      borderColor: 'border-amber-500/30',
      glowColor: 'shadow-amber-500/20',
      Icon: Signal,
    };
  } else {
    return {
      level: 'poor',
      label: 'Poor',
      description: 'May experience buffering & lag',
      color: 'text-red-400',
      bgColor: 'bg-gradient-to-r from-red-500/20 to-rose-500/10',
      borderColor: 'border-red-500/30',
      glowColor: 'shadow-red-500/20',
      Icon: WifiOff,
    };
  }
}

export function QualityRating({ download, upload, ping, jitter }: QualityRatingProps) {
  const quality = getQualityInfo(download, upload, ping, jitter);
  const { Icon, label, description, color, bgColor, borderColor, glowColor } = quality;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.4 }}
      className={cn(
        "relative flex items-center gap-4 p-4 rounded-2xl border backdrop-blur-sm overflow-hidden",
        bgColor,
        borderColor,
        `shadow-lg ${glowColor}`
      )}
    >
      {/* Decorative gradient orb */}
      <div className={cn("absolute -right-8 -top-8 w-24 h-24 rounded-full blur-2xl opacity-30", bgColor)} />
      
      <motion.div 
        className={cn("relative p-3 rounded-xl", bgColor, borderColor, "border")}
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
      >
        <Icon className={cn("w-6 h-6", color)} />
      </motion.div>
      <div className="flex-1 relative">
        <div className="flex items-center gap-2">
          <span className={cn("font-bold text-lg", color)}>{label}</span>
          <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", bgColor, borderColor, "border", color)}>
            {quality.level === 'excellent' ? '★★★★★' : 
             quality.level === 'good' ? '★★★★' : 
             quality.level === 'fair' ? '★★★' : '★★'}
          </span>
        </div>
        <div className="text-sm text-muted-foreground mt-0.5">{description}</div>
      </div>
    </motion.div>
  );
}
