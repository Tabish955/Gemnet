import { motion } from 'framer-motion';
import { Globe2, TrendingUp, Minus, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
import { getLocalSpeedVerdict, countryFlag } from '@/data/countrySpeeds';

interface LocalContextCardProps {
  download: number;
  countryCode?: string;
  className?: string;
}

/**
 * Country-aware conclusion card.
 *
 * The same speed can mean different things in different places — 20 Mbps
 * is modest in Singapore but strong in Yemen. This card compares the
 * measured download speed against an approximate median fixed-broadband
 * speed for the user's country and renders a local verdict.
 */
export function LocalContextCard({ download, countryCode, className }: LocalContextCardProps) {
  const { t } = useLanguage();
  const verdict = getLocalSpeedVerdict(download, countryCode);
  const flag = countryFlag(countryCode);

  const verdictConfig = {
    above: {
      label: t('localAbove'),
      icon: TrendingUp,
      tone: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
    },
    typical: {
      label: t('localTypical'),
      icon: Minus,
      tone: 'text-sky-500',
      bg: 'bg-sky-500/10',
      border: 'border-sky-500/30',
    },
    below: {
      label: t('localBelow'),
      icon: TrendingDown,
      tone: 'text-amber-500',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
    },
  } as const;

  const config = verdictConfig[verdict.verdict];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.4 }}
      className={cn('relative p-4 rounded-2xl border backdrop-blur-sm overflow-hidden', config.bg, config.border, className)}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', config.bg)}>
            <Globe2 className={cn('w-5 h-5', config.tone)} />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              {t('localContextTitle')}
            </p>
            <p className="text-sm font-bold text-foreground">
              {flag ? `${flag} ` : ''}{verdict.countryName}
            </p>
          </div>
        </div>
        <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold border', config.bg, config.border, config.tone)}>
          <Icon className="w-3.5 h-3.5" />
          {config.label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="p-2.5 rounded-xl bg-background/50 text-center">
          <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{t('yourDownload')}</p>
          <p className="font-mono text-base sm:text-lg font-bold text-foreground">{download.toFixed(1)}<span className="text-[10px] text-muted-foreground"> Mbps</span></p>
        </div>
        <div className="p-2.5 rounded-xl bg-background/50 text-center">
          <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{t('localTypicalSpeed')}</p>
          <p className="font-mono text-base sm:text-lg font-bold text-foreground">~{verdict.median}<span className="text-[10px] text-muted-foreground"> Mbps</span></p>
        </div>
      </div>

      <p className="mt-2.5 text-[11px] sm:text-xs text-muted-foreground leading-relaxed">
        {t('localContextNote')}
      </p>
    </motion.div>
  );
}
