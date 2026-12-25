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
              <h2 className="text-xl font-bold">Testing Infrastructure</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              The Gemnet speed test utilizes <strong>Cloudflare's global edge network</strong>, consisting of
              data centers in over 310 cities across 120+ countries. This ensures you're always
              testing against a server geographically close to you, providing accurate real-world
              measurements of your connection speed.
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
              <h2 className="text-xl font-bold">Download Speed Measurement</h2>
            </div>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>We download multiple chunks of data simultaneously using parallel HTTP connections</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>Test duration: 10 seconds with progressive chunk sizes from 1 MB to 25 MB</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>Real-time throughput is calculated from every byte received across all streams</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-download" />
                <span>Results displayed in Megabits per second (Mbps)</span>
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
              <h2 className="text-xl font-bold">Upload Speed Measurement</h2>
            </div>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-upload" />
                <span>Data is uploaded using HTTP POST requests with binary payloads</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-upload" />
                <span>Six parallel upload streams ensure maximum throughput measurement</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-1 text-speed-upload" />
                <span>Test adapts chunk size over time — from 256 KB warm-up chunks to 2 MB sustained chunks</span>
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
              <h2 className="text-xl font-bold">Ping (Latency) &amp; Jitter</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6 text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Ping (Latency)</h3>
                <p>
                  Measures the round-trip time (RTT) for a small packet to travel from your device
                  to our server and back. Lower ping means faster response times, critical for
                  gaming and video calls.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">Jitter</h3>
                <p>
                  Measures the variation in ping over multiple requests. We send 10 ping requests
                  and calculate the average deviation. Lower jitter means more stable connection.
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
              <h2 className="text-xl font-bold">Network Quality Score (A+ to F)</h2>
            </div>
            <p className="text-muted-foreground mb-4">
              Our comprehensive scoring system evaluates your connection based on weighted metrics:
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">Download Speed</div>
                <div className="text-sm text-muted-foreground">35% weight - Primary factor for streaming &amp; downloads</div>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">Upload Speed</div>
                <div className="text-sm text-muted-foreground">25% weight - Important for video calls &amp; uploads</div>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">Ping (Latency)</div>
                <div className="text-sm text-muted-foreground">25% weight - Critical for gaming &amp; real-time apps</div>
              </div>
              <div className="p-4 rounded-xl bg-muted/50">
                <div className="font-semibold text-foreground">Jitter</div>
                <div className="text-sm text-muted-foreground">15% weight - Affects connection stability</div>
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
              <h2 className="text-xl font-bold">Automatic Server Selection</h2>
            </div>
            <p className="text-muted-foreground">
              Cloudflare automatically routes your test to the nearest edge server using Anycast
              networking. This ensures minimal network hops and the most accurate representation
              of your actual internet speed capabilities.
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
              <h2 className="text-xl font-bold">Accuracy &amp; Confidence</h2>
            </div>
            <p className="text-muted-foreground">
              Our measurements typically have a <strong>±5-10% confidence interval</strong> due to
              natural network fluctuations. For the most accurate results, we recommend:
            </p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>• Running multiple tests at different times of day</li>
              <li>• Testing over a wired Ethernet connection when possible</li>
              <li>• Closing bandwidth-intensive applications during the test</li>
              <li>• Testing from different devices to compare results</li>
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
          <p>Last updated: December 2026</p>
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
