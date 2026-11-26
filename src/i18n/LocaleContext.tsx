import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { translations, type TranslationDictionary } from './translations';
import type { Locale } from '../types/jobCard';

interface LocaleContextValue {
  locale: Locale;
  dir: 'rtl' | 'ltr';
  isRtl: boolean;
  t: TranslationDictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

interface LocaleProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
}

export function LocaleProvider({ children, initialLocale = 'ar' }: LocaleProviderProps) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const dir: 'rtl' | 'ltr' = locale === 'ar' ? 'rtl' : 'ltr';
  const isRtl = locale === 'ar';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.title =
      locale === 'ar'
        ? 'سلس أوتو | لوحة أوامر العمل — SALIS AUTO'
        : 'SALIS AUTO | Workshop Job-Card Board';
  }, [locale, dir]);

  const toggleLocale = () => {
    setLocale((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  return (
    <LocaleContext.Provider
      value={{
        locale,
        dir,
        isRtl,
        t: translations[locale],
        setLocale,
        toggleLocale,
      }}
    >
      <div dir={dir} lang={locale} className="min-h-screen">
        {children}
      </div>
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}
