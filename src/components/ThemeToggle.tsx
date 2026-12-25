import { useState, useEffect } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type ThemeMode = 'light' | 'dark' | 'system';

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [isDark, setIsDark] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Detect system preference
  useEffect(() => {
    const stored = localStorage.getItem('theme') as ThemeMode | null;
    
    if (stored && ['light', 'dark', 'system'].includes(stored)) {
      setMode(stored);
    } else {
      setMode('system');
    }
  }, []);

  // Apply theme based on mode with smooth transition
  useEffect(() => {
    const applyTheme = () => {
      let shouldBeDark = true;
      
      if (mode === 'system') {
        shouldBeDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        shouldBeDark = mode === 'dark';
      }
      
      setIsDark(shouldBeDark);
      
      // Add transitioning class for smooth animation
      setIsTransitioning(true);
      document.documentElement.style.setProperty('--theme-transition', '0.4s');
      
      if (shouldBeDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      
      // Remove transition after animation completes
      setTimeout(() => {
        setIsTransitioning(false);
        document.documentElement.style.removeProperty('--theme-transition');
      }, 400);
    };

    applyTheme();

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (mode === 'system') {
        applyTheme();
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [mode]);

  const cycleMode = () => {
    const modes: ThemeMode[] = ['light', 'dark', 'system'];
    const currentIndex = modes.indexOf(mode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setMode(nextMode);
    localStorage.setItem('theme', nextMode);
  };

  const getIcon = () => {
    if (mode === 'system') return Monitor;
    return isDark ? Sun : Moon;
  };

  const Icon = getIcon();

  return (
    <motion.button
      onClick={cycleMode}
      className="relative p-2.5 rounded-xl hover:bg-muted/80 transition-all duration-200 group overflow-hidden"
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.05 }}
      aria-label={`Theme: ${mode}. Click to change.`}
      title={`Theme: ${mode === 'system' ? 'System' : mode === 'dark' ? 'Dark' : 'Light'}`}
    >
      {/* Animated background glow on theme change */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            className="absolute inset-0 rounded-xl"
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              background: isDark 
                ? 'radial-gradient(circle, hsl(250 100% 65% / 0.4) 0%, transparent 70%)' 
                : 'radial-gradient(circle, hsl(45 100% 60% / 0.4) 0%, transparent 70%)'
            }}
          />
        )}
      </AnimatePresence>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Icon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
}
