import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { translations, Language, TranslationKey, LANGUAGES } from '@/lib/i18n';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: any) => void;
  t: (key: TranslationKey) => string;
  availableLanguages: typeof LANGUAGES;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('tr');

  // Dil değişikliğini localStorage'a kaydet
  useEffect(() => {
    const savedLanguage = localStorage.getItem('weather-risk-language') as Language;
    if (savedLanguage && translations[savedLanguage]) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: any) => {
    console.log('🌍 Dil değiştiriliyor:', lang);
    if (translations[lang]) {
      console.log('🌍 Dil değiştiriliyor - önceki dil:', language, 'yeni dil:', lang);
      setLanguage(lang as Language);
      localStorage.setItem('weather-risk-language', lang);
      console.log('🌍 Dil değiştirildi, state güncellendi');
    } else {
      console.error('❌ Geçersiz dil kodu:', lang);
    }
  };

  const t = (key: TranslationKey): string => {
    const result = translations[language]?.[key] || translations.tr[key] || key;
    if (key === 'singleLocation' || key === 'multiLocation' || key === 'regionComparison' || key === 'map3D') {
      console.log('🌍 Sekme çevirisi:', { key, language, result });
    }
    return result;
  };

  return (
    <LanguageContext.Provider value={{ 
      language, 
      setLanguage: handleSetLanguage, 
      t,
      availableLanguages: LANGUAGES
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
