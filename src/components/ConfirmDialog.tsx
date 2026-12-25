import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning';
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'warning'
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay doubles as the centering container — framer-motion's
              transform animations never fight Tailwind translate classes,
              so the dialog stays perfectly centered on every screen size. */}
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
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] sm:max-w-sm max-h-[85dvh] overflow-y-auto p-4 sm:p-6 bg-card border border-border rounded-2xl shadow-xl"
            >
            <button
              onClick={onClose}
              className="absolute top-3 right-3 p-1 rounded-lg hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                variant === 'danger' ? 'bg-destructive/10' : 'bg-speed-ping/10'
              }`}>
                <AlertTriangle className={`w-6 h-6 ${
                  variant === 'danger' ? 'text-destructive' : 'text-speed-ping'
                }`} />
              </div>

              <h3 className="text-base font-semibold text-foreground mb-1.5">{title}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mb-5">{message}</p>

              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 text-sm h-10"
                >
                  {cancelText}
                </Button>
                <Button
                  variant={variant === 'danger' ? 'destructive' : 'default'}
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className="flex-1 text-sm h-10"
                >
                  {confirmText}
                </Button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
