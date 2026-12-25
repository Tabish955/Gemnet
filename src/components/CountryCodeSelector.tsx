import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, X } from 'lucide-react';
import { countries, Country } from '@/data/countries';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface CountryCodeSelectorProps {
  selectedCountry: Country;
  onSelect: (country: Country) => void;
  disabled?: boolean;
}

export function CountryCodeSelector({ selectedCountry, onSelect, disabled }: CountryCodeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredCountries = countries.filter(country => 
    country.name.toLowerCase().includes(search.toLowerCase()) ||
    country.dialCode.includes(search) ||
    country.code.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearch('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          "flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-3 sm:py-3.5 bg-muted/30 border border-border border-r-0 rounded-l-xl",
          "hover:bg-muted/50 transition-colors",
          disabled && "opacity-60 cursor-not-allowed"
        )}
      >
        <span className="text-lg sm:text-xl">{selectedCountry.flag}</span>
        <span className="text-xs sm:text-sm font-medium text-foreground">{selectedCountry.dialCode}</span>
        <ChevronDown className={cn(
          "w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-foreground transition-transform",
          isOpen && "rotate-180"
        )} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile full-screen overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 sm:hidden"
              onClick={() => {
                setIsOpen(false);
                setSearch('');
              }}
            />
            
            {/* Mobile: Full screen modal, Desktop: Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className={cn(
                "bg-card border border-border shadow-xl z-50 overflow-hidden",
                // Mobile: Full screen modal
                "fixed inset-4 rounded-2xl",
                // Desktop: Dropdown
                "sm:absolute sm:inset-auto sm:left-0 sm:top-full sm:mt-1 sm:w-72 sm:rounded-xl"
              )}
            >
              {/* Header */}
              <div className="p-3 sm:p-2 border-b border-border flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search country..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 sm:py-2 bg-muted/30 border border-border rounded-lg text-sm focus:outline-none focus:border-primary/50 text-foreground"
                  />
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className="p-2 rounded-lg hover:bg-muted transition-colors sm:hidden"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Country list */}
              <ScrollArea className="h-[calc(100%-60px)] sm:h-64">
                <div className="p-1">
                  {filteredCountries.length === 0 ? (
                    <div className="py-8 sm:py-4 text-center text-sm text-muted-foreground">
                      No countries found
                    </div>
                  ) : (
                    filteredCountries.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => {
                          onSelect(country);
                          setIsOpen(false);
                          setSearch('');
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-3 sm:py-2.5 rounded-lg text-left",
                          "hover:bg-muted/50 active:bg-muted transition-colors",
                          selectedCountry.code === country.code && "bg-primary/10"
                        )}
                      >
                        <span className="text-2xl sm:text-xl">{country.flag}</span>
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-medium text-foreground truncate block">
                            {country.name}
                          </span>
                        </div>
                        <span className="text-sm text-muted-foreground font-mono">
                          {country.dialCode}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </ScrollArea>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}