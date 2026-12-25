import { useState } from 'react';
import { Share2, Download, Copy, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import { toast } from 'sonner';

interface ShareButtonProps {
  targetRef: React.RefObject<HTMLDivElement>;
  resultText: string;
}

export function ShareButton({ targetRef, resultText }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [copied, setCopied] = useState(false);

  const captureScreenshot = async (): Promise<Blob | null> => {
    if (!targetRef.current) return null;
    
    setIsCapturing(true);
    try {
      const element = targetRef.current;
      
      const canvas = await html2canvas(element, {
        backgroundColor: null,
        scale: 3, // High quality for sharp images
        logging: false,
        useCORS: true,
        allowTaint: true,
        ignoreElements: (el) => {
          return el.classList.contains('share-ignore');
        },
        onclone: (clonedDoc, clonedElement) => {
          // Create a professional styled wrapper
          clonedElement.style.cssText = `
            background: linear-gradient(145deg, #0a0c12 0%, #12141c 50%, #0d0f14 100%);
            border-radius: 32px;
            padding: 32px;
            border: 1px solid rgba(139, 92, 246, 0.2);
            box-shadow: 
              0 0 100px -20px rgba(139, 92, 246, 0.3),
              0 0 60px -30px rgba(20, 184, 166, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.05);
          `;
          
          // Add gradient border effect overlay
          const borderGlow = clonedDoc.createElement('div');
          borderGlow.style.cssText = `
            position: absolute;
            inset: 0;
            border-radius: 32px;
            padding: 1px;
            background: linear-gradient(135deg, rgba(139, 92, 246, 0.4) 0%, rgba(20, 184, 166, 0.4) 50%, rgba(251, 191, 36, 0.4) 100%);
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            pointer-events: none;
            z-index: -1;
          `;
          
          // Add branded header
          const header = clonedDoc.createElement('div');
          header.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-bottom: 20px;
            margin-bottom: 20px;
            border-bottom: 1px solid rgba(255,255,255,0.08);
          `;
          header.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="
                width: 44px;
                height: 44px;
                border-radius: 14px;
                background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 8px 32px -8px rgba(139, 92, 246, 0.5);
              ">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
              </div>
              <div>
                <div style="font-family: 'Inter', system-ui, sans-serif; font-size: 18px; font-weight: 700; color: #fff; letter-spacing: -0.02em;">SpeedTest Pro</div>
                <div style="font-family: 'Inter', system-ui, sans-serif; font-size: 12px; color: rgba(255,255,255,0.5);">Professional Network Analysis</div>
              </div>
            </div>
            <div style="
              padding: 6px 14px;
              background: linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%);
              border: 1px solid rgba(139, 92, 246, 0.3);
              border-radius: 100px;
              font-family: 'Inter', system-ui, sans-serif;
              font-size: 11px;
              font-weight: 600;
              color: #a78bfa;
              letter-spacing: 0.05em;
            ">VERIFIED RESULT</div>
          `;
          clonedElement.insertBefore(header, clonedElement.firstChild);
          
          // Add branded footer with timestamp
          const footer = clonedDoc.createElement('div');
          const now = new Date();
          const dateStr = now.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          footer.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 20px;
            margin-top: 20px;
            border-top: 1px solid rgba(255,255,255,0.08);
            font-family: 'Inter', system-ui, sans-serif;
          `;
          footer.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span style="font-size: 12px; color: rgba(255,255,255,0.4);">${dateStr}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="font-size: 12px; color: rgba(255,255,255,0.4);">Powered by</span>
              <span style="font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.7);">Cloudflare</span>
            </div>
          `;
          clonedElement.appendChild(footer);
          
          // Style all metric cards for better screenshot appearance
          const metricCards = clonedElement.querySelectorAll('[class*="rounded-xl"], [class*="rounded-2xl"]');
          metricCards.forEach((card: Element) => {
            (card as HTMLElement).style.backdropFilter = 'none';
          });
        }
      });
      
      return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
      });
    } catch (error) {
      console.error('Screenshot error:', error);
      return null;
    } finally {
      setIsCapturing(false);
    }
  };

  const handleShare = async () => {
    const blob = await captureScreenshot();
    
    if (blob && navigator.share && navigator.canShare) {
      const file = new File([blob], 'speedtest-result.png', { type: 'image/png' });
      const shareData = { 
        title: 'Speed Test Results', 
        text: resultText,
        files: [file] 
      };
      
      if (navigator.canShare(shareData)) {
        try {
          await navigator.share(shareData);
          setIsOpen(false);
          return;
        } catch (e) {
          // User cancelled or error
        }
      }
    }
    
    // Fallback to download
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'speedtest-result.png';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Screenshot saved');
    }
    setIsOpen(false);
  };

  const handleDownload = async () => {
    const blob = await captureScreenshot();
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'speedtest-result.png';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Screenshot saved');
    }
    setIsOpen(false);
  };

  const handleCopyText = async () => {
    await navigator.clipboard.writeText(resultText);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isCapturing}
        className="w-full py-3 rounded-2xl border border-border bg-card/50 backdrop-blur-sm text-foreground font-medium flex items-center justify-center gap-2 hover:bg-muted/50 hover:border-primary/30 transition-all duration-200 disabled:opacity-50"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        {isCapturing ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        Share Results
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="absolute bottom-full left-0 right-0 mb-2 bg-card/95 backdrop-blur-xl border border-border/80 rounded-2xl overflow-hidden z-50 shadow-2xl"
            >
              <button
                onClick={handleShare}
                disabled={isCapturing}
                className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-primary/10 transition-colors text-left disabled:opacity-50 group"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Share2 className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <span className="font-medium block">Share Screenshot</span>
                  <span className="text-xs text-muted-foreground">Professional branded image</span>
                </div>
              </button>
              <button
                onClick={handleDownload}
                disabled={isCapturing}
                className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-accent/10 transition-colors text-left border-t border-border/50 disabled:opacity-50 group"
              >
                <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <Download className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <span className="font-medium block">Download Image</span>
                  <span className="text-xs text-muted-foreground">Save to device</span>
                </div>
              </button>
              <button
                onClick={handleCopyText}
                className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-muted/50 transition-colors text-left border-t border-border/50 group"
              >
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center group-hover:bg-muted/80 transition-colors">
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <span className="font-medium block">Copy as Text</span>
                  <span className="text-xs text-muted-foreground">Plain text format</span>
                </div>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
