import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations as i18nTranslations, LANGUAGES, Language as I18nLanguage } from '@/lib/i18n';

type Language = 'tr' | 'en' | 'de' | 'fr' | 'es';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  availableLanguages: typeof LANGUAGES;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation data (fallback for old keys)
const fallbackTranslations = {
  tr: {
    'app.title': 'Hava Durumu Analizi',
    'app.subtitle': 'Türkiye için Gelişmiş Hava Durumu Haritası',
    'nav.home': 'Ana Sayfa',
    'nav.analysis': 'Analiz',
    'nav.forecast': 'Tahmin',
    'nav.about': 'Hakkında',
    'weather.temperature': 'Sıcaklık',
    'weather.humidity': 'Nem',
    'weather.pressure': 'Basınç',
    'weather.wind': 'Rüzgar',
    'weather.visibility': 'Görüş Mesafesi',
    'weather.uv': 'UV İndeksi',
    'button.search': 'Ara',
    'button.analyze': 'Analiz Et',
    'button.forecast': 'Tahmin Et',
    'error.loading': 'Yükleniyor...',
    'error.failed': 'Yükleme başarısız',
    'error.retry': 'Tekrar Dene',
    'location.select': 'Konum Seçin',
    'location.current': 'Mevcut Konum',
    'chart.temperature': 'Sıcaklık Grafiği',
    'chart.humidity': 'Nem Grafiği',
    'chart.pressure': 'Basınç Grafiği',
    'chart.wind': 'Rüzgar Grafiği',
    'forecast.today': 'Bugün',
    'forecast.tomorrow': 'Yarın',
    'forecast.week': 'Bu Hafta',
    'analysis.risk': 'Risk Analizi',
    'analysis.trend': 'Trend Analizi',
    'analysis.comparison': 'Karşılaştırma',
  },
  en: {
    'app.title': 'Weather Analysis',
    'app.subtitle': 'Advanced Weather Map for Turkey',
    'nav.home': 'Home',
    'nav.analysis': 'Analysis',
    'nav.forecast': 'Forecast',
    'nav.about': 'About',
    'weather.temperature': 'Temperature',
    'weather.humidity': 'Humidity',
    'weather.pressure': 'Pressure',
    'weather.wind': 'Wind',
    'weather.visibility': 'Visibility',
    'weather.uv': 'UV Index',
    'button.search': 'Search',
    'button.analyze': 'Analyze',
    'button.forecast': 'Forecast',
    'error.loading': 'Loading...',
    'error.failed': 'Loading failed',
    'error.retry': 'Retry',
    'location.select': 'Select Location',
    'location.current': 'Current Location',
    'chart.temperature': 'Temperature Chart',
    'chart.humidity': 'Humidity Chart',
    'chart.pressure': 'Pressure Chart',
    'chart.wind': 'Wind Chart',
    'forecast.today': 'Today',
    'forecast.tomorrow': 'Tomorrow',
    'forecast.week': 'This Week',
    'analysis.risk': 'Risk Analysis',
    'analysis.trend': 'Trend Analysis',
    'analysis.comparison': 'Comparison',
  },
  de: {
    'app.title': 'Wetteranalyse',
    'app.subtitle': 'Erweiterte Wetterkarte für die Türkei',
    'nav.home': 'Startseite',
    'nav.analysis': 'Analyse',
    'nav.forecast': 'Vorhersage',
    'nav.about': 'Über',
    'weather.temperature': 'Temperatur',
    'weather.humidity': 'Luftfeuchtigkeit',
    'weather.pressure': 'Druck',
    'weather.wind': 'Wind',
    'weather.visibility': 'Sichtweite',
    'weather.uv': 'UV-Index',
    'button.search': 'Suchen',
    'button.analyze': 'Analysieren',
    'button.forecast': 'Vorhersagen',
    'error.loading': 'Lädt...',
    'error.failed': 'Laden fehlgeschlagen',
    'error.retry': 'Wiederholen',
    'location.select': 'Standort auswählen',
    'location.current': 'Aktueller Standort',
    'chart.temperature': 'Temperaturdiagramm',
    'chart.humidity': 'Luftfeuchtigkeitsdiagramm',
    'chart.pressure': 'Druckdiagramm',
    'chart.wind': 'Winddiagramm',
    'forecast.today': 'Heute',
    'forecast.tomorrow': 'Morgen',
    'forecast.week': 'Diese Woche',
    'analysis.risk': 'Risikoanalyse',
    'analysis.trend': 'Trendanalyse',
    'analysis.comparison': 'Vergleich',
  },
  fr: {
    'app.title': 'Analyse Météorologique',
    'app.subtitle': 'Carte Météo Avancée pour la Turquie',
    'nav.home': 'Accueil',
    'nav.analysis': 'Analyse',
    'nav.forecast': 'Prévision',
    'nav.about': 'À Propos',
    'weather.temperature': 'Température',
    'weather.humidity': 'Humidité',
    'weather.pressure': 'Pression',
    'weather.wind': 'Vent',
    'weather.visibility': 'Visibilité',
    'weather.uv': 'Indice UV',
    'button.search': 'Rechercher',
    'button.analyze': 'Analyser',
    'button.forecast': 'Prévoir',
    'error.loading': 'Chargement...',
    'error.failed': 'Échec du chargement',
    'error.retry': 'Réessayer',
    'location.select': 'Sélectionner un lieu',
    'location.current': 'Lieu actuel',
    'chart.temperature': 'Graphique de température',
    'chart.humidity': 'Graphique d\'humidité',
    'chart.pressure': 'Graphique de pression',
    'chart.wind': 'Graphique de vent',
    'forecast.today': 'Aujourd\'hui',
    'forecast.tomorrow': 'Demain',
    'forecast.week': 'Cette semaine',
    'analysis.risk': 'Analyse des risques',
    'analysis.trend': 'Analyse des tendances',
    'analysis.comparison': 'Comparaison',
  },
  es: {
    'app.title': 'Análisis del Tiempo',
    'app.subtitle': 'Mapa Meteorológico Avanzado para Turquía',
    'nav.home': 'Inicio',
    'nav.analysis': 'Análisis',
    'nav.forecast': 'Pronóstico',
    'nav.about': 'Acerca de',
    'weather.temperature': 'Temperatura',
    'weather.humidity': 'Humedad',
    'weather.pressure': 'Presión',
    'weather.wind': 'Viento',
    'weather.visibility': 'Visibilidad',
    'weather.uv': 'Índice UV',
    'button.search': 'Buscar',
    'button.analyze': 'Analizar',
    'button.forecast': 'Pronosticar',
    'error.loading': 'Cargando...',
    'error.failed': 'Error de carga',
    'error.retry': 'Reintentar',
    'location.select': 'Seleccionar ubicación',
    'location.current': 'Ubicación actual',
    'chart.temperature': 'Gráfico de temperatura',
    'chart.humidity': 'Gráfico de humedad',
    'chart.pressure': 'Gráfico de presión',
    'chart.wind': 'Gráfico de viento',
    'forecast.today': 'Hoy',
    'forecast.tomorrow': 'Mañana',
    'forecast.week': 'Esta semana',
    'analysis.risk': 'Análisis de riesgo',
    'analysis.trend': 'Análisis de tendencias',
    'analysis.comparison': 'Comparación',
  },
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    // İlk girişte her zaman Türkçe başla
    const saved = localStorage.getItem('language');
    if (saved && ['tr', 'en', 'de', 'fr', 'es'].includes(saved)) {
      return saved as Language;
    }
    return 'tr'; // Varsayılan olarak Türkçe
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key: string): string => {
    // Önce i18n çevirilerini kontrol et
    const i18nTranslation = i18nTranslations[language as keyof typeof i18nTranslations]?.[key as keyof typeof i18nTranslations.tr];
    if (i18nTranslation) {
      return i18nTranslation as string;
    }
    
    // Fallback çevirileri kontrol et
    const fallbackTranslation = fallbackTranslations[language][key as keyof typeof fallbackTranslations[typeof language]];
    if (fallbackTranslation) {
      return fallbackTranslation;
    }
    
    // Hiçbiri yoksa key'i döndür
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, availableLanguages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};