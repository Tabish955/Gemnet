import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Bell, BellOff, ZapOff, Zap, Eye, EyeOff, Info } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useSettings } from '@/hooks/useSettings';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Logo } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageContext';

export default function Settings() {
  const navigate = useNavigate();
  const { settings, toggleSetting } = useSettings();
  const { t } = useLanguage();

  const settingsItems = [
    {
      id: 'soundEnabled' as const,
      title: t('soundEffects'),
      description: t('soundDesc'),
      icon: settings.soundEnabled ? Volume2 : VolumeX,
      iconColor: 'text-speed-ping',
      iconBg: 'bg-speed-ping/10',
      value: settings.soundEnabled,
    },
    {
      id: 'notificationsEnabled' as const,
      title: t('notifications'),
      description: t('notifDesc'),
      icon: settings.notificationsEnabled ? Bell : BellOff,
      iconColor: 'text-speed-download',
      iconBg: 'bg-speed-download/10',
      value: settings.notificationsEnabled,
    },
    {
      id: 'liteMode' as const,
      title: t('liteMode'),
      description: t('liteModeDesc'),
      icon: settings.liteMode ? ZapOff : Zap,
      iconColor: 'text-speed-upload',
      iconBg: 'bg-speed-upload/10',
      value: settings.liteMode,
    },
    {
      id: 'hideIp' as const,
      title: t('hideIp'),
      description: t('hideIpDesc'),
      icon: settings.hideIp ? EyeOff : Eye,
      iconColor: 'text-primary',
      iconBg: 'bg-primary/10',
      value: settings.hideIp,
    },
  ];

  return (
    <div className="min-h-screen bg-background bg-gradient-mesh">
      <header className="sticky top-0 z-40 border-b border-border/40 backdrop-blur-md bg-background/85">
        <div className="section-shell flex items-center justify-between py-2.5 sm:py-3">
          <div className="flex items-center gap-3">
            <motion.button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl hover:bg-muted/80 transition-colors"
              whileTap={{ scale: 0.95 }}
              aria-label={t('backToSpeedTest')}
            >
              <ArrowLeft className="w-5 h-5 text-foreground rtl:rotate-180" />
            </motion.button>
            <Logo className="h-7" />
            <h1 className="font-bold text-lg text-foreground">{t('settings')}</h1>
          </div>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card/90 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden"
        >
          {settingsItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center justify-between p-4 ${
                index !== settingsItems.length - 1 ? 'border-b border-border/30' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center`}>
                  <item.icon className={`w-5 h-5 ${item.iconColor}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
              </div>
              <Switch
                checked={item.value}
                onCheckedChange={() => toggleSetting(item.id)}
              />
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-4 p-4 bg-muted/30 rounded-xl border border-border/30"
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">
                {t('settingsSaved')}
              </p>
            </div>
          </div>
        </motion.div>
      </main>

      {!settings.liteMode && (
        <div className="particles">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${i * 3}s`,
                animationDuration: `${15 + Math.random() * 10}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
