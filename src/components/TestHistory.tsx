import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowDown, ArrowUp, Trash2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { SpeedTestResult } from '@/types/speedtest';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ConfirmDialog } from './ConfirmDialog';
import { ExportHistory } from './ExportHistory';
import { safeParseLocalStorage, SpeedTestHistorySchema } from '@/lib/localStorage';
import { useLanguage } from '@/i18n/LanguageContext';

interface TestHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (result: SpeedTestResult) => void;
}

export function TestHistory({ isOpen, onClose, onSelectResult }: TestHistoryProps) {
  const { t } = useLanguage();
  const [history, setHistory] = useState<SpeedTestResult[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const validatedHistory = safeParseLocalStorage('speedtest-history', SpeedTestHistorySchema, []);
      setHistory(validatedHistory);
    }
  }, [isOpen]);

  const clearHistory = () => {
    localStorage.removeItem('speedtest-history');
    setHistory([]);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString([], { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const getComparison = (current: number, previous: number | undefined) => {
    if (previous === undefined) return null;
    const diff = ((current - previous) / previous) * 100;
    if (Math.abs(diff) < 5) return { type: 'same', diff: 0 };
    if (diff > 0) return { type: 'up', diff };
    return { type: 'down', diff: Math.abs(diff) };
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            
            <motion.div
              className="fixed right-0 top-0 h-full w-full sm:max-w-md bg-card border-l border-border z-50"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <h2 className="font-semibold">{t('testHistory')}</h2>
                  <div className="flex items-center gap-1">
                    {history.length > 0 && (
                      <>
                        <ExportHistory history={history} />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowClearConfirm(true)}
                          className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <ScrollArea className="flex-1">
                  <div className="p-4 space-y-2">
                    {history.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        <p className="text-sm">{t('noHistory')}</p>
                      </div>
                    ) : (
                      history.map((result, index) => {
                        const prevResult = history[index + 1];
                        const downloadComp = getComparison(result.download, prevResult?.download);
                        const uploadComp = getComparison(result.upload, prevResult?.upload);

                        return (
                          <motion.button
                            key={result.id}
                            className="w-full card-elevated-hover p-4 text-left"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.02 }}
                            onClick={() => {
                              onSelectResult(result);
                              onClose();
                            }}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs text-muted-foreground">
                                {formatDate(result.timestamp)}
                              </span>
                              <span className="text-xs font-mono text-speed-ping bg-speed-ping/10 px-2 py-0.5 rounded">
                                {result.ping}ms
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="flex items-center gap-2">
                                <ArrowDown className="w-3.5 h-3.5 text-speed-download" />
                                <span className="font-mono font-semibold text-speed-download">
                                  {result.download.toFixed(1)}
                                </span>
                                <span className="text-xs text-muted-foreground">Mbps</span>
                                {downloadComp && (
                                  <span className={`flex items-center text-[10px] ${
                                    downloadComp.type === 'up' ? 'text-speed-upload' : 
                                    downloadComp.type === 'down' ? 'text-destructive' : 'text-muted-foreground'
                                  }`}>
                                    {downloadComp.type === 'up' && <TrendingUp className="w-3 h-3" />}
                                    {downloadComp.type === 'down' && <TrendingDown className="w-3 h-3" />}
                                    {downloadComp.type === 'same' && <Minus className="w-3 h-3" />}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <ArrowUp className="w-3.5 h-3.5 text-speed-upload" />
                                <span className="font-mono font-semibold text-speed-upload">
                                  {result.upload.toFixed(1)}
                                </span>
                                <span className="text-xs text-muted-foreground">Mbps</span>
                                {uploadComp && (
                                  <span className={`flex items-center text-[10px] ${
                                    uploadComp.type === 'up' ? 'text-speed-upload' : 
                                    uploadComp.type === 'down' ? 'text-destructive' : 'text-muted-foreground'
                                  }`}>
                                    {uploadComp.type === 'up' && <TrendingUp className="w-3 h-3" />}
                                    {uploadComp.type === 'down' && <TrendingDown className="w-3 h-3" />}
                                    {uploadComp.type === 'same' && <Minus className="w-3 h-3" />}
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.button>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={clearHistory}
        title={t('clearHistory')}
        message={t('clearHistoryMsg')}
        confirmText={t('deleteAll')}
        cancelText={t('cancel')}
        variant="danger"
      />
    </>
  );
}