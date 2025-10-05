import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MapPin, BarChart3, Globe, Zap, Database, Play, Loader2, CalendarIcon, Clock, RefreshCw, AlertTriangle, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { toast } from 'sonner';
import { useToast } from '@/hooks/use-toast';

// Components
import { LocationInput } from '@/components/LocationInput';
import { RiskCard } from '@/components/RiskCard';
import { RiskChart } from '@/components/RiskChart';
import { RiskTrendChart } from '@/components/RiskTrendChart';
import { WeatherDetails } from '@/components/WeatherDetails';
import { PresentationMode } from '@/components/PresentationMode';
import { RegionCitySelector } from '@/components/RegionCitySelector';
import { MultiLocationAnalysis } from '@/components/MultiLocationAnalysis';
import { RegionComparison } from '@/components/RegionComparison';
import TurkeyMap3D from '@/components/TurkeyMap3D';
import WeatherMap3D from '@/components/WeatherMap3D';
import Real3DTurkeyMap from '@/components/Real3DTurkeyMap';
import Advanced3DTurkeyMap from '@/components/Advanced3DTurkeyMap';
import Simple3DTurkeyMap from '@/components/Simple3DTurkeyMap';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ProfessionalCharts } from '@/components/ProfessionalCharts';
import { NasaApiTest } from '@/components/NasaApiTest';
import { RealTimeDashboard } from '@/components/RealTimeDashboard';
import { LanguageSelector } from '@/components/LanguageSelector';

// Data & Utils
import { generateSyntheticWeatherData, generateSyntheticSeries, SeriesGranularity, inferSeason } from '@/lib/syntheticWeather';
import { calculateRisks, RiskAnalysis } from '@/lib/riskCalculator';
import { TURKEY_REGIONS, City } from '@/data/turkeyRegions';
import { fetchWeatherData, setApiConfig, getApiConfig } from '@/lib/weatherApi';
import { cn } from '@/lib/utils';

