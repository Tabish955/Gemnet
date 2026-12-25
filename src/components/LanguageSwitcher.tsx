import { motion } from 'framer-motion';
import { Languages } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import type { Language } from '@/i18n/translations';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const toggle = () => {
    setLanguage(language === 'en' ? 'ur' : 'en');
  };

  return (
    <motion.button
      onClick={toggle}
      className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl hover:bg-muted/80 transition-all duration-200 group flex items-center gap-1.5"
      whileTap={{ scale: 0.95 }}
      title={language === 'en' ? 'اردو میں تبدیل کریں' : 'Switch to English'}
    >
      <Languages className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
      <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
        {language === 'en' ? 'UR' : 'EN'}
      </span>
    </motion.button>
  );
}
