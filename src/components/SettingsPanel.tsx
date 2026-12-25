import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings, Volume2, VolumeX, Bell, BellOff, Zap, ZapOff, Eye, EyeOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useSettings } from '@/hooks/useSettings';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({
  isOpen,
  onClose,
}: SettingsPanelProps) {
  const { settings, toggleSetting } = useSettings();

  const settingsItems = [
    {
      id: 'soundEnabled' as const,
      title: 'Sound Effects',
      description: 'Play sounds during test',
      icon: settings.soundEnabled ? Volume2 : VolumeX,
      iconColor: settings.soundEnabled ? 'text-speed-ping' : 'text-muted-foreground',
      iconBg: 'bg-speed-ping/10',
      value: settings.soundEnabled,
    },
    {
      id: 'notificationsEnabled' as const,
      title: 'Notifications',
      description: 'Get alerts for tests',
      icon: settings.notificationsEnabled ? Bell : BellOff,
      iconColor: settings.notificationsEnabled ? 'text-speed-download' : 'text-muted-foreground',
      iconBg: 'bg-speed-download/10',
      value: settings.notificationsEnabled,
    },
    {
      id: 'liteMode' as const,
      title: 'Lite Mode',
      description: 'Reduce animations',
      icon: settings.liteMode ? ZapOff : Zap,
      iconColor: settings.liteMode ? 'text-muted-foreground' : 'text-speed-upload',
      iconBg: 'bg-speed-upload/10',
      value: settings.liteMode,
    },
    {
      id: 'hideIp' as const,
      title: 'Hide IP Address',
      description: 'Keep your IP private',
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
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Panel - mobile responsive */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[340px] bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/50 bg-gradient-to-r from-primary/5 to-accent/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center">
                  <Settings className="w-4 h-4 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground text-sm">Settings</h2>
                  <p className="text-[10px] text-muted-foreground">Customize your experience</p>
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
        </>
      )}
    </AnimatePresence>
  );
}