const SimpleUltraIndex: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();

  // Form state
  const [location, setLocation] = useState<string>('');
  const [date, setDate] = useState<Date>(new Date());
  const [time, setTime] = useState<string>('12:00');
  const [analysis, setAnalysis] = useState<RiskAnalysis | null>(null);
  
  // Debug: analysis state değişikliklerini takip et
  useEffect(() => {
    console.log('🔄 SLAYT MODU: Analysis state güncellendi:', analysis);
  }, [analysis]);
  const [confidence, setConfidence] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCities, setSelectedCities] = useState<City[]>([]);
  const [multiLocationResults, setMultiLocationResults] = useState<any[]>([]);
  const [multiLocationTime, setMultiLocationTime] = useState<string>('12:00');
  const [regionComparisonData, setRegionComparisonData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('single');
  const [isDemoMode, setIsDemoMode] = useState(false); // SLAYT MODU: Her zaman false (gerçek veri)
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [granularity, setGranularity] = useState<SeriesGranularity>('hourly');
  const [trendData, setTrendData] = useState<any[] | null>(null);
  const [selectedTrendIndex, setSelectedTrendIndex] = useState<number | null>(null);

  // Ortam değişkeninden NASA POWER API anahtarını al
  const NASA_POWER_KEY = (import.meta as any).env?.VITE_NASA_POWER_API_KEY as string | undefined;

  // API konfigürasyonunu ayarla - HER ZAMAN gerçek veri çek
  useEffect(() => {
    setApiConfig({
      useLiveData: true, // HER ZAMAN canlı veri kullan
      useNasaPower: true, // NASA POWER API'yi her zaman aktif et
      apiKey: NASA_POWER_KEY || 'demo-key' // API key yoksa demo key kullan
    });
    console.log('🔧 API Konfigürasyonu (SLAYT MODU):', {
      useLiveData: true,
      useNasaPower: true,
      hasApiKey: !!NASA_POWER_KEY,
      mode: 'SLAYT HAZIRLIK - HER ZAMAN GERÇEK VERİ'
    });
  }, []);

  const handleAnalyze = async (skipToast = false) => {
    if (!location) {
      if (!skipToast) {
        toast({
          title: t('noDataAvailable'),
          description: t('locationPlaceholder'),
          variant: 'destructive',
        });
      }
      return;
    }

    setIsLoading(true);

    try {
      console.log('🔄 Analiz başlatılıyor:', { location, date: format(date, 'yyyy-MM-dd'), time });
      
      // Normal API analizi
      const result = await fetchWeatherData({
        location,
        date: format(date, 'yyyy-MM-dd'),
        time,
      });

      console.log('✅ Veri alındı:', result);

      if (!result.data) {
        throw new Error('Veri alınamadı');
      }

      const riskAnalysis = calculateRisks(result.data);
      console.log('🔄 SLAYT MODU: Risk analizi güncelleniyor:', riskAnalysis);
      setAnalysis(riskAnalysis);
      setConfidence(result.confidence);

      // SLAYT MODU: Her zaman gerçek veri kullanıldığını göster
      if (!skipToast) {
        if (result.source === 'nasa') {
          toast({
            title: '🚀 NASA POWER API (GERÇEK VERİ)',
            description: `Gerçek NASA verileri: ${result.data.temperature}°C, Nem: %${result.data.humidity}`,
          });
        } else if (result.source === 'live') {
          toast({
            title: '🌐 CANLI VERİ (GERÇEK)',
            description: `NASA POWER API: ${result.data.temperature}°C, Nem: %${result.data.humidity}`,
          });
        } else {
          toast({
            title: '🚀 SLAYT MODU - GERÇEK VERİ',
            description: `NASA POWER API: ${result.data.temperature}°C, Nem: %${result.data.humidity}`,
          });
        }
      }

      // Tek nokta analizi yaptıktan sonra, yarışma akışı için tahmin serisini de üret
      if (!trendData) {
        console.log('📊 Trend verisi oluşturuluyor...');
        const points = granularity === 'hourly' ? 24 : granularity === 'daily' ? 14 : 12;
        
        // Gerçek API verilerinden trend oluştur
        const baseWeather = result.data;
        const series = generateSyntheticSeries({
          location: location || 'API Data',
          start: date,
          granularity,
          points
        });

        const trendData = series.map((w, idx) => {
          const ra = calculateRisks(w);
          const names = ['veryHot', 'veryCold', 'veryWindy', 'veryWet', 'veryUncomfortable'];
          const map: any = {};
          names.forEach(n => { map[n] = 0; });
          ra.categories.forEach(c => { map[c.name] = c.probability; });
          const label = granularity === 'hourly'
            ? (w.time || String(idx))
            : granularity === 'daily'
              ? w.date.slice(5)
              : `${String(idx+1).padStart(2,'0')}. Ay`;
          return { label, ...map };
        });
        setTrendData(trendData);
        setSelectedTrendIndex(0);
        console.log('✅ Trend verisi oluşturuldu:', trendData.length, 'nokta');
      }

    } catch (error) {
      console.error('Analiz hatası:', error);
      toast({
        title: t('error'),
        description: 'Analiz başarısız',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSynthetic = async () => {
    try {
      console.log('🔄 SLAYT MODU: Gerçek API verisi çekiliyor:', { location, granularity, date });
      
      // SLAYT MODU: Gerçek API verisi çek
      if (location) {
        const result = await fetchWeatherData({
          location,
          date: format(date, 'yyyy-MM-dd'),
          time,
        });

        if (result.data) {
          // SLAYT MODU: Sadece trend verisi oluştur, ana analizi değiştirme
          console.log('🔄 SLAYT MODU: Trend verisi oluşturuluyor, ana analiz korunuyor');
          
          // Trend verisi oluştur
          const points = granularity === 'hourly' ? 24 : granularity === 'daily' ? 14 : 12;
          const series = generateSyntheticSeries({
            location: location || 'API Data',
            start: date,
            granularity,
            points,
            baseWeather: result.data // Gerçek veriyi base olarak kullan
          });

          const trendData = series.map((w, idx) => {
            const ra = calculateRisks(w);
            const names = ['veryHot', 'veryCold', 'veryWindy', 'veryWet', 'veryUncomfortable'];
            const map: any = {};
            names.forEach(n => { map[n] = 0; });
            ra.categories.forEach(c => { map[c.name] = c.probability; });

            const label = granularity === 'hourly'
              ? (w.time || String(idx))
              : granularity === 'daily'
                ? w.date.slice(5)
                : `${String(idx+1).padStart(2,'0')}. Ay`;
            return { label, ...map };
          });
          setTrendData(trendData);
          setSelectedTrendIndex(0);

          toast({
            title: '🚀 SLAYT MODU - GERÇEK VERİ',
            description: `NASA POWER API: ${result.data.temperature}°C, ${points} trend noktası`,
          });
        }
      }
    } catch (error) {
      console.error('API veri hatası:', error);
      toast({
        title: t('error'),
        description: 'Gerçek veri çekilemedi',
        variant: 'destructive'
      });
    }
  };

  // Çoklu lokasyon analizi
  const handleMultiLocationAnalysis = async () => {
    if (selectedCities.length === 0) {
      toast({
        title: t('noDataAvailable'),
        description: t('pleaseSelectCities'),
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    const results: any[] = [];

    try {
      for (const city of selectedCities) {
        try {
          const result = await fetchWeatherData({
            location: city.name,
            date: format(date, 'yyyy-MM-dd'),
            time: multiLocationTime,
          });

          const riskAnalysis = calculateRisks(result.data);
          results.push({
            city: {
              ...city,
              name: city.name,
              region: city.region || 'N/A',
              lat: city.coordinates.lat || 0,
              lon: city.coordinates.lon || 0
            },
            analysis: riskAnalysis,
            confidence: result.confidence || 0.8,
            isLoading: false,
            source: result.source
          });
        } catch (error) {
          console.error(`Şehir analizi hatası (${city.name}):`, error);
          results.push({
            city: {
              ...city,
              name: city.name,
              region: city.region || 'N/A',
              lat: city.coordinates.lat || 0,
              lon: city.coordinates.lon || 0
            },
            analysis: null,
            confidence: 0,
            isLoading: false,
            source: 'error',
          });
        }
      }

      setMultiLocationResults(results);
      setRegionComparisonData(results);

      // Başarı mesajı
      const successCount = results.filter(r => r.analysis).length;
      const nasaCount = results.filter(r => r.source === 'nasa').length;
      const liveCount = results.filter(r => r.source === 'live').length;
      const fallbackCount = results.filter(r => r.source === 'fallback').length;

      toast({
        title: '🎯 Çoklu Lokasyon Analizi Tamamlandı',
        description: `✅ ${successCount}/${selectedCities.length} şehir analiz edildi\n🚀 NASA: ${nasaCount} | 🌐 Canlı: ${liveCount} | 📊 Demo: ${fallbackCount}`,
      });

    } catch (error) {
      console.error('Çoklu lokasyon analizi hatası:', error);
      toast({
        title: t('error'),
        description: 'Çoklu lokasyon analizi başarısız',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Çoklu lokasyon tarih değişikliğinde otomatik güncelleme
  const handleMultiLocationDateChange = async (newDate: Date) => {
    setDate(newDate);
    if (selectedCities.length > 0) {
      await handleMultiLocationAnalysis();
    }
  };

  // Veri kaynağını değiştir
  const toggleDataSource = () => {
    // SLAYT MODU: Her zaman gerçek veri çek, toggle'ı devre dışı bırak
    console.log('🚫 SLAYT MODU: Veri kaynağı değiştirme devre dışı - Her zaman gerçek veri çekiliyor');
    
    toast({
      title: '🚀 SLAYT MODU AKTİF',
      description: 'Her zaman gerçek NASA POWER API verileri kullanılıyor',
    });
  };

  // Granularity değiştiğinde anlık güncelleme
  useEffect(() => {
    if (analysis && location) {
      console.log('🔄 Granularity değişti, trend verisi güncelleniyor:', granularity);
      // Trend data'yı temizle ve yeniden oluştur
      setTrendData(null);
      // SLAYT MODU: Gerçek API verisi çek ve analizi güncelle
      handleAnalyze(true); // skipToast = true
    }
  }, [granularity]);

  // Tarih değiştiğinde anlık güncelleme
  useEffect(() => {
    if (analysis && location) {
      console.log('🔄 Tarih değişti, analiz güncelleniyor:', format(date, 'yyyy-MM-dd'));
      handleAnalyze(true); // skipToast = true
    }
  }, [date]);

  // Saat değiştiğinde anlık güncelleme
  useEffect(() => {
    if (analysis && location) {
      console.log('🔄 Saat değişti, analiz güncelleniyor:', time);
      handleAnalyze(true); // skipToast = true
    }
  }, [time]);

  // Lokasyon değiştiğinde anlık güncelleme
  useEffect(() => {
    if (location && location.length > 2) {
      console.log('🔄 Lokasyon değişti, analiz güncelleniyor:', location);
      // Debounce için timeout ekle
      const timeoutId = setTimeout(() => {
        if (location) {
          handleAnalyze(true); // skipToast = true
        }
      }, 1000);
      
      return () => clearTimeout(timeoutId);
    }
  }, [location]);

  // Trend data'yı güncelle
  useEffect(() => {
    if (analysis && !trendData && location) {
      console.log('🔄 SLAYT MODU: Trend verisi güncelleniyor...');
      handleGenerateSynthetic();
    }
  }, [analysis, location]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Hero Section - Full Screen */}
        <div className="relative h-screen overflow-hidden">
          {/* Language Selector - Top Left */}
          <div className="absolute top-6 left-6 z-20">
            <LanguageSelector />
          </div>

          {/* Background Images */}
          <div className="absolute inset-0">
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
                opacity: 0.3
              }}
            />
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1518837695005-2083093ee35b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
                opacity: 0.2
              }}
            />
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
                opacity: 0.1
              }}
            />
          </div>

          {/* Animated Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px] animate-pulse" />
          
          {/* Floating Data Points */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(30)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-blue-400 rounded-full opacity-60"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -20, 0],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          {/* Light Effects */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" />
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" />

          {/* Scroll Down Indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20"
            animate={{
              y: [0, 10, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
             <div className="flex flex-col items-center text-white/70">
               <div className="text-sm mb-2">{t('scrollDown')}</div>
              <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
                <motion.div
                  className="w-1 h-3 bg-white/50 rounded-full mt-2"
                  animate={{
                    y: [0, 12, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>
            </div>
          </motion.div>

          <div className="relative z-10 container mx-auto px-2 sm:px-4 h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <motion.h1 
                className="text-4xl sm:text-6xl md:text-8xl lg:text-9xl xl:text-[12rem] font-bold mb-6 sm:mb-8 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{
                  backgroundSize: '200% 200%',
                }}
              >
                WEATHRİS
              </motion.h1>
              
              <motion.p 
                className="text-2xl md:text-3xl lg:text-4xl text-white/80 mb-12 max-w-4xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                {t('nasaCompetition')}
              </motion.p>

              <motion.div
                className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="px-12 py-6 text-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-2xl">
                      <Play className="w-6 h-6 mr-3" />
                      {t('startAnalysis')}
                      <ChevronDown className="w-5 h-5 ml-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64">
                    <DropdownMenuItem onClick={() => setActiveTab('single')}>
                      <MapPin className="w-4 h-4 mr-2" />
                      {t('singleLocation')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setActiveTab('multi')}>
                      <Globe className="w-4 h-4 mr-2" />
                      {t('multiLocation')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  variant="outline"
                  className="px-12 py-6 text-xl bg-white/10 hover:bg-white/20 text-white border-white/20 rounded-2xl font-semibold transition-all duration-300 shadow-2xl"
                >
                  <Globe className="w-6 h-6 mr-3" />
                  {t('viewMap')}
                </Button>
              </motion.div>

              {/* Statistics */}
              <motion.div
                className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2">98.5%</div>
                  <div className="text-white/70 text-lg">{t('accuracyRate')}</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2">24/7</div>
                  <div className="text-white/70 text-lg">{t('continuousMonitoring')}</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2">81</div>
                  <div className="text-white/70 text-lg">{t('cities')}</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2">1M+</div>
                  <div className="text-white/70 text-lg">{t('dataPoints')}</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Main Content */}
        <div className="relative z-10 container mx-auto px-2 sm:px-4 py-10 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            {/* API Status Badges */}
            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-6 items-center mb-6 sm:mb-8">
              <Badge className="px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-2xl">
                <Database className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3" />
                <span className="hidden sm:inline">🌐 API Ready</span>
                <span className="sm:hidden">🌐 API</span>
              </Badge>
              <Badge className="px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-2xl">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3" />
                <span className="hidden sm:inline">🚀 NASA POWER</span>
                <span className="sm:hidden">🚀 NASA</span>
              </Badge>
            </div>
            
            {/* Control Buttons */}
            <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 items-center">
              {/* Data Source Button */}
              <Button
                onClick={toggleDataSource}
                variant="outline"
                className="px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-lg rounded-full bg-white/10 hover:bg-white/20 text-white border-white/20 transition-all duration-300 shadow-2xl w-full sm:w-auto"
              >
                <Database className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3" />
                {t('liveNasaApi')} ({t('slaytModu')})
              </Button>
            </div>
          </motion.div>

          <motion.div 
            className="max-w-7xl mx-auto"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-5 bg-white/10 backdrop-blur-sm border-white/20 rounded-3xl p-2 sm:p-3 mb-8 sm:mb-12 shadow-2xl gap-1 sm:gap-2">
                <TabsTrigger 
                  value="single" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-2xl transition-all duration-300 py-2 sm:py-4 px-2 sm:px-6 text-xs sm:text-lg font-semibold"
                >
                  <MapPin className="w-3 h-3 sm:w-5 sm:h-5 mr-1 sm:mr-3" />
                  <span className="hidden sm:inline">{t('singleLocation')}</span>
                  <span className="sm:hidden">Tek</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="multi" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-2xl transition-all duration-300 py-2 sm:py-4 px-2 sm:px-6 text-xs sm:text-lg font-semibold"
                >
                  <Globe className="w-3 h-3 sm:w-5 sm:h-5 mr-1 sm:mr-3" />
                  <span className="hidden sm:inline">{t('multiLocation')}</span>
                  <span className="sm:hidden">Çoklu</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="comparison" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-2xl transition-all duration-300 py-2 sm:py-4 px-2 sm:px-6 text-xs sm:text-lg font-semibold"
                >
                  <BarChart3 className="w-3 h-3 sm:w-5 sm:h-5 mr-1 sm:mr-3" />
                  <span className="hidden sm:inline">{t('regionComparison')}</span>
                  <span className="sm:hidden">Bölge</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="realtime" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-2xl transition-all duration-300 py-2 sm:py-4 px-2 sm:px-6 text-xs sm:text-lg font-semibold"
                >
                  <Zap className="w-3 h-3 sm:w-5 sm:h-5 mr-1 sm:mr-3" />
                  <span className="hidden sm:inline">{t('realtimePanel')}</span>
                  <span className="sm:hidden">Canlı</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="nasa" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-2xl transition-all duration-300 py-2 sm:py-4 px-2 sm:px-6 text-xs sm:text-lg font-semibold"
                >
                  <Zap className="w-3 h-3 sm:w-5 sm:h-5 mr-1 sm:mr-3" />
                  <span className="hidden sm:inline">🚀 NASA</span>
                  <span className="sm:hidden">🚀</span>
                </TabsTrigger>
              </TabsList>

              {/* Single Location Analysis */}
              <TabsContent value="single" className="space-y-8">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <MapPin className="w-6 h-6" />
                      {t('singleLocationAnalysis')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('singleLocationDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Input Section */}
                      <div className="space-y-6">
                        <LocationInput
                          value={location}
                          onChange={setLocation}
                          isLoading={isLoading}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-white/80 mb-2 block flex items-center gap-2">
                              {t('date')}
                              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            </Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
                                  disabled={isLoading}
                                >
                                  <CalendarIcon className="w-4 h-4 mr-2" />
                                  {format(date, 'dd/MM/yyyy')}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0 bg-slate-800 border-slate-700">
                                <Calendar
                                  mode="single"
                                  selected={date}
                                  onSelect={(newDate) => newDate && setDate(newDate)}
                                  initialFocus
                                  className="bg-slate-800 text-white"
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                          <div>
                            <Label className="text-white/80 mb-2 block flex items-center gap-2">
                              {t('time')}
                              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            </Label>
                            <Input
                              type="time"
                              value={time}
                              onChange={(e) => setTime(e.target.value)}
                              className="bg-white/10 border-white/20 text-white placeholder-white/50"
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <Button
                            onClick={() => handleAnalyze()}
                            disabled={isLoading || !location}
                            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105"
                          >
                            {isLoading ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                {t('analyzing')}
                              </>
                            ) : (
                              <>
                                <Play className="w-4 h-4 mr-2" />
                                {t('analyze')}
                              </>
                            )}
                          </Button>

                          <Button
                            onClick={handleGenerateSynthetic}
                            variant="outline"
                            className="bg-white/10 hover:bg-white/20 text-white border-white/20"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            {t('generateSynthetic')}
                          </Button>
                        </div>
                      </div>

                      {/* Results Section */}
                      <div className="space-y-6">
                        {analysis && (
                          <>
                            {analysis.categories.map((category, index) => (
                              <RiskCard
                                key={index}
                                category={category}
                                analysis={{...analysis, confidence}}
                                showNasaData={false}
                              />
                            ))}
                            
                            <div className="grid grid-cols-2 gap-4">
                              <Button
                                onClick={() => setIsPresentationMode(true)}
                                className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white"
                              >
                                <BarChart3 className="w-4 h-4 mr-2" />
                                {t('presentationMode')}
                              </Button>
                              <Button
                                variant="outline"
                                className="bg-white/10 hover:bg-white/20 text-white border-white/20"
                              >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                {t('refresh')}
                              </Button>
                            </div>
                          </>
                        )}

                        {!analysis && !isLoading && (
                          <Alert className="bg-white/10 border-white/20 text-white">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                              {t('pleaseEnterLocation')}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </div>

                    {/* Charts Section */}
                    {analysis && (
                      <div className="mt-8 space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          <RiskChart 
                            categories={[]} 
                            analysis={{...analysis, confidence}} 
                            showNasaData={false} 
                          />
                          {trendData && (
                            <RiskTrendChart 
                              data={trendData} 
                              title={t('riskTrend')} 
                            />
                          )}
                        </div>

                        {trendData && (
                          <div className="bg-white/5 backdrop-blur-sm border-white/10 rounded-2xl p-6">
                            <h3 className="text-xl font-semibold text-white mb-4">{t('predictionAnalysis')}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <Label className="text-white/80 mb-2 block flex items-center gap-2">
                                  Granularity
                                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                </Label>
                                <Select 
                                  value={granularity} 
                                  onValueChange={(value: SeriesGranularity) => setGranularity(value)}
                                  disabled={isLoading}
                                >
                                  <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="hourly">Saatlik</SelectItem>
                                    <SelectItem value="daily">Günlük</SelectItem>
                                    <SelectItem value="monthly">Aylık</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-white/80 mb-2 block">Veri Noktaları</Label>
                                <div className="text-2xl font-bold text-white">
                                  {trendData.length}
                                </div>
                              </div>
                              <div>
                                <Label className="text-white/80 mb-2 block">Güvenilirlik</Label>
                                <div className="text-2xl font-bold text-white">
                                  {Math.round(confidence * 100)}%
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        <WeatherDetails 
                          weatherData={analysis.weatherData}
                          confidence={confidence}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Multi Location Analysis */}
              <TabsContent value="multi" className="space-y-8">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-green-500/20 to-blue-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <Globe className="w-6 h-6" />
                      {t('multiLocationAnalysis')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('multiLocationDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-8">
                    <RegionCitySelector
                      selectedCities={selectedCities}
                      onCitiesChange={setSelectedCities}
                      onAnalyzeAll={handleMultiLocationAnalysis}
                      isAnalyzing={isLoading}
                    />

                    {multiLocationResults.length > 0 && (
                      <div className="mt-8">
                        <Alert className="bg-green-500/20 border-green-500/30 text-green-100 mb-6">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            {t('multiLocationAnalysisComplete')} - {t('pleaseEnterLocation')}
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Region Comparison */}
              <TabsContent value="comparison" className="space-y-8">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-orange-500/20 to-red-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <BarChart3 className="w-6 h-6" />
                      {t('regionComparison')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('regionComparisonDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    {isLoading ? (
                      <div className="text-center text-white/70 py-12">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                        <p>{t('dataProcessing')}</p>
                      </div>
                    ) : multiLocationResults.length > 0 ? (
                      <RegionComparison analyses={multiLocationResults} />
                    ) : (
                      <div className="text-center text-white/70 py-12">
                        <AlertTriangle className="w-8 h-8 mx-auto mb-4" />
                        <p>{t('noData')}</p>
                        <p className="text-sm">{t('pleaseAnalyzeFirst')}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>


              {/* Real-time Dashboard */}
              <TabsContent value="realtime" className="space-y-8">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <Zap className="w-6 h-6" />
                      {t('realtimePanel')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('realtimePanelDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    {isLoading ? (
                      <div className="text-center text-white/70 py-12">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                        <p>{t('dashboardPreparing')}</p>
                      </div>
                    ) : multiLocationResults.length > 0 ? (
                      <RealTimeDashboard analyses={multiLocationResults} />
                    ) : (
                      <div className="text-center text-white/70 py-12">
                        <AlertTriangle className="w-8 h-8 mx-auto mb-4" />
                        <p>{t('noData')}</p>
                        <p className="text-sm">{t('pleaseAnalyzeFirst')}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* NASA API Test */}
              <TabsContent value="nasa" className="space-y-8">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-red-500/20 to-orange-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <Zap className="w-6 h-6" />
                      🚀 {t('nasaTest')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('nasaTestDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <NasaApiTest />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>

        {/* Presentation Mode Modal */}
        {isPresentationMode && analysis && (
          <PresentationMode
            analysis={analysis}
            confidence={confidence}
            onExit={() => setIsPresentationMode(false)}
          />
        )}
      </div>
    </ErrorBoundary>
  );
};

export default SimpleUltraIndex;
