import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/hooks/useLanguage';
import { useScrollAnimations } from '@/hooks/useScrollAnimations';

// Ultra Professional Components
import UltraHero from '@/components/UltraHero';
import UltraMapSection from '@/components/UltraMapSection';

// Original Components
import Header from '@/components/Header';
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
import Real3DTurkeyMap from '@/components/Real3DTurkeyMap';
import Advanced3DTurkeyMap from '@/components/Advanced3DTurkeyMap';
import Simple3DTurkeyMap from '@/components/Simple3DTurkeyMap';
import { RealTimeDashboard } from '@/components/RealTimeDashboard';
import { ProfessionalCharts } from '@/components/ProfessionalCharts';

// UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, MapPin, AlertTriangle, TrendingUp, BarChart3, Globe, Zap, RefreshCw, Play, Database, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Data
import { generateSyntheticWeatherData } from '@/lib/syntheticWeather';
import { calculateRisks } from '@/lib/riskCalculator';
import { TURKEY_REGIONS } from '@/data/turkeyRegions';

const UltraIndex: React.FC = () => {
  const { t } = useLanguage();
  const sectionRef = useScrollAnimations();
  const [activeTab, setActiveTab] = useState('single');
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState('12:00');
  const [location, setLocation] = useState('');
  const [weatherData, setWeatherData] = useState<any>(null);
  const [riskAnalysis, setRiskAnalysis] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [multiLocationData, setMultiLocationData] = useState<any[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(true);

  // Demo mode toggle
  const toggleDemoMode = () => {
    setIsDemoMode(!isDemoMode);
    toast.success(isDemoMode ? t('liveDataEnabled') : t('demoModeEnabled'));
  };

  // Generate synthetic data for demo
  const generateDemoData = () => {
    if (!location) {
      toast.error(t('pleaseEnterLocation'));
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const syntheticData = generateSyntheticWeatherData(location, selectedDate);
      const risk = calculateRisks(syntheticData);
      
      setWeatherData(syntheticData);
      setRiskAnalysis(risk);
      setIsLoading(false);
      
      toast.success(t('analysisComplete'));
    }, 2000);
  };

  // Handle location change
  const handleLocationChange = (newLocation: string) => {
    setLocation(newLocation);
  };

  // Handle date change
  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  // Handle time change
  const handleTimeChange = (time: string) => {
    setSelectedTime(time);
  };

  // Handle region selection
  const handleRegionChange = (regions: string[]) => {
    setSelectedRegions(regions);
  };

  // Handle city selection
  const handleCityChange = (cities: string[]) => {
    setSelectedCities(cities);
  };

  // Generate multi-location data
  const generateMultiLocationData = () => {
    if (selectedCities.length === 0) {
      toast.error(t('pleaseSelectCities'));
      return;
    }

    const data = selectedCities.map(city => {
      const syntheticData = generateSyntheticWeatherData(city, selectedDate);
      const risk = calculateRisks(syntheticData);
      return {
        city,
        data: syntheticData,
        risk
      };
    });

    setMultiLocationData(data);
    toast.success(t('multiLocationAnalysisComplete'));
  };

  if (isPresentationMode) {
    return (
      <PresentationMode
        weatherData={weatherData}
        riskAnalysis={riskAnalysis}
        onExit={() => setIsPresentationMode(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Ultra Hero Section */}
      <UltraHero />

      {/* Ultra Map Section */}
      <UltraMapSection />

      {/* Main Content */}
      <section ref={sectionRef} className="py-20 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <div className="container mx-auto px-6">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-16 fade-in"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
          >
            <Badge className="mb-4 px-4 py-2 bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              {t('analysisTools')}
            </Badge>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {t('riskAnalysis')}
              </span>
            </h2>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              {t('analysisDescription')}
            </p>
          </motion.div>

          {/* Demo Mode Toggle */}
          <motion.div 
            className="flex justify-center mb-8 fade-in"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Button
              onClick={toggleDemoMode}
              variant={isDemoMode ? "default" : "outline"}
              className={`px-6 py-3 rounded-full transition-all duration-300 ${
                isDemoMode 
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' 
                  : 'bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20'
              }`}
            >
              <Database className="w-4 h-4 mr-2" />
              {isDemoMode ? t('demoMode') : t('liveData')}
            </Button>
          </motion.div>

          {/* Main Tabs */}
          <motion.div 
            className="max-w-6xl mx-auto fade-in"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-6 bg-white/10 backdrop-blur-sm border-white/20 rounded-2xl p-2">
                <TabsTrigger 
                  value="single" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-xl transition-all duration-300"
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  {t('singleLocation')}
                </TabsTrigger>
                <TabsTrigger 
                  value="multi" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-xl transition-all duration-300"
                >
                  <Globe className="w-4 h-4 mr-2" />
                  {t('multiLocation')}
                </TabsTrigger>
                <TabsTrigger 
                  value="region" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-xl transition-all duration-300"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  {t('regionComparison')}
                </TabsTrigger>
                <TabsTrigger 
                  value="map" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-xl transition-all duration-300"
                >
                  <Globe className="w-4 h-4 mr-2" />
                  {t('3dMap')}
                </TabsTrigger>
                <TabsTrigger 
                  value="realtime" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-xl transition-all duration-300"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  {t('realtimePanel')}
                </TabsTrigger>
                <TabsTrigger 
                  value="nasa" 
                  className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/70 rounded-xl transition-all duration-300"
                >
                  <Database className="w-4 h-4 mr-2" />
                  {t('nasaTest')}
                </TabsTrigger>
              </TabsList>

              {/* Single Location Analysis */}
              <TabsContent value="single" className="mt-8">
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 rounded-3xl overflow-hidden">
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
                          onChange={handleLocationChange}
                          placeholder={t('locationPlaceholder')}
                        />
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-white/80 mb-2 block">{t('date')}</Label>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="w-full justify-start text-left font-normal bg-white/10 border-white/20 text-white hover:bg-white/20"
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {format(selectedDate, 'dd/MM/yyyy', { locale: tr })}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0 bg-slate-800 border-white/20">
                                <Calendar
                                  mode="single"
                                  selected={selectedDate}
                                  onSelect={handleDateChange}
                                  initialFocus
                                  className="bg-slate-800 text-white"
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                          
                          <div>
                            <Label className="text-white/80 mb-2 block">{t('time')}</Label>
                            <Input
                              type="time"
                              value={selectedTime}
                              onChange={(e) => handleTimeChange(e.target.value)}
                              className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
                            />
                          </div>
                        </div>

                        <Button
                          onClick={generateDemoData}
                          disabled={isLoading || !location}
                          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105"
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
                      </div>

                      {/* Results Section */}
                      <div className="space-y-6">
                        {weatherData && riskAnalysis && (
                          <>
                            <RiskCard
                              riskAnalysis={riskAnalysis}
                              weatherData={weatherData}
                              location={location}
                            />
                            
                            <div className="grid grid-cols-2 gap-4">
                              <Button
                                onClick={() => setIsPresentationMode(true)}
                                className="bg-white/10 hover:bg-white/20 text-white border-white/20"
                              >
                                <Play className="w-4 h-4 mr-2" />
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
                      </div>
                    </div>

                    {/* Charts Section */}
                    {weatherData && riskAnalysis && (
                      <div className="mt-8 space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          <RiskChart riskAnalysis={riskAnalysis} />
                          <RiskTrendChart riskAnalysis={riskAnalysis} />
                        </div>
                        
                        <WeatherDetails weatherData={weatherData} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Multi Location Analysis */}
              <TabsContent value="multi" className="mt-8">
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 rounded-3xl overflow-hidden">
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
                      selectedRegions={selectedRegions}
                      selectedCities={selectedCities}
                      onRegionChange={handleRegionChange}
                      onCityChange={handleCityChange}
                    />
                    
                    <div className="mt-6">
                      <Button
                        onClick={generateMultiLocationData}
                        disabled={selectedCities.length === 0}
                        className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105"
                      >
                        <BarChart3 className="w-4 h-4 mr-2" />
                        {t('analyzeMultipleLocations')}
                      </Button>
                    </div>

                    {multiLocationData.length > 0 && (
                      <MultiLocationAnalysis data={multiLocationData} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Region Comparison */}
              <TabsContent value="region" className="mt-8">
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 rounded-3xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-orange-500/20 to-red-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <BarChart3 className="w-6 h-6" />
                      {t('regionComparison')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('regionComparisonDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-8">
                    <RegionComparison />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 3D Map */}
              <TabsContent value="map" className="mt-8">
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 rounded-3xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <Globe className="w-6 h-6" />
                      {t('3dMap')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('3dMapDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Simple3DTurkeyMap 
                      analyses={[]}
                      onCitySelect={(city) => {
                        console.log('Selected city:', city);
                      }}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Real-time Dashboard */}
              <TabsContent value="realtime" className="mt-8">
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 rounded-3xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <Zap className="w-6 h-6" />
                      {t('realtimePanel')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('realtimePanelDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-8">
                    <RealTimeDashboard />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* NASA Test */}
              <TabsContent value="nasa" className="mt-8">
                <Card className="bg-white/5 backdrop-blur-sm border-white/10 rounded-3xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-8">
                    <CardTitle className="text-2xl text-white flex items-center gap-3">
                      <Database className="w-6 h-6" />
                      {t('nasaTest')}
                    </CardTitle>
                    <CardDescription className="text-white/70 text-lg">
                      {t('nasaTestDescription')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-8">
                    <ProfessionalCharts />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default UltraIndex;
