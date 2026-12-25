import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings, Volume2, VolumeX, Bell, BellOff, Zap, ZapOff, Eye, EyeOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useSettings } from '@/hooks/useSettings';
import { useLanguage } from '@/i18n/LanguageContext';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({
  isOpen,
  onClose,
}: SettingsPanelProps) {
  const { settings, toggleSetting } = useSettings();
  const { t } = useLanguage();

  const settingsItems = [
    {
      id: 'soundEnabled' as const,
      title: t('soundEffects'),
      description: t('soundEffectsDesc'),
      icon: settings.soundEnabled ? Volume2 : VolumeX,
      iconColor: settings.soundEnabled ? 'text-speed-ping' : 'text-muted-foreground',
      iconBg: 'bg-speed-ping/10',
      value: settings.soundEnabled,
    },
    {
      id: 'notificationsEnabled' as const,
      title: t('notifications'),
      description: t('notificationsDesc'),
      icon: settings.notificationsEnabled ? Bell : BellOff,
      iconColor: settings.notificationsEnabled ? 'text-speed-download' : 'text-muted-foreground',
      iconBg: 'bg-speed-download/10',
      value: settings.notificationsEnabled,
    },
    {
      id: 'liteMode' as const,
      title: t('liteMode'),
      description: t('liteModeDesc'),
      icon: settings.liteMode ? ZapOff : Zap,
      iconColor: settings.liteMode ? 'text-muted-foreground' : 'text-speed-upload',
      iconBg: 'bg-speed-upload/10',
      value: settings.liteMode,
    },
    {
      id: 'hideIp' as const,
      title: t('hideIp'),
      description: t('hideIpDesc'),
      icon: settings.hideIp ? EyeOff : Eye,
      iconColor: settings.hideIp ? 'text-muted-foreground' : 'text-primary',
      iconBg: 'bg-primary/10',
      value: settings.hideIp,
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop + centering container (transform-safe on all devices) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 sm:p-6"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] max-h-[85dvh] overflow-y-auto bg-card border border-border rounded-2xl shadow-2xl"
            >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/50 bg-gradient-to-r from-primary/5 to-accent/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <Settings className="w-4 h-4 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground text-sm">{t('settings')}</h2>
                  <p className="text-[10px] text-muted-foreground">{t('customizeExperience')}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-muted/80 transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Settings list */}
            <div className="p-3 space-y-2">
              {settingsItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + index * 0.03 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/50 hover:border-primary/20 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg ${item.iconBg} flex items-center justify-center flex-shrink-0`}>
                      <item.icon className={`w-4 h-4 ${item.iconColor}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{item.description}</p>
                    </div>
                  </div>
                  <Switch 
                    checked={item.value} 
                    onCheckedChange={() => toggleSetting(item.id)}
                    className="flex-shrink-0 ml-2"
                  />
                </motion.div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-3 pt-0">
              <p className="text-[10px] text-center text-muted-foreground/60">
                Settings are saved automatically
              </p>
            </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
