import { useEffect, useState } from 'react';
import { Calendar, Clock, Play, Database, Loader2, MapPin, BarChart3, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/useLanguage';
import { Header } from '@/components/Header';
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
import { fetchWeatherData, setApiConfig, getApiConfig } from '@/lib/weatherApi';
import { calculateRisks, RiskAnalysis } from '@/lib/riskCalculator';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { generateSyntheticSeries, SeriesGranularity, inferSeason } from '@/lib/syntheticWeather';
import { City } from '@/data/turkeyRegions';

const Index = () => {
  const { t } = useLanguage();
  const { toast } = useToast();

  // Form state
  const [location, setLocation] = useState('Kayseri, Turkey');
  const [date, setDate] = useState<Date>(new Date());
  const [time, setTime] = useState('14:00');
  
  // App state
  const [analysis, setAnalysis] = useState<RiskAnalysis | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [granularity, setGranularity] = useState<SeriesGranularity>('hourly');
  const [trendData, setTrendData] = useState<any[] | null>(null);
  const [selectedTrendIndex, setSelectedTrendIndex] = useState<number | null>(null);
  
  // Multi-location state
  const [selectedCities, setSelectedCities] = useState<City[]>([]);
  const [multiLocationResults, setMultiLocationResults] = useState<any[]>([]);
  const [multiLocationDate, setMultiLocationDate] = useState<Date>(new Date());
  const [multiLocationTime, setMultiLocationTime] = useState<string>('12:00');
  
  // Bölge karşılaştırması ve 3D harita için paylaşılan veri
  const [regionComparisonData, setRegionComparisonData] = useState<any[]>([]);
  
  // Çoklu lokasyon tarih değişikliğinde otomatik güncelleme
  const handleMultiLocationDateChange = async (newDate: Date) => {
    setMultiLocationDate(newDate);
    
    // Eğer çoklu lokasyon analizi yapılmışsa, yeni tarihle otomatik güncelle
    if (multiLocationResults.length > 0) {
      console.log('🔄 Çoklu lokasyon tarihi değişti, otomatik güncelleme başlatılıyor...', {
        newDate: format(newDate, 'yyyy-MM-dd'),
        cityCount: multiLocationResults.length
      });
      
      // Yeni tarihle analiz yap
      await handleMultiLocationAnalysis();
    }
  };
  const [activeTab, setActiveTab] = useState('single');

  // Ortam değişkeninden NASA POWER API anahtarını al
  const NASA_POWER_KEY = (import.meta as any).env?.VITE_NASA_POWER_API_KEY as string | undefined;

  // Başlangıçta canlı modda başla; anahtar varsa hafızaya koy
  useEffect(() => {
    setApiConfig({ useLiveData: true, apiKey: NASA_POWER_KEY || '' });
  }, []);

  const handleAnalyze = async () => {
    if (!location) {
      toast({
        title: t('noDataAvailable'),
        description: t('locationPlaceholder'),
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const result = await fetchWeatherData({
        location,
        date: format(date, 'yyyy-MM-dd'),
        time,
      });

      const riskAnalysis = calculateRisks(result.data);
      setAnalysis(riskAnalysis);
      setConfidence(result.confidence);

      if (result.source === 'fallback') {
        toast({
          title: t('usingFallbackData'),
          description: t('demoMode'),
        });
      }

      // Tek nokta analizi yaptıktan sonra, yarışma akışı için tahmin serisini de üret
      if (!trendData) {
        const points = granularity === 'hourly' ? 24 : granularity === 'daily' ? 14 : 12;
        const series = generateSyntheticSeries({
          location: location || 'Synthetic',
          start: date,
          granularity,
          points
        });
        const data = series.map((w, idx) => {
          const ra = calculateRisks(w);
          const names: ('veryHot' | 'veryCold' | 'veryWindy' | 'veryWet' | 'veryUncomfortable')[] = ['veryHot','veryCold','veryWindy','veryWet','veryUncomfortable'];
          const map: Record<string, number> = {};
          names.forEach(n => { map[n] = 0; });
          ra.categories.forEach(c => { map[c.name] = c.probability; });
          const label = granularity === 'hourly'
            ? (w.time || String(idx))
            : granularity === 'daily'
              ? w.date.slice(5)
              : `${String(idx+1).padStart(2,'0')}. Ay`;
          return { label, veryHot: map['veryHot'], veryCold: map['veryCold'], veryWindy: map['veryWindy'], veryWet: map['veryWet'], veryUncomfortable: map['veryUncomfortable'] };
        });
        setTrendData(data);
        setSelectedTrendIndex(0);
      }
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: t('noDataAvailable'),
        description: t('usingFallbackData'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSynthetic = () => {
    const points = granularity === 'hourly' ? 24 : granularity === 'daily' ? 14 : 12;
    const series = generateSyntheticSeries({
      location: location || 'Synthetic',
      start: date,
      granularity,
      points
    });

    const data = series.map((w, idx) => {
      const ra = calculateRisks(w);
      // 5 kategoriyi her zaman doldur
      const names: ('veryHot' | 'veryCold' | 'veryWindy' | 'veryWet' | 'veryUncomfortable')[] = ['veryHot','veryCold','veryWindy','veryWet','veryUncomfortable'];
      const map: Record<string, number> = {};
      names.forEach(n => { map[n] = 0; });
      ra.categories.forEach(c => { map[c.name] = c.probability; });

      const label = granularity === 'hourly'
        ? (w.time || String(idx))
        : granularity === 'daily'
          ? w.date.slice(5)
          : `${String(idx+1).padStart(2,'0')}. Ay`;

      return {
        label,
        veryHot: map['veryHot'],
        veryCold: map['veryCold'],
        veryWindy: map['veryWindy'],
        veryWet: map['veryWet'],
        veryUncomfortable: map['veryUncomfortable']
      };
    });

    setTrendData(data);
    setSelectedTrendIndex(0);
    // İlk noktayı seç ve üst verileri güncelle
    const first = series[0];
    const firstAnalysis = calculateRisks(first);
    setAnalysis(firstAnalysis);
    setConfidence(0.8);
    toast({ title: t('predictionAnalysisCompleted'), description: `${inferSeason(date)} ${t('season')} ${t('accordingTo')} ${points} ${t('pointRiskPrediction')} ${t('prepared')}.` });
  };

  const handleMultiLocationAnalysis = async () => {
    if (selectedCities.length === 0) {
      toast({
        title: t('error'),
        description: t('selectCity'),
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setActiveTab('multi');
    
    try {
      const results = [];
      
      for (const city of selectedCities) {
        try {
          const result = await fetchWeatherData({
            location: `${city.name}, Turkey`,
            date: format(multiLocationDate, 'yyyy-MM-dd'),
            time: multiLocationTime,
          });

          const riskAnalysis = calculateRisks(result.data);
          results.push({
            city,
            analysis: riskAnalysis,
            confidence: result.confidence,
            isLoading: false
          });
        } catch (error) {
          console.error(`Error analyzing ${city.name}:`, error);
          results.push({
            city,
            analysis: {} as RiskAnalysis,
            confidence: 0,
            isLoading: false,
            error: 'Analiz hatası'
          });
        }
      }
      
      setMultiLocationResults(results);
      setRegionComparisonData(results); // Bölge karşılaştırması için de aynı veriyi kullan
      
      console.log('✅ Çoklu lokasyon analizi tamamlandı:', results);
      console.log('✅ Bölge karşılaştırması verisi güncellendi:', results);
      
      toast({
        title: t('success'),
        description: `${selectedCities.length} ${t('analyzedCities')}`,
      });
    } catch (error) {
      console.error('Multi-location analysis error:', error);
      toast({
        title: t('error'),
        description: t('error'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Tarih değiştiğinde günlük/aylıkta seriyi yeniden üret (stabil akış için)
  useEffect(() => {
    if (trendData) {
      handleGenerateSynthetic();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, granularity]);

  const toggleDataSource = () => {
    const config = getApiConfig();
    const newMode = !config.useLiveData;
    // Canlı moda geçerken anahtar yoksa kullanıcıdan iste
    let keyToUse = NASA_POWER_KEY || config.apiKey || '';
    if (newMode && !keyToUse) {
      const entered = typeof window !== 'undefined' 
        ? window.prompt('NASA POWER API anahtarınızı girin:')
        : '';
      keyToUse = entered?.trim() || '';
      if (!keyToUse) {
        toast({
          title: 'API anahtarı gerekli',
          description: 'Canlı veriye geçmek için NASA POWER API anahtarı girin.',
          variant: 'destructive'
        });
        return; // Anahtar yoksa demo modda kal
      }
    }

    setApiConfig({ useLiveData: newMode, apiKey: keyToUse });
    setIsDemoMode(!newMode);
    
    toast({
      title: newMode ? t('liveData') : t('demoMode'),
      description: newMode 
        ? 'Canlı veri etkin'
        : t('usingFallbackData'),
    });
  };

  return (
    <div className="min-h-screen mobile-text relative overflow-hidden" style={{
      backgroundImage: `url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed'
    }}>
      {/* Ultra Profesyonel Arka Plan Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/30 via-blue-900/20 to-cyan-900/25"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-white/50 to-white/30"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50/20 via-transparent to-cyan-50/20"></div>
      
      {/* Profesyonel Parçacık Efektleri */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400/40 rounded-full animate-particle-float"></div>
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-cyan-400/50 rounded-full animate-particle-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-emerald-400/40 rounded-full animate-particle-float" style={{animationDelay: '4s'}}></div>
        <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-blue-300/60 rounded-full animate-particle-float" style={{animationDelay: '6s'}}></div>
        <div className="absolute bottom-1/3 right-1/2 w-2 h-2 bg-cyan-300/30 rounded-full animate-particle-float" style={{animationDelay: '8s'}}></div>
        <div className="absolute top-1/6 left-1/2 w-1 h-1 bg-emerald-300/40 rounded-full animate-particle-float" style={{animationDelay: '10s'}}></div>
        <div className="absolute bottom-1/6 right-1/6 w-1.5 h-1.5 bg-blue-200/50 rounded-full animate-particle-float" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-2/3 left-1/6 w-1 h-1 bg-cyan-200/40 rounded-full animate-particle-float" style={{animationDelay: '3s'}}></div>
        <div className="absolute bottom-1/2 left-2/3 w-1.5 h-1.5 bg-emerald-200/30 rounded-full animate-particle-float" style={{animationDelay: '5s'}}></div>
        <div className="absolute top-1/5 right-1/5 w-1 h-1 bg-blue-100/50 rounded-full animate-particle-float" style={{animationDelay: '7s'}}></div>
        <div className="absolute bottom-2/3 right-1/3 w-1 h-1 bg-cyan-100/40 rounded-full animate-particle-float" style={{animationDelay: '9s'}}></div>
      </div>
      <div className="relative z-10">
        <Header isDemoMode={isDemoMode} />
      </div>

      {/* Hero Section */}
      <section className="relative py-16 sm:py-24 overflow-hidden z-10">
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-white/20 shadow-lg mb-8">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-gray-700">Live Data Available</span>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-gray-700">NASA POWER API</span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black mb-6">
              <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent animate-text-glow">
                Advanced Weather
              </span>
              <br />
              <span className="bg-gradient-to-r from-emerald-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent">
                Risk Analysis
              </span>
            </h1>
            
            <p className="text-xl sm:text-2xl text-gray-600 font-medium mb-8 leading-relaxed">
              Real-time meteorological data analysis powered by NASA POWER API
              <br />
              <span className="text-lg text-gray-500">Predict, analyze, and visualize weather risks with AI-driven insights</span>
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  <span className="font-semibold">Real-time Data</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="font-semibold">AI Predictions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                  <span className="font-semibold">Risk Analysis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 py-6 sm:py-12 max-w-7xl mobile-scroll relative z-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6 mb-8 bg-white/60 backdrop-blur-md border border-white/30 shadow-xl rounded-2xl p-2">
            <TabsTrigger value="single" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-xl">
              <Play className="h-4 w-4" />
{t('singleLocation')}
            </TabsTrigger>
            <TabsTrigger value="multi" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-xl">
              <MapPin className="h-4 w-4" />
{t('multiLocation')}
            </TabsTrigger>
            <TabsTrigger value="comparison" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-xl">
              <BarChart3 className="h-4 w-4" />
{t('regionComparison')}
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-xl">
              <MapPin className="h-4 w-4" />
{t('map3D')}
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-slate-500 data-[state=active]:to-gray-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-xl">
              <BarChart3 className="h-4 w-4" />
              Anlık Panel
            </TabsTrigger>
            <TabsTrigger value="test" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-slate-500 data-[state=active]:to-slate-600 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-xl">
              <Database className="h-4 w-4" />
{t('nasaTest')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="single" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Left Panel - Input Form */}
          <Card className="lg:col-span-1 h-fit lg:sticky lg:top-24 animate-professional-slide-up bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-cyan-50/30 to-emerald-50/50 pointer-events-none"></div>
            <CardContent className="relative p-6 sm:p-8 space-y-6 sm:space-y-8">
              {/* Location */}
              <LocationInput value={location} onChange={setLocation} />

              {/* Date Picker */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  {t('date')}
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {date ? format(date, 'PPP') : t('selectDate')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-card" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={date}
                      onSelect={(d) => d && setDate(d)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Time Input */}
              <div className="space-y-2">
                <Label htmlFor="time">
                  {t('time')} <span className="text-muted-foreground text-xs">{t('optional')}</span>
                </Label>
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>

              {/* Analyze Button */}
              <Button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="w-full gap-3 mobile-tap bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 hover:from-blue-700 hover:via-cyan-700 hover:to-emerald-700 text-white font-semibold py-4 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border-0"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span className="text-lg">{t('fetchingData')}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-6 w-6" />
                    <span className="text-lg font-bold">{t('analyze')}</span>
                  </>
                )}
              </Button>

              {/* Forecast Analysis Controls */}
              <div className="space-y-2">
                <Label>{t('predictionChart')}</Label>
                <Select value={granularity} onValueChange={(v) => setGranularity(v as SeriesGranularity)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('selectDate')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">{t('hourly')} {t('predictionChart')} (24 {t('hourly')})</SelectItem>
                    <SelectItem value="daily">{t('daily')} {t('predictionChart')} (14 {t('daily')})</SelectItem>
                    <SelectItem value="monthly">{t('monthly')} {t('predictionChart')} (12 {t('monthly')})</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleGenerateSynthetic} variant="secondary" className="w-full mobile-tap bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border-0">{t('analyze')} {t('predictionChart')}</Button>
              </div>

              {/* Data Source Toggle */}
              <Button
                onClick={toggleDataSource}
                variant="outline"
                className="w-full gap-3 mobile-tap bg-white/80 hover:bg-white border-2 border-blue-200 hover:border-blue-400 text-blue-700 hover:text-blue-800 font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                <Database className="h-5 w-5" />
                <span className="font-medium">{t('toggleDataSource')}</span>
              </Button>

              {/* Presentation Mode */}
              {analysis && (
                <Button
                  onClick={() => setIsPresentationMode(true)}
                  variant="secondary"
                  className="w-full gap-3 mobile-tap bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 border-0"
                >
                  <Play className="h-5 w-5" />
                  <span className="font-medium">{t('presentationMode')}</span>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Right Panel - Results */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {analysis ? (
              <>
                {/* Explanation */}
                <Card className="animate-professional-fade-in-up bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-cyan-50/20 to-emerald-50/30 pointer-events-none"></div>
                  <CardContent className="relative p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg">
                        <BarChart3 className="h-6 w-6 text-white" />
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">{t('explanation')}</h2>
                    </div>
                    <p className="text-lg sm:text-xl leading-relaxed text-gray-700 font-medium">
                      {analysis.explanation}
                    </p>
                  </CardContent>
                </Card>

                {/* Risk Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {analysis.categories.map((category) => (
                    <RiskCard key={category.name} category={category} />
                  ))}
                </div>

                {/* Chart */}
                <RiskChart categories={analysis.categories} />

                {trendData && (
                  <RiskTrendChart 
                    data={trendData} 
                    title={t('riskDistribution')} 
                    onSelect={(idx) => {
                      setSelectedTrendIndex(idx);
                      // Seçilen noktayı mevcut analize yansıtmak için yeniden sentetik üretimle aynı hesaplamayı yapalım
                      const points = granularity === 'hourly' ? 24 : granularity === 'daily' ? 14 : 12;
                      const series = generateSyntheticSeries({ location: location || 'Synthetic', start: date, granularity, points });
                      const chosen = series[idx];
                      const ra = calculateRisks(chosen);
                      setAnalysis(ra);
                    }}
                  />
                )}

                {/* Weather Details */}
                <WeatherDetails 
                  weatherData={analysis.weatherData} 
                  confidence={confidence}
                />
              </>
            ) : (
              <Card className="animate-professional-scale-in bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 via-cyan-50/30 to-emerald-50/40 pointer-events-none"></div>
                <CardContent className="relative p-8 sm:p-16 text-center">
                  <div className="max-w-lg mx-auto space-y-6">
                    <div className="p-6 sm:p-8 bg-gradient-to-br from-blue-500 via-cyan-600 to-emerald-600 rounded-full w-24 h-24 sm:w-32 sm:h-32 mx-auto flex items-center justify-center shadow-2xl">
                      <Calendar className="h-12 w-12 sm:h-16 sm:w-16 text-white" />
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">{t('riskAnalysis')}</h2>
                    <p className="text-lg sm:text-xl text-gray-600 font-medium leading-relaxed">
                      {t('aboutText')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
          </TabsContent>

          <TabsContent value="multi" className="space-y-6">
            <div className="space-y-6">
              {/* Çoklu Lokasyon Tarih Seçici */}
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">{t('multiLocation')} {t('settings')}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="multi-date" className="flex items-center gap-2 text-sm sm:text-base">
                          <Calendar className="h-4 w-4 text-primary flex-shrink-0" />
{t('date')}
                        </Label>
                        <Input
                          id="multi-date"
                          type="date"
                          value={format(multiLocationDate, 'yyyy-MM-dd')}
                          onChange={(e) => handleMultiLocationDateChange(new Date(e.target.value))}
                          className="w-full text-sm sm:text-base"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="multi-time" className="flex items-center gap-2 text-sm sm:text-base">
                          <Clock className="h-4 w-4 text-primary flex-shrink-0" />
{t('time')}
                        </Label>
                        <Input
                          id="multi-time"
                          type="time"
                          value={multiLocationTime}
                          onChange={(e) => setMultiLocationTime(e.target.value)}
                          className="w-full text-sm sm:text-base"
                        />
                      </div>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-sm text-blue-800">
                        <strong>Analiz Tarihi:</strong> {format(multiLocationDate, 'dd.MM.yyyy')} - {multiLocationTime}
                      </div>
                      <div className="text-xs text-blue-600 mt-1">
                        Seçilen tarih ve saatteki NASA verileri ile analiz yapılacak. 
                        Tarih değiştirildiğinde otomatik olarak yeni veriler çekilecek.
                      </div>
                      {multiLocationResults.length > 0 && (
                        <div className="text-xs text-green-600 mt-2 flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span>Canlı veri güncelleme aktif - {multiLocationResults.length} şehir analiz edildi</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Region City Selector */}
                <RegionCitySelector
                  selectedCities={selectedCities}
                  onCitiesChange={setSelectedCities}
                  onAnalyzeAll={() => {
                    if (selectedCities.length > 0) {
                      handleMultiLocationAnalysis();
                    }
                  }}
                  isAnalyzing={isLoading}
                />

                {/* Multi Location Analysis */}
                {selectedCities.length > 0 && (
                  <MultiLocationAnalysis
                    cities={selectedCities}
                    date={multiLocationDate}
                    time={multiLocationTime}
                    onComplete={(results) => {
                      setMultiLocationResults(results);
                      setActiveTab('comparison');
                    }}
                  />
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6">
            {regionComparisonData.length > 0 ? (
              <RegionComparison 
                analyses={regionComparisonData} 
                selectedDate={multiLocationDate}
                onDateChange={handleMultiLocationDateChange}
              />
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="space-y-4">
                    <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                    <h3 className="text-lg font-semibold">{t('regionComparison')}</h3>
                    <p className="text-muted-foreground">
                      {t('toViewRegionComparison')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="map" className="space-y-6">
            {regionComparisonData.length > 0 ? (
              <ErrorBoundary>
                <div className="space-y-6">
                  {/* 3D Harita Tarih Seçici ve Canlı Veri */}
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-lg font-semibold">{t('map3D')} {t('turkey')}</h3>
                            <p className="text-muted-foreground text-sm">
                              {t('viewCityRisks')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => {
                                // Çoklu lokasyon verilerini 3D harita için güncelle
                                handleMultiLocationAnalysis();
                              }}
                              disabled={isLoading}
                              size="sm"
                              variant="outline"
                              className="flex items-center gap-2"
                            >
                              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                              {isLoading ? 'Güncelleniyor...' : 'Canlı Veri Güncelle'}
                            </Button>
                            <div className="px-3 py-1 rounded text-sm bg-green-100 text-green-800 border border-green-200">
                              ✅ 2D Harita Aktif
                            </div>
                          </div>
                        </div>
                        
                        {/* Tarih ve İstatistik Bilgileri */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="text-center">
                            <div className="flex items-center justify-center gap-1 text-lg font-bold text-blue-600">
                              <Calendar className="h-4 w-4" />
                              {format(multiLocationDate, 'dd.MM.yyyy')}
                            </div>
                            <div className="text-xs text-blue-600">Analiz Tarihi</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-600">
                              {regionComparisonData.length}
                            </div>
                            <div className="text-xs text-blue-600">Analiz Edilen Şehir</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-orange-600">
                              {regionComparisonData.length > 0 ? Math.round(regionComparisonData.reduce((sum, a) => sum + a.confidence, 0) / regionComparisonData.length * 100) : 0}%
                            </div>
                            <div className="text-xs text-blue-600">Ortalama Güven</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-600">
                              {regionComparisonData.filter(a => a.source === 'nasa').length}
                            </div>
                            <div className="text-xs text-blue-600">NASA Verisi</div>
                          </div>
                        </div>

                        <div className="p-4 bg-green-100 rounded-lg border border-green-200">
                          <h4 className="text-sm font-medium mb-2 text-green-800">🗺️ Canlı Harita Görünümü</h4>
                          <p className="text-xs text-green-600 mb-4">
                            Harita üzerindeki tüm veriler NASA API'den canlı olarak çekilmektedir. 
                            Seçilen tarih ve saatteki gerçek hava durumu verileri gösterilmektedir.
                          </p>
                          <div className="flex items-center gap-4 text-xs text-green-700">
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 rounded-full bg-red-500"></div>
                              <span>Yüksek Risk (80%+)</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                              <span>Orta Risk (40-80%)</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 rounded-full bg-green-500"></div>
                              <span>Düşük Risk (0-40%)</span>
                            </div>
                          </div>
                        </div>
                        
                        <Simple3DTurkeyMap 
                          analyses={regionComparisonData}
                          onCitySelect={(city) => {
                            console.log('Selected city:', city);
                          }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Canlı Grafikler */}
                  <ProfessionalCharts analyses={regionComparisonData} />
                </div>
              </ErrorBoundary>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="space-y-4">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto" />
                    <h3 className="text-lg font-semibold">{t('map3D')}</h3>
                    <p className="text-muted-foreground">
                      {t('toViewMap')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            {multiLocationResults.length > 0 ? (
              <RealTimeDashboard 
                analyses={multiLocationResults}
                onRefresh={() => {
                  // Refresh logic here
                  console.log('Refreshing data...');
                }}
              />
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="space-y-4">
                    <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                    <h3 className="text-lg font-semibold">{t('liveData')} {t('dashboard')}</h3>
                    <p className="text-muted-foreground">
                      {t('toViewInstantPanel')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="test" className="space-y-6">
            <NasaApiTest />
          </TabsContent>
        </Tabs>
      </main>

      {/* Presentation Mode Overlay */}
      {isPresentationMode && analysis && (
        <PresentationMode
          analysis={analysis}
          confidence={confidence}
          onExit={() => setIsPresentationMode(false)}
        />
      )}
    </div>
  );
};

export default Index;
