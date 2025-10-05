import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RiskCard } from '@/components/RiskCard';
import { RiskChart } from '@/components/RiskChart';
import { RealDataTable } from '@/components/RealDataTable';
import { PredictionCharts } from '@/components/PredictionCharts';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis, EnhancedRiskAnalysis, calculateEnhancedRisks } from '@/lib/riskCalculator';
import { fetchWeatherData } from '@/lib/weatherApi';
import { format } from 'date-fns';
import { Loader2, MapPin, TrendingUp, AlertTriangle } from 'lucide-react';

interface LocationAnalysis {
  city: City;
  analysis: EnhancedRiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
  nasaData?: any;
  source?: 'nasa' | 'live' | 'fallback';
}

interface MultiLocationAnalysisProps {
  cities: City[];
  date: Date;
  time: string;
  onComplete: (results: LocationAnalysis[]) => void;
}

export const MultiLocationAnalysis = ({ 
  cities, 
  date, 
  time, 
  onComplete 
}: MultiLocationAnalysisProps) => {
  const [analyses, setAnalyses] = useState<LocationAnalysis[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    setCurrentIndex(0);
    setCompletedCount(0);
    
    const initialAnalyses: LocationAnalysis[] = cities.map(city => ({
      city,
      analysis: {} as EnhancedRiskAnalysis,
      confidence: 0,
      isLoading: true,
      error: undefined,
      nasaData: undefined,
      source: undefined
    }));
    
    setAnalyses(initialAnalyses);

    const finalResults: LocationAnalysis[] = [];

    // Analyze each city sequentially
    for (let i = 0; i < cities.length; i++) {
      setCurrentIndex(i);
      
      try {
        const city = cities[i];
        const result = await fetchWeatherData({
          location: `${city.name}, Turkey`,
          date: format(date, 'yyyy-MM-dd'),
          time,
        });

        // NASA verileri ile gelişmiş risk analizi
        const riskAnalysis = calculateEnhancedRisks(
          result.data,
          result.nasaData?.current,
          result.nasaData?.trends
        );
        
        const analysisResult = {
          city,
          analysis: riskAnalysis,
          confidence: result.confidence,
          isLoading: false,
          nasaData: result.nasaData,
          source: result.source
        };
        
        setAnalyses(prev => prev.map((analysis, index) => 
          index === i ? analysisResult : analysis
        ));
        
        finalResults.push(analysisResult);
        setCompletedCount(i + 1);
        
        // Small delay to show progress
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`Error analyzing ${cities[i].name}:`, error);
        
        const errorResult = {
          city: cities[i],
          analysis: {} as EnhancedRiskAnalysis,
          confidence: 0,
          isLoading: false,
          error: 'Analiz hatası',
          nasaData: undefined,
          source: undefined
        };
        
        setAnalyses(prev => prev.map((analysis, index) => 
          index === i ? errorResult : analysis
        ));
        
        finalResults.push(errorResult);
        setCompletedCount(i + 1);
      }
    }
    
    setIsAnalyzing(false);
    onComplete(finalResults);
  };

  const progress = cities.length > 0 ? (completedCount / cities.length) * 100 : 0;
  const currentCity = cities[currentIndex];

  return (
    <div className="space-y-4">
      {/* Progress */}
      {isAnalyzing && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Analiz Ediliyor: {currentCity?.name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {completedCount}/{cities.length}
                </span>
              </div>
              <Progress value={progress} className="w-full" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Hava durumu verileri alınıyor...</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Start Analysis Button */}
      {!isAnalyzing && analyses.length === 0 && (
        <Card>
          <CardContent className="p-4 text-center">
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2">
                <MapPin className="h-6 w-6 text-primary" />
                <h3 className="text-lg font-semibold">
                  {cities.length} Şehir Analizi
                </h3>
              </div>
              <p className="text-muted-foreground">
                Seçilen şehirler için hava durumu risk analizi yapılacak
              </p>
              <Button onClick={startAnalysis} size="lg" className="w-full">
                <TrendingUp className="h-4 w-4 mr-2" />
                Analizi Başlat
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {analyses.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Analiz Sonuçları</h3>
            <Badge variant="outline">
              {completedCount}/{cities.length} Tamamlandı
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyses.map((analysis, index) => (
              <Card key={analysis.city.id} className="relative">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* City Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span className="font-medium">{analysis.city.name}</span>
                      </div>
                      {analysis.isLoading && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      {analysis.error && (
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      )}
                    </div>

                    {/* Error State */}
                    {analysis.error && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          {analysis.error}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* Analysis Results */}
                    {!analysis.isLoading && !analysis.error && analysis.analysis.categories && (
                      <div className="space-y-3">
                        {/* Veri Kaynağı ve Güven */}
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-muted-foreground">
                            Güven: %{Math.round(analysis.confidence * 100)}
                          </div>
                          {analysis.source && (
                            <Badge variant="secondary" className="text-xs">
                              {analysis.source === 'nasa' ? '🚀 NASA' : 
                               analysis.source === 'live' ? '🌐 Canlı' : '📊 Demo'}
                            </Badge>
                          )}
                        </div>

                        {/* Risk Kategorileri */}
                        <div className="space-y-2">
                          {analysis.analysis.categories.slice(0, 2).map((category) => (
                            <RiskCard 
                              key={category.name} 
                              category={category}
                              analysis={analysis.analysis}
                              showNasaData={true}
                            />
                          ))}
                        </div>

                        {/* Risk Grafiği */}
                        {analysis.analysis.categories.length > 0 && (
                          <div className="mt-3">
                            <RiskChart 
                              categories={analysis.analysis.categories}
                              analysis={analysis.analysis}
                              showNasaData={true}
                            />
                          </div>
                        )}

                        {/* Gerçek Veri Tablosu */}
                        {analysis.nasaData && (
                          <div className="mt-4">
                            <RealDataTable 
                              nasaData={analysis.nasaData.current ? [analysis.nasaData.current] : []}
                              cityName={analysis.city.name}
                              source={analysis.source || 'fallback'}
                            />
                          </div>
                        )}

                        {/* Tahmin Grafikleri */}
                        {analysis.nasaData && (
                          <div className="mt-4">
                            <PredictionCharts 
                              nasaData={analysis.nasaData.current ? [analysis.nasaData.current] : []}
                              cityName={analysis.city.name}
                              source={analysis.source || 'fallback'}
                            />
                          </div>
                        )}

                        {/* NASA Uyarıları */}
                        {analysis.analysis.alerts && analysis.analysis.alerts.length > 0 && (
                          <div className="mt-3 p-2 bg-orange-50 rounded-lg border border-orange-200">
                            <div className="text-xs font-medium text-orange-800 mb-1">Uyarılar:</div>
                            <div className="space-y-1">
                              {analysis.analysis.alerts.slice(0, 2).map((alert, index) => (
                                <div key={index} className="text-xs text-orange-700">
                                  {alert}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
