import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { MapPin, TrendingUp, AlertTriangle, Thermometer, Wind, Droplets, RefreshCw, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';
import { fetchWeatherData } from '@/lib/weatherApi';
import { calculateRisks } from '@/lib/riskCalculator';
import { format } from 'date-fns';

interface LocationAnalysis {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
}

interface RegionComparisonProps {
  analyses: LocationAnalysis[];
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
}

export const RegionComparison = ({ analyses, selectedDate, onDateChange }: RegionComparisonProps) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liveAnalyses, setLiveAnalyses] = useState<LocationAnalysis[]>(analyses);
  const [currentDate, setCurrentDate] = useState(selectedDate || new Date());
  
  const completedAnalyses = liveAnalyses.filter(a => !a.isLoading && !a.error);
  const errorAnalyses = liveAnalyses.filter(a => a.error);
  
  // Canlı veri güncelleme fonksiyonu
  const refreshLiveData = async () => {
    if (isRefreshing) return;
    
    setIsRefreshing(true);
    console.log('🔄 Bölge karşılaştırması canlı veri güncelleniyor...', {
      date: format(currentDate, 'yyyy-MM-dd'),
      cityCount: analyses.length
    });
    
    try {
      // Her şehir için ayrı ayrı NASA API'den veri çek
      const updatedAnalyses = await Promise.all(
        analyses.map(async (analysis, index) => {
          try {
            console.log(`🌍 ${analysis.city.name} için NASA API verisi çekiliyor...`, {
              city: analysis.city.name,
              coordinates: analysis.city.coordinates,
              date: format(currentDate, 'yyyy-MM-dd')
            });
            
            const result = await fetchWeatherData({
              location: `${analysis.city.name}, Turkey`,
              date: format(currentDate, 'yyyy-MM-dd'),
              time: '12:00'
            });
            
            console.log(`✅ ${analysis.city.name} NASA verisi alındı:`, {
              temperature: result.data.temperature,
              humidity: result.data.humidity,
              windSpeed: result.data.windSpeed,
              source: result.source,
              confidence: result.confidence
            });
            
            const riskAnalysis = calculateRisks(result.data);
            
            console.log(`📊 ${analysis.city.name} risk analizi:`, {
              categories: riskAnalysis.categories.map(c => ({ name: c.name, probability: c.probability })),
              confidence: result.confidence
            });
            
            return {
              ...analysis,
              analysis: riskAnalysis,
              confidence: result.confidence,
              isLoading: false,
              error: undefined,
              nasaData: result.nasaData,
              source: result.source
            };
          } catch (error) {
            console.error(`❌ ${analysis.city.name} için hata:`, error);
            return {
              ...analysis,
              error: error instanceof Error ? error.message : 'Bilinmeyen hata',
              isLoading: false
            };
          }
        })
      );
      
      setLiveAnalyses(updatedAnalyses);
      console.log('✅ Bölge karşılaştırması canlı veri güncellendi:', {
        totalCities: updatedAnalyses.length,
        successfulCities: updatedAnalyses.filter(a => !a.error).length,
        failedCities: updatedAnalyses.filter(a => a.error).length
      });
    } catch (error) {
      console.error('❌ Bölge karşılaştırması güncelleme hatası:', error);
    } finally {
      setIsRefreshing(false);
    }
  };
  
  // Tarih değiştiğinde veri güncelle
  useEffect(() => {
    if (selectedDate && selectedDate.getTime() !== currentDate.getTime()) {
      setCurrentDate(selectedDate);
      // Ana sayfadan gelen veriyi kullan, ayrı API çağrısı yapma
      console.log('🔄 Bölge karşılaştırması tarih değişti, ana sayfadan veri bekleniyor...');
    }
  }, [selectedDate]);
  
  // Ana sayfadan gelen veriyi güncelle
  useEffect(() => {
    if (analyses && analyses.length > 0) {
      setLiveAnalyses(analyses);
      console.log('✅ Bölge karşılaştırması verisi ana sayfadan güncellendi:', analyses.length, 'şehir');
    }
  }, [analyses]);
  
  // Group analyses by region
  const analysesByRegion = completedAnalyses.reduce((acc, analysis) => {
    const region = analysis.city.region;
    if (!acc[region]) {
      acc[region] = [];
    }
    acc[region].push(analysis);
    return acc;
  }, {} as Record<string, LocationAnalysis[]>);

  // Calculate region averages
  const regionAverages = Object.entries(analysesByRegion).map(([region, regionAnalyses]) => {
    const avgConfidence = regionAnalyses.reduce((sum, a) => sum + a.confidence, 0) / regionAnalyses.length;
    
    const avgRisks = {
      veryHot: 0,
      veryCold: 0,
      veryWindy: 0,
      veryWet: 0,
      veryUncomfortable: 0
    };

    regionAnalyses.forEach(analysis => {
      analysis.analysis.categories.forEach(category => {
        if (category.name in avgRisks) {
          avgRisks[category.name as keyof typeof avgRisks] += category.probability;
        }
      });
    });

    Object.keys(avgRisks).forEach(key => {
      avgRisks[key as keyof typeof avgRisks] /= regionAnalyses.length;
    });

    return {
      region,
      cityCount: regionAnalyses.length,
      avgConfidence,
      avgRisks,
      analyses: regionAnalyses
    };
  });

  const getRiskIcon = (riskType: string) => {
    switch (riskType) {
      case 'veryHot': return <Thermometer className="h-4 w-4 text-red-500" />;
      case 'veryCold': return <Thermometer className="h-4 w-4 text-blue-500" />;
      case 'veryWindy': return <Wind className="h-4 w-4 text-gray-500" />;
      case 'veryWet': return <Droplets className="h-4 w-4 text-blue-400" />;
      case 'veryUncomfortable': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      default: return null;
    }
  };

  const getRiskColor = (riskType: string) => {
    switch (riskType) {
      case 'veryHot': return 'text-red-600 bg-red-50';
      case 'veryCold': return 'text-blue-600 bg-blue-50';
      case 'veryWindy': return 'text-gray-600 bg-gray-50';
      case 'veryWet': return 'text-blue-600 bg-blue-50';
      case 'veryUncomfortable': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getRiskLabel = (riskType: string) => {
    switch (riskType) {
      case 'veryHot': return 'Çok Sıcak';
      case 'veryCold': return 'Çok Soğuk';
      case 'veryWindy': return 'Çok Rüzgarlı';
      case 'veryWet': return 'Çok Islak';
      case 'veryUncomfortable': return 'Çok Rahatsız';
      default: return riskType;
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Bölge Karşılaştırması</h3>
            <div className="flex gap-2">
              <Button
                onClick={refreshLiveData}
                disabled={isRefreshing}
                size="sm"
                variant="outline"
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Güncelleniyor...' : 'Canlı Veri Güncelle'}
              </Button>
              <Badge variant="outline">
                {completedAnalyses.length} Şehir Analiz Edildi
              </Badge>
              {errorAnalyses.length > 0 && (
                <Badge variant="destructive">
                  {errorAnalyses.length} Hata
                </Badge>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {Object.keys(analysesByRegion).length}
              </div>
              <div className="text-sm text-muted-foreground">Bölge</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {completedAnalyses.length}
              </div>
              <div className="text-sm text-muted-foreground">Başarılı Analiz</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {Math.round(completedAnalyses.reduce((sum, a) => sum + a.confidence, 0) / completedAnalyses.length * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">Ortalama Güven</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {completedAnalyses.filter(a => a.source === 'nasa').length}
              </div>
              <div className="text-sm text-muted-foreground">NASA Verisi</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-lg font-bold text-blue-600">
                <Calendar className="h-4 w-4" />
                {format(currentDate, 'dd.MM.yyyy')}
              </div>
              <div className="text-sm text-muted-foreground">Analiz Tarihi</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Region Tabs */}
      <Tabs defaultValue={Object.keys(analysesByRegion)[0]} className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          {Object.keys(analysesByRegion).map((region) => (
            <TabsTrigger key={region} value={region}>
              {region}
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.entries(analysesByRegion).map(([region, regionAnalyses]) => (
          <TabsContent key={region} value={region} className="space-y-4">
            {/* Region Summary */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold">{region} Bölgesi</h4>
                  <Badge variant="outline">
                    {regionAnalyses.length} Şehir
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {Object.entries(regionAverages.find(r => r.region === region)?.avgRisks || {}).map(([riskType, avgValue]) => (
                    <div key={riskType} className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        {getRiskIcon(riskType)}
                        <span className="text-sm font-medium">
                          {getRiskLabel(riskType)}
                        </span>
                      </div>
                      <div className="text-2xl font-bold">
                        %{Math.round(avgValue)}
                      </div>
                      <Progress 
                        value={avgValue} 
                        className="w-full mt-1"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Individual Cities */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {regionAnalyses.map((analysis) => (
                <Card key={analysis.city.id}>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary" />
                          <span className="font-medium">{analysis.city.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            %{Math.round(analysis.confidence * 100)}
                          </Badge>
                          {analysis.source && (
                            <Badge variant="secondary" className="text-xs">
                              {analysis.source === 'nasa' ? '🚀 NASA' : 
                               analysis.source === 'live' ? '🌐 Canlı' : '📊 Demo'}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {analysis.analysis.categories.map((category) => (
                          <div key={category.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getRiskIcon(category.name)}
                              <span className="text-sm">{getRiskLabel(category.name)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">
                                %{category.probability}
                              </span>
                              <Progress 
                                value={category.probability} 
                                className="w-16 h-2"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};
