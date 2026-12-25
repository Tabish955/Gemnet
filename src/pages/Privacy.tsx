import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Eye, Database, Lock, Globe, Trash2 } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Privacy() {
  return (
    <div className="min-h-screen bg-background bg-gradient-mesh">
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <Link 
            to="/" 
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Speed Test</span>
          </Link>
          <ThemeToggle />
        </header>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-gradient-primary mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your privacy matters. Here's exactly what data we collect and how we protect it.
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
            <Eye className="w-8 h-8 mx-auto mb-3 text-emerald-400" />
            <div className="font-semibold text-foreground">No Tracking</div>
            <div className="text-sm text-muted-foreground">No ads or analytics trackers</div>
          </div>
          <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-center">
            <Database className="w-8 h-8 mx-auto mb-3 text-blue-400" />
            <div className="font-semibold text-foreground">Local Storage Only</div>
            <div className="text-sm text-muted-foreground">Test history stays on your device</div>
          </div>
          <div className="p-6 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-center">
            <Lock className="w-8 h-8 mx-auto mb-3 text-purple-400" />
            <div className="font-semibold text-foreground">No Data Sales</div>
            <div className="text-sm text-muted-foreground">We never sell your information</div>
          </div>
        </motion.div>

        {/* Content */}
        <div className="space-y-8">
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-elevated p-6"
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
            className="card-elevated p-6"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              How We Protect Your Data
            </h2>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-400" />
                <span>All connections are encrypted using HTTPS/TLS</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-400" />
                <span>Test infrastructure powered by Cloudflare's secure edge network</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-400" />
                <span>No third-party analytics or advertising scripts</span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="w-4 h-4 mt-1 text-emerald-400" />
                <span>Open-source friendly methodology (see our Methodology page)</span>
              </li>
            </ul>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card-elevated p-6"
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
            className="card-elevated p-6"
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
            className="card-elevated p-6"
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
            className="card-elevated p-6 border-primary/30"
          >
            <h2 className="text-xl font-bold mb-4">Questions?</h2>
            <p className="text-muted-foreground">
              If you have any questions about our privacy practices, please reach out through our 
              feedback form or contact us at privacy@speedchecker.app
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
          <p>Last updated: January 2026</p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <Link to="/methodology" className="hover:text-foreground transition-colors">Methodology</Link>
            <span>•</span>
            <Link to="/" className="hover:text-foreground transition-colors">Run Speed Test</Link>
          </div>
        </motion.footer>
      </div>
    </div>
  );
}
