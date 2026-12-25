import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Shield, Zap, Crown, Award, Star, AlertTriangle } from 'lucide-react';

interface NetworkScoreGaugeProps {
  download: number;
  upload: number;
  ping: number;
  jitter: number;
  className?: string;
}

type Grade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';

interface GradeConfig {
  grade: Grade;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: typeof Shield;
  score: number;
  description: string;
}

function calculateScore(download: number, upload: number, ping: number, jitter: number): number {
  let score = 0;
  
  // Download (0-35 points) - weighted most heavily
  if (download >= 500) score += 35;
  else if (download >= 200) score += 32;
  else if (download >= 100) score += 28;
  else if (download >= 50) score += 24;
  else if (download >= 25) score += 18;
  else if (download >= 10) score += 12;
  else if (download >= 5) score += 6;
  else score += 2;
  
  // Upload (0-25 points)
  if (upload >= 100) score += 25;
  else if (upload >= 50) score += 22;
  else if (upload >= 20) score += 18;
  else if (upload >= 10) score += 14;
  else if (upload >= 5) score += 10;
  else score += 4;
  
  // Ping (0-25 points) - lower is better
  if (ping <= 5) score += 25;
  else if (ping <= 10) score += 23;
  else if (ping <= 20) score += 20;
  else if (ping <= 35) score += 16;
  else if (ping <= 50) score += 12;
  else if (ping <= 100) score += 8;
  else score += 3;
  
  // Jitter (0-15 points) - lower is better
  if (jitter <= 1) score += 15;
  else if (jitter <= 3) score += 13;
  else if (jitter <= 5) score += 11;
  else if (jitter <= 10) score += 8;
  else if (jitter <= 20) score += 5;
  else score += 2;
  
  return Math.min(100, score);
}

function getGradeConfig(score: number): GradeConfig {
  if (score >= 95) {
    return {
      grade: 'A+',
      label: 'Elite',
      color: 'text-emerald-400',
      bgColor: 'bg-gradient-to-br from-emerald-500/30 to-teal-500/20',
      borderColor: 'border-emerald-500/50',
      icon: Crown,
      score,
      description: 'World-class connection for competitive gaming & 8K streaming'
    };
  } else if (score >= 85) {
    return {
      grade: 'A',
      label: 'Excellent',
      color: 'text-emerald-400',
      bgColor: 'bg-gradient-to-br from-emerald-500/25 to-green-500/15',
      borderColor: 'border-emerald-500/40',
      icon: Shield,
      score,
      description: 'Excellent for 4K streaming, gaming & video conferencing'
    };
  } else if (score >= 75) {
    return {
      grade: 'B+',
      label: 'Very Good',
      color: 'text-blue-400',
      bgColor: 'bg-gradient-to-br from-blue-500/25 to-indigo-500/15',
      borderColor: 'border-blue-500/40',
      icon: Zap,
      score,
      description: 'Great for HD streaming and remote work'
    };
  } else if (score >= 65) {
    return {
      grade: 'B',
      label: 'Good',
      color: 'text-blue-400',
      bgColor: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/10',
      borderColor: 'border-blue-500/30',
      icon: Award,
      score,
      description: 'Good for streaming and browsing'
    };
  } else if (score >= 55) {
    return {
      grade: 'C+',
      label: 'Fair',
      color: 'text-amber-400',
      bgColor: 'bg-gradient-to-br from-amber-500/20 to-yellow-500/10',
      borderColor: 'border-amber-500/30',
      icon: Star,
      score,
      description: 'Adequate for basic browsing and SD streaming'
    };
  } else if (score >= 45) {
    return {
      grade: 'C',
      label: 'Average',
      color: 'text-amber-400',
      bgColor: 'bg-gradient-to-br from-amber-500/15 to-orange-500/10',
      borderColor: 'border-amber-500/25',
      icon: Star,
      score,
      description: 'May experience buffering on HD content'
    };
  } else if (score >= 30) {
    return {
      grade: 'D',
      label: 'Poor',
      color: 'text-orange-400',
      bgColor: 'bg-gradient-to-br from-orange-500/20 to-red-500/10',
      borderColor: 'border-orange-500/30',
      icon: AlertTriangle,
      score,
      description: 'Connection issues likely, not recommended for streaming'
    };
  } else {
    return {
      grade: 'F',
      label: 'Critical',
      color: 'text-red-400',
      bgColor: 'bg-gradient-to-br from-red-500/25 to-rose-500/15',
      borderColor: 'border-red-500/40',
      icon: AlertTriangle,
      score,
      description: 'Severe connectivity issues detected'
    };
  }
}

export function NetworkScoreGauge({ download, upload, ping, jitter, className }: NetworkScoreGaugeProps) {
  const config = useMemo(() => {
    const score = calculateScore(download, upload, ping, jitter);
    return getGradeConfig(score);
  }, [download, upload, ping, jitter]);

  const { grade, label, color, bgColor, borderColor, icon: Icon, score, description } = config;

  // SVG gauge parameters
  const radius = 70;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
      className={cn(
        "relative p-6 rounded-3xl border backdrop-blur-sm overflow-hidden",
        bgColor,
        borderColor,
        className
      )}
    >
      {/* Background glow */}
      <div className={cn("absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl opacity-30", bgColor)} />
      <div className={cn("absolute -left-10 -bottom-10 w-32 h-32 rounded-full blur-2xl opacity-20", bgColor)} />
      
      <div className="relative flex flex-col items-center">
        {/* Gauge */}
        <div className="relative w-[180px] h-[180px]">
          <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 160 160">
            {/* Background track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-muted/30"
            />
            
            {/* Colored progress */}
            <motion.circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="url(#gaugeGradient)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
            
            {/* Gradient definition */}
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="100%" stopColor="hsl(var(--accent))" />
              </linearGradient>
            </defs>
          </svg>
          
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
              className={cn("text-5xl font-bold tracking-tight", color)}
            >
              {grade}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="text-sm font-medium text-muted-foreground mt-1"
            >
              {score}/100
            </motion.div>
          </div>
        </div>

        {/* Label and description */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-4 text-center"
        >
          <div className="flex items-center justify-center gap-2">
            <Icon className={cn("w-5 h-5", color)} />
            <span className={cn("text-lg font-bold", color)}>{label}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2 max-w-[200px] leading-relaxed">
            {description}
          </p>
        </motion.div>

        {/* Score breakdown */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-4 grid grid-cols-4 gap-2 w-full"
        >
          {[
            { label: 'DL', value: download.toFixed(1), unit: 'Mbps' },
            { label: 'UL', value: upload.toFixed(1), unit: 'Mbps' },
            { label: 'Ping', value: ping.toFixed(0), unit: 'ms' },
            { label: 'Jitter', value: jitter.toFixed(1), unit: 'ms' },
          ].map((metric, i) => (
            <div key={i} className="text-center p-2 rounded-lg bg-background/50">
              <div className="text-[10px] uppercase text-muted-foreground">{metric.label}</div>
              <div className="text-xs font-mono font-semibold text-foreground">{metric.value}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
