import { motion } from 'framer-motion';
import { Gamepad2, Video, Music, Download, FileVideo, Tv, Cloud, Smartphone } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import { cn } from '@/lib/utils';

interface Activity {
  icon: React.ElementType;
  nameKey: TranslationKey;
  minSpeed: number;
  color: string;
  bgColor: string;
}

const activities: Activity[] = [
  { icon: Music, nameKey: 'actMusic', minSpeed: 0.5, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { icon: Smartphone, nameKey: 'actVideoCalls', minSpeed: 3, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
  { icon: Video, nameKey: 'actHdStreaming', minSpeed: 5, color: 'text-cyan-500', bgColor: 'bg-cyan-500/10' },
  { icon: Tv, nameKey: 'act4k', minSpeed: 25, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  { icon: Gamepad2, nameKey: 'actGaming', minSpeed: 10, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
  { icon: Cloud, nameKey: 'actCloudGaming', minSpeed: 35, color: 'text-teal-500', bgColor: 'bg-teal-500/10' },
  { icon: FileVideo, nameKey: 'act8k', minSpeed: 100, color: 'text-indigo-500', bgColor: 'bg-indigo-500/10' },
  { icon: Download, nameKey: 'actDownloads', minSpeed: 100, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
];

interface SpeedComparisonProps {
  downloadSpeed: number;
}

export function SpeedComparison({ downloadSpeed }: SpeedComparisonProps) {
  const { t } = useLanguage();
  const getSupportLevel = (minSpeed: number): 'excellent' | 'good' | 'poor' => {
    const ratio = downloadSpeed / minSpeed;
    if (ratio >= 3) return 'excellent';
    if (ratio >= 1) return 'good';
    return 'poor';
  };

  const statusConfig: Record<'excellent' | 'good' | 'poor', { labelKey: TranslationKey; dotColor: string; textColor: string; glow: string }> = {
    excellent: { 
      labelKey: 'qualityExcellent', 
      dotColor: 'bg-green-500',
      textColor: 'text-green-500',
      glow: 'shadow-green-500/50'
    },
    good: { 
      labelKey: 'qualityGood', 
      dotColor: 'bg-yellow-500',
      textColor: 'text-yellow-500',
      glow: 'shadow-yellow-500/50'
    },
    poor: { 
      labelKey: 'levelLimited', 
      dotColor: 'bg-red-500',
      textColor: 'text-red-500',
      glow: 'shadow-red-500/50'
    },
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
          <Gamepad2 className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-semibold text-sm">{t('whatCanYouDo')}</h3>
          <p className="text-xs text-muted-foreground">{t('basedOnDownload')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {activities.map((activity, index) => {
          const level = getSupportLevel(activity.minSpeed);
          const status = statusConfig[level];
          const Icon = activity.icon;

          return (
            <motion.div
              key={activity.nameKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all duration-200",
                level === 'poor' 
                  ? 'bg-card/50 border-border/50 opacity-60' 
                  : 'bg-card border-border hover:border-primary/30'
              )}
            >
              <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0", activity.bgColor)}>
                <Icon className={cn("w-4 h-4", activity.color)} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{t(activity.nameKey)}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full shadow-sm",
                    status.dotColor,
                    status.glow
                  )} />
                  <span className={cn("text-[10px] font-medium", status.textColor)}>
                    {t(status.labelKey)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Speed recommendation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-4 p-3 rounded-xl bg-muted/50 border border-border/50"
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <p className="text-xs text-muted-foreground">
            {downloadSpeed >= 100 
              ? t('rec100')
              : downloadSpeed >= 50 
              ? t('rec50')
              : downloadSpeed >= 25
              ? t('rec25')
              : downloadSpeed >= 10
              ? t('rec10')
              : t('recLow')}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
