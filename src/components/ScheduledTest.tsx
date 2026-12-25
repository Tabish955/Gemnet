import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, X, Play, Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { safeParseLocalStorage, ScheduledItemsArraySchema, type ScheduledItem } from '@/lib/localStorage';
import { useLanguage } from '@/i18n/LanguageContext';

interface ScheduledTestProps {
  isOpen: boolean;
  onClose: () => void;
  onStartTest: () => void;
}

export function ScheduledTest({ isOpen, onClose, onStartTest }: ScheduledTestProps) {
  const { t } = useLanguage();
  const [scheduled, setScheduled] = useState<ScheduledItem[]>([]);
  const [selectedInterval, setSelectedInterval] = useState<number | null>(null);

  const intervals = [
    { label: `15 ${t('minLabel')}`, value: 15 },
    { label: `30 ${t('minLabel')}`, value: 30 },
    { label: `1 ${t('hourLabel')}`, value: 60 },
    { label: `2 ${t('hoursLabel')}`, value: 120 },
    { label: `6 ${t('hoursLabel')}`, value: 360 },
    { label: `12 ${t('hoursLabel')}`, value: 720 },
  ];

  // Load scheduled tests from localStorage with validation
  useEffect(() => {
    if (isOpen) {
      const validatedData = safeParseLocalStorage('scheduled-tests', ScheduledItemsArraySchema, []);
      setScheduled(validatedData);
    }
  }, [isOpen]);

  // Check for scheduled tests with validation
  const checkScheduledTests = useCallback(() => {
    const items = safeParseLocalStorage('scheduled-tests', ScheduledItemsArraySchema, []);
    if (items.length === 0) return;

    const now = Date.now();
    let updated = false;

    items.forEach(item => {
      if (now >= item.nextRun) {
        // Run the test
        onStartTest();
        toast.success(t('scheduledStarted'));
        
        // Schedule next run
        item.nextRun = now + item.interval * 60 * 1000;
        updated = true;
      }
    });

    if (updated) {
      localStorage.setItem('scheduled-tests', JSON.stringify(items));
      setScheduled([...items]);
    }
  }, [onStartTest]);

  useEffect(() => {
    const interval = setInterval(checkScheduledTests, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [checkScheduledTests]);

  const addScheduledTest = () => {
    if (selectedInterval === null) return;

    const newItem: ScheduledItem = {
      id: Math.random().toString(36).substring(2),
      interval: selectedInterval,
      nextRun: Date.now() + selectedInterval * 60 * 1000,
    };

    const updated = [...scheduled, newItem];
    setScheduled(updated);
    localStorage.setItem('scheduled-tests', JSON.stringify(updated));
    setSelectedInterval(null);
    toast.success(`${t('scheduledAdded')} — ${t('everyLabel')} ${selectedInterval} ${t('minLabel')}`);
  };

  const removeScheduledTest = (id: string) => {
    const updated = scheduled.filter(s => s.id !== id);
    setScheduled(updated);
    localStorage.setItem('scheduled-tests', JSON.stringify(updated));
    toast.success(t('scheduledRemoved'));
  };

  const formatTimeUntil = (timestamp: number) => {
    const diff = timestamp - Date.now();
    if (diff < 0) return 'Running soon...';
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  const formatInterval = (minutes: number) => {
    if (minutes >= 60) {
      const hours = minutes / 60;
      return hours === 1 ? `1 ${t('hourLabel')}` : `${hours} ${t('hoursLabel')}`;
    }
    return `${minutes} ${t('minLabel')}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 sm:p-6"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[85dvh] overflow-y-auto p-4 sm:p-6 bg-card border border-border rounded-2xl shadow-xl"
            >
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm sm:text-base">{t('scheduledTests')}</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">{t('scheduledSubtitle')}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Add new schedule */}
            <div className="mb-5 sm:mb-6">
              <p className="text-xs sm:text-sm font-medium text-foreground mb-2.5 sm:mb-3">{t('scheduleInterval')}</p>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                {intervals.map((interval) => (
                  <button
                    key={interval.value}
                    onClick={() => setSelectedInterval(interval.value)}
                    className={cn(
                      "py-2 sm:py-2.5 px-2 sm:px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all border",
                      selectedInterval === interval.value
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/30 text-foreground border-border hover:border-primary/50"
                    )}
                  >
                    {interval.label}
                  </button>
                ))}
              </div>
              <Button
                onClick={addScheduledTest}
                disabled={selectedInterval === null}
                className="w-full text-sm"
              >
                <Play className="w-4 h-4 mr-2" />
                {t('addSchedule')}
              </Button>
            </div>

            {/* Active schedules */}
            {scheduled.length > 0 && (
              <div>
                <p className="text-xs sm:text-sm font-medium text-foreground mb-2.5 sm:mb-3">{t('activeSchedules')}</p>
                <div className="space-y-1.5 sm:space-y-2">
                  {scheduled.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-2.5 sm:p-3 bg-muted/30 border border-border rounded-lg sm:rounded-xl"
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                        <div>
                          <p className="text-xs sm:text-sm font-medium text-foreground">
                            {t('everyLabel')} {formatInterval(item.interval)}
                          </p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">
                            {t('nextRunLabel')}: {formatTimeUntil(item.nextRun)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeScheduledTest(item.id)}
                        className="p-1.5 sm:p-2 rounded-lg hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-destructive" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {scheduled.length === 0 && (
              <div className="text-center py-5 sm:py-6 text-muted-foreground">
                <Clock className="w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-2 sm:mb-3 opacity-50" />
                <p className="text-xs sm:text-sm">{t('noSchedules')}</p>
                <p className="text-[10px] sm:text-xs mt-1">{t('noSchedulesHint')}</p>
              </div>
            )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}