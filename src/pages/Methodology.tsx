import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Gauge, Download, Upload, Timer, Activity, Server, Shield, Zap, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Logo } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';

export default function Methodology() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background bg-gradient-mesh">
      <header className="sticky top-0 z-40 border-b border-border/40 backdrop-blur-md bg-background/85">
        <div className="section-shell flex items-center justify-between py-2.5 sm:py-3">
          <Link to="/" className="flex items-center gap-3 rounded-lg focus-visible:ring-2 focus-visible:ring-ring outline-none" aria-label={t('backToSpeedTest')}>
            <Logo className="h-7 sm:h-8" />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/70 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              {t('backToSpeedTest')}
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10 sm:mb-12"
        >
          <span className="kicker">{t('methodology')}</span>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight text-gradient-primary mb-4">
            {t('methodology')}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('methodologySubtitle')}
          </p>
        </motion.div>

        {/* Content */}
        <div className="space-y-6 sm:space-y-8">
          {/* Overview */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card-elevated p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-primary/10">
                <Gauge className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold">{t('methInfra')}</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {t('methInfraBody1')} <strong>{t('methCloudflareNetwork')}</strong>{t('methInfraBody2')}
            </p>
          </motion.section>

          {/* Download Test */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-elevated p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-speed-download/10">
                <Download className="w-5 h-5 text-speed-download" />
              </div>
              <h2 className="text-xl font-bold">{t('methDownload')}</h2>
            </div>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>{t('methDl1')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>{t('methDl2')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>{t('methDl3')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>{t('methDl5')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>{t('methDl4')}</span>
              </li>
            </ul>
          </motion.section>

          {/* Upload Test */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card-elevated p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-speed-upload/10">
                <Upload className="w-5 h-5 text-speed-upload" />
              </div>
              <h2 className="text-xl font-bold">{t('methUpload')}</h2>
            </div>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-upload" />
                <span>{t('methUl1')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-upload" />
                <span>{t('methUl2')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-upload" />
                <span>{t('methUl3')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-upload" />
                <span>{t('methUl4')}</span>
              </li>
            </ul>
          </motion.section>

          {/* Latency & Jitter */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card-elevated p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-speed-ping/10">
                <Timer className="w-5 h-5 text-speed-ping" />
              </div>
              <h2 className="text-xl font-bold">{t('methLatencyTitle')}</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6 text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">{t('methPingH')}</h3>
                <p>
                  {t('methPingBody')}
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">{t('jitter')}</h3>
                <p>
                  {t('methJitterBody')}
                </p>
              </div>
            </div>
          </motion.section>

          {/* Connection Quality Score */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card-elevated p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-primary/10">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold">{t('methScoreTitle')}</h2>
            </div>
            <p className="text-muted-foreground mb-4">
              {t('methScoreIntro')}
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">{t('download')}</div>
                <div className="text-sm text-muted-foreground">{t('methWeightDlDesc')}</div>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">{t('upload')}</div>
                <div className="text-sm text-muted-foreground">{t('methWeightUlDesc')}</div>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">{t('ping')}</div>
                <div className="text-sm text-muted-foreground">{t('methWeightPingDesc')}</div>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">{t('jitter')}</div>
                <div className="text-sm text-muted-foreground">{t('methWeightJitterDesc')}</div>
              </div>
            </div>
          </motion.section>

          {/* Server Selection */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card-elevated p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-accent/10">
                <Server className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-xl font-bold">{t('methServerTitle')}</h2>
            </div>
            <p className="text-muted-foreground">
              {t('methServerBody')}
            </p>
          </motion.section>

          {/* Accuracy Note */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="card-elevated p-5 sm:p-6 border-primary/30"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-primary/10">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold">{t('methAccuracyTitle')}</h2>
            </div>
            <p className="text-muted-foreground">
              {t('methAccuracyBody1')} <strong>{t('methAccuracyStrong')}</strong>{t('methAccuracyBody2')}
            </p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>• {t('methAccTip1')}</li>
              <li>• {t('methAccTip2')}</li>
              <li>• {t('methAccTip3')}</li>
              <li>• {t('methAccTip4')}</li>
            </ul>
          </motion.section>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center text-sm text-muted-foreground"
        >
          <p>{t('methLastUpdated')}</p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <Link to="/privacy" className="hover:text-foreground transition-colors">{t('privacy')}</Link>
            <span>•</span>
            <Link to="/" className="hover:text-foreground transition-colors">{t('navHome')}</Link>
          </div>
        </motion.footer>
      </div>
    </div>
  );
}
