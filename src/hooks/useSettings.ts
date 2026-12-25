import { useState, useEffect, useCallback } from 'react';

interface Settings {
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  liteMode: boolean;
  hideIp: boolean;
}

const SETTINGS_KEY = 'speedtest-settings';

const defaultSettings: Settings = {
  soundEnabled: true,
  notificationsEnabled: false,
  liteMode: false,
  hideIp: false,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      try {
        return { ...defaultSettings, ...JSON.parse(stored) };
      } catch {
        return defaultSettings;
      }
    }
    
    // Auto-detect lite mode for low-end devices
    if (detectLowEndDevice()) {
      return { ...defaultSettings, liteMode: true };
    }
    
    return defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    
    // Apply/remove lite mode class to body
    if (settings.liteMode) {
      document.documentElement.classList.add('lite-mode');
    } else {
      document.documentElement.classList.remove('lite-mode');
    }
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleSetting = useCallback((key: keyof Settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return { settings, updateSetting, toggleSetting };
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
