import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'bn';

interface LanguageContextValue {
  lang: AppLanguage;
  bn: boolean;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (en: string, bnText: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('krishokbondhu_lang');
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('krishokbondhu_lang', lang);
    } catch {
      // Ignore storage errors on restricted browsers
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'bn' : 'en'));
  const t = (en: string, bnText: string) => (lang === 'bn' ? bnText : en);

  return (
    <LanguageContext.Provider value={{ lang, bn: lang === 'bn', setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
