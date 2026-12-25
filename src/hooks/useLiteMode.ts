import { useState, useEffect, useCallback } from 'react';

const LITE_MODE_KEY = 'speedtest-lite-mode';

export function useLiteMode() {
  const [isLiteMode, setIsLiteMode] = useState(() => {
    const stored = localStorage.getItem(LITE_MODE_KEY);
    if (stored !== null) return stored === 'true';
    
    // Auto-detect low-end device
    return detectLowEndDevice();
  });

  useEffect(() => {
    localStorage.setItem(LITE_MODE_KEY, String(isLiteMode));
    
    // Apply/remove lite mode class to body
    if (isLiteMode) {
      document.documentElement.classList.add('lite-mode');
    } else {
      document.documentElement.classList.remove('lite-mode');
    }
  }, [isLiteMode]);

  const toggleLiteMode = useCallback(() => {
    setIsLiteMode(prev => !prev);
  }, []);

  return { isLiteMode, setIsLiteMode, toggleLiteMode };
}

function detectLowEndDevice(): boolean {
  // Check hardware concurrency (CPU cores)
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) {
    return true;
  }

  // Check device memory (if available)
  if ((navigator as any).deviceMemory && (navigator as any).deviceMemory <= 2) {
    return true;
  }

  // Check connection type for slow connections
  const connection = (navigator as any).connection;
  if (connection) {
    if (connection.saveData) return true;
    if (connection.effectiveType === '2g' || connection.effectiveType === 'slow-2g') {
      return true;
    }
  }

  // Check for reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }

  return false;
}
