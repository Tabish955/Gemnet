import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Eye, Database, Lock, Globe, Trash2 } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Logo } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';

export default function Privacy() {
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
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gradient-primary mb-4">
            {t('privacy')}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('privacySubtitle')}
          </p>
        </motion.div>

        {/* Key Points */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid sm:grid-cols-3 gap-4 mb-12"
        >
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
            <Eye className="w-8 h-8 mx-auto mb-3 text-emerald-500" />
            <div className="font-semibold text-foreground">{t('noTracking')}</div>
            <div className="text-sm text-muted-foreground">{t('noTrackingDesc')}</div>
          </div>
          <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20 text-center">
            <Database className="w-8 h-8 mx-auto mb-3 text-primary" />
            <div className="font-semibold text-foreground">{t('localStorageOnly')}</div>
            <div className="text-sm text-muted-foreground">{t('localStorageDesc')}</div>
          </div>
          <div className="p-6 rounded-2xl bg-speed-jitter/10 border border-speed-jitter/20 text-center">
            <Lock className="w-8 h-8 mx-auto mb-3 text-speed-jitter" />
            <div className="font-semibold text-foreground">{t('noDataSales')}</div>
            <div className="text-sm text-muted-foreground">{t('noDataSalesDesc')}</div>
          </div>
        </motion.div>

        {/* Content */}
        <div className="space-y-6 sm:space-y-8">
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-elevated p-5 sm:p-6"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              What Data We Collect
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                <strong className="text-foreground">During Speed Tests:</strong> We temporarily process
                connection data (IP address, approximate location) to route your test to the nearest
                server. This data is not stored on our servers.
              </p>
              <p>
                <strong className="text-foreground">Test Results:</strong> Download speed, upload speed,
                ping, and jitter measurements are stored <strong>locally in your browser</strong> using
                localStorage. This data never leaves your device unless you choose to share it.
              </p>
              <p>
                <strong className="text-foreground">Optional Account Data:</strong> If you create an
                account, we store your email address for authentication purposes only.
              </p>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card-elevated p-5 sm:p-6"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              How We Protect Your Data
            </h2>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-500" />
                <span>All connections are encrypted using HTTPS/TLS</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-500" />
                <span>Test infrastructure powered by Cloudflare's secure edge network</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-500" />
                <span>No third-party analytics or advertising scripts</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-500" />
                <span>Open methodology (see our Methodology page)</span>
              </li>
            </ul>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card-elevated p-5 sm:p-6"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              IP Address Privacy
            </h2>
            <p className="text-muted-foreground mb-4">
              Your IP address is used to:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>• Identify your approximate geographic location for server selection</li>
              <li>• Determine your Internet Service Provider (ISP) for result context</li>
              <li>• Route test traffic to the optimal nearby server</li>
            </ul>
            <p className="mt-4 text-muted-foreground">
              You can <strong className="text-foreground">hide your IP address</strong> in the display
              by enabling the "Hide IP" option in Settings. This masks your IP in the interface but
              doesn't affect test routing.
            </p>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card-elevated p-5 sm:p-6"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-primary" />
              Your Rights
            </h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                <strong className="text-foreground">Delete Local Data:</strong> Clear your browser's
                localStorage to remove all stored test history. Go to Settings → Clear History.
              </p>
              <p>
                <strong className="text-foreground">Export Your Data:</strong> You can export your
                test history as CSV or JSON at any time from the History panel.
              </p>
              <p>
                <strong className="text-foreground">Account Deletion:</strong> If you have an account,
                you can request full deletion by contacting us.
              </p>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card-elevated p-5 sm:p-6"
          >
            <h2 className="text-xl font-bold mb-4">Cookies</h2>
            <p className="text-muted-foreground">
              We use minimal cookies for essential functionality only:
            </p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>• <strong className="text-foreground">Theme preference</strong> (light/dark mode)</li>
              <li>• <strong className="text-foreground">Session management</strong> (if logged in)</li>
            </ul>
            <p className="mt-4 text-muted-foreground">
              We do not use cookies for tracking, advertising, or analytics purposes.
            </p>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="card-elevated p-5 sm:p-6 border-primary/30"
          >
            <h2 className="text-xl font-bold mb-4">Questions?</h2>
            <p className="text-muted-foreground">
              If you have any questions about our privacy practices, contact Gemnet Enterprise
              Solutions at{' '}
              <a href="mailto:info@ges.net.pk" className="text-primary font-semibold hover:underline">
                info@ges.net.pk
              </a>{' '}
              or call <a href="tel:+92224177777" className="font-mono text-primary hover:underline" dir="ltr">022-4177777</a>.
            </p>
          </motion.section>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center text-sm text-muted-foreground"
        >
          <p>Last updated: December 2026</p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <Link to="/methodology" className="hover:text-foreground transition-colors">{t('methodology')}</Link>
            <span>•</span>
            <Link to="/" className="hover:text-foreground transition-colors">{t('navHome')}</Link>
          </div>
        </motion.footer>
      </div>
    </div>
  );
}
