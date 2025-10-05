import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis, EnhancedRiskAnalysis } from '@/lib/riskCalculator';
import { 
  Thermometer, 
  Wind, 
  Droplets, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import { NasaWeatherCharts } from './NasaWeatherCharts';
import { RealDataTable } from './RealDataTable';
import { PredictionCharts } from './PredictionCharts';

interface LocationAnalysis {
  city: City;
  analysis: EnhancedRiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
  nasaData?: any;
  source?: 'nasa' | 'live' | 'fallback';
}

interface ProfessionalChartsProps {
  analyses: LocationAnalysis[];
}

export const ProfessionalCharts = ({ analyses }: ProfessionalChartsProps) => {
  const completedAnalyses = analyses.filter(a => !a.isLoading && !a.error);
  
  // Calculate statistics
  const totalCities = analyses.length;
  const successfulAnalyses = completedAnalyses.length;
  const averageConfidence = completedAnalyses.reduce((sum, a) => sum + a.confidence, 0) / completedAnalyses.length;
  
  // Risk distribution
  const riskDistribution = {
    veryHot: 0,
    veryCold: 0,
    veryWindy: 0,
    veryWet: 0,
    veryUncomfortable: 0
  };

  completedAnalyses.forEach(analysis => {
    analysis.analysis.categories.forEach(category => {
      if (category.name in riskDistribution) {
        riskDistribution[category.name as keyof typeof riskDistribution] += category.probability;
      }
    });
  });

  // Average risks
  Object.keys(riskDistribution).forEach(key => {
    riskDistribution[key as keyof typeof riskDistribution] /= completedAnalyses.length;
  });

  // Top risky cities
  const topRiskyCities = completedAnalyses
    .map(analysis => ({
      city: analysis.city,
      maxRisk: Math.max(...analysis.analysis.categories.map(c => c.probability)),
      analysis
    }))
    .sort((a, b) => b.maxRisk - a.maxRisk)
    .slice(0, 5);

  // Risk trends by region
  const regionRisks = completedAnalyses.reduce((acc, analysis) => {
    const region = analysis.city.region;
    if (!acc[region]) {
      acc[region] = { total: 0, count: 0, maxRisk: 0 };
    }
    const maxRisk = Math.max(...analysis.analysis.categories.map(c => c.probability));
    acc[region].total += maxRisk;
    acc[region].count += 1;
    acc[region].maxRisk = Math.max(acc[region].maxRisk, maxRisk);
    return acc;
  }, {} as Record<string, { total: number; count: number; maxRisk: number }>);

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
      case 'veryHot': return 'bg-red-500';
      case 'veryCold': return 'bg-blue-500';
      case 'veryWindy': return 'bg-gray-500';
      case 'veryWet': return 'bg-blue-400';
      case 'veryUncomfortable': return 'bg-orange-500';
      default: return 'bg-gray-500';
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
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Toplam Şehir</p>
                <p className="text-2xl font-bold">{totalCities}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Başarılı Analiz</p>
                <p className="text-2xl font-bold text-green-600">{successfulAnalyses}</p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ortalama Güven</p>
                <p className="text-2xl font-bold text-blue-600">
                  %{Math.round(averageConfidence * 100)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">En Yüksek Risk</p>
                <p className="text-2xl font-bold text-red-600">
                  %{Math.round(Math.max(...completedAnalyses.map(a => 
                    Math.max(...a.analysis.categories.map(c => c.probability))
                  )))}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Distribution */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Risk Dağılımı
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {Object.entries(riskDistribution).map(([riskType, avgValue]) => (
              <div key={riskType} className="space-y-2">
                <div className="flex items-center gap-2">
                  {getRiskIcon(riskType)}
                  <span className="text-sm font-medium">{getRiskLabel(riskType)}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">%{Math.round(avgValue)}</span>
                    <Badge variant="outline" className={getRiskColor(riskType)}>
                      {avgValue > 60 ? 'Yüksek' : avgValue > 40 ? 'Orta' : 'Düşük'}
                    </Badge>
                  </div>
                  <Progress value={avgValue} className="w-full" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Risky Cities */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            En Riskli Şehirler
          </h3>
          <div className="space-y-3">
            {topRiskyCities.map((item, index) => (
              <div key={item.city.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium">{item.city.name}</div>
                    <div className="text-sm text-muted-foreground">{item.city.region}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">%{Math.round(item.maxRisk)}</div>
                    <div className="text-xs text-muted-foreground">Maksimum Risk</div>
                  </div>
                  <div className="w-16">
                    <Progress value={item.maxRisk} className="w-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regional Analysis */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Bölgesel Risk Analizi
          </h3>
          <div className="space-y-4">
            {Object.entries(regionRisks).map(([region, data]) => {
              const avgRisk = data.total / data.count;
              return (
                <div key={region} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{region}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {data.count} şehir
                      </span>
                      <Badge variant="outline">
                        Ort. %{Math.round(avgRisk)}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Progress value={avgRisk} className="w-full" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>En Düşük: %0</span>
                      <span>En Yüksek: %{Math.round(data.maxRisk)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Risk Heatmap */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Risk Isı Haritası
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {completedAnalyses.map((analysis) => {
              const maxRisk = Math.max(...analysis.analysis.categories.map(c => c.probability));
              const riskLevel = maxRisk > 80 ? 'bg-red-500' : 
                              maxRisk > 60 ? 'bg-orange-500' : 
                              maxRisk > 40 ? 'bg-yellow-500' : 
                              maxRisk > 20 ? 'bg-green-500' : 'bg-blue-500';
              
              return (
                <div 
                  key={analysis.city.id} 
                  className={`${riskLevel} text-white p-2 rounded text-center text-xs font-medium`}
                  title={`${analysis.city.name}: %${Math.round(maxRisk)} risk`}
                >
                  {analysis.city.name}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* NASA Veri Kaynağı Analizi */}
      {completedAnalyses.some(a => a.source === 'nasa') && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold">NASA Veri Analizi</h3>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                🚀 NASA POWER API
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* NASA Veri Kalitesi */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Veri Kalitesi</h4>
                <div className="space-y-1">
                  {completedAnalyses
                    .filter(a => a.source === 'nasa')
                    .map(analysis => (
                      <div key={analysis.city.id} className="flex items-center justify-between text-xs">
                        <span>{analysis.city.name}</span>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={analysis.confidence * 100} 
                            className="w-16 h-2" 
                          />
                          <span className="font-medium">
                            %{Math.round(analysis.confidence * 100)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* NASA Uyarıları */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Aktif Uyarılar</h4>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {completedAnalyses
                    .filter(a => a.source === 'nasa' && a.analysis.alerts && a.analysis.alerts.length > 0)
                    .map(analysis => (
                      <div key={analysis.city.id} className="text-xs">
                        <div className="font-medium text-orange-800">{analysis.city.name}</div>
                        <div className="space-y-1">
                          {analysis.analysis.alerts.slice(0, 2).map((alert, index) => (
                            <div key={index} className="text-orange-600 bg-orange-50 px-2 py-1 rounded">
                              {alert}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Trend Analizi */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Trend Analizi</h4>
                <div className="space-y-1">
                  {completedAnalyses
                    .filter(a => a.source === 'nasa' && a.analysis.trends)
                    .map(analysis => (
                      <div key={analysis.city.id} className="text-xs">
                        <div className="font-medium">{analysis.city.name}</div>
                        <div className="flex items-center gap-2">
                          {analysis.analysis.trends?.temperatureTrend === 'increasing' && (
                            <div className="flex items-center gap-1 text-red-600">
                              <TrendingUp className="h-3 w-3" />
                              <span>Sıcaklık ↗</span>
                            </div>
                          )}
                          {analysis.analysis.trends?.precipitationTrend === 'increasing' && (
                            <div className="flex items-center gap-1 text-blue-600">
                              <TrendingUp className="h-3 w-3" />
                              <span>Yağış ↗</span>
                            </div>
                          )}
                          {analysis.analysis.trends?.windTrend === 'increasing' && (
                            <div className="flex items-center gap-1 text-gray-600">
                              <TrendingUp className="h-3 w-3" />
                              <span>Rüzgar ↗</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Veri Kaynağı Dağılımı */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <PieChart className="h-5 w-5 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold">Veri Kaynağı Dağılımı</h3>
            {completedAnalyses.length === 0 && (
              <Badge variant="outline" className="text-orange-600 border-orange-200">
                Analiz Bekleniyor
              </Badge>
            )}
          </div>
          
          {completedAnalyses.length === 0 ? (
            <div className="text-center py-8">
              <div className="p-4 bg-gradient-to-br from-orange-50 to-yellow-100 rounded-lg border border-orange-200">
                <div className="text-4xl mb-2">📊</div>
                <h4 className="text-lg font-semibold text-orange-800 mb-2">
                  Veri Kaynağı Analizi
                </h4>
                <p className="text-orange-600 text-sm mb-4">
                  Şehirleri seçin ve analiz yapın, hangi veri kaynaklarının kullanıldığını göreceksiniz
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="flex items-center gap-2 text-orange-700">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <span>🚀 NASA POWER API</span>
                  </div>
                  <div className="flex items-center gap-2 text-orange-700">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <span>🌐 Canlı API</span>
                  </div>
                  <div className="flex items-center gap-2 text-orange-700">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <span>📊 Demo Veri</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['nasa', 'live', 'fallback'].map(source => {
                const count = completedAnalyses.filter(a => a.source === source).length;
                const percentage = completedAnalyses.length > 0 ? (count / completedAnalyses.length) * 100 : 0;
                
                const sourceConfig = {
                  nasa: { label: 'NASA POWER', color: 'bg-blue-500', icon: '🚀' },
                  live: { label: 'Canlı API', color: 'bg-green-500', icon: '🌐' },
                  fallback: { label: 'Demo Veri', color: 'bg-gray-500', icon: '📊' }
                };
                
                const config = sourceConfig[source as keyof typeof sourceConfig];
                
                return (
                  <div key={source} className="text-center">
                    <div className="text-2xl mb-1">{config.icon}</div>
                    <div className="font-medium text-sm">{config.label}</div>
                    <div className="text-2xl font-bold">{count}</div>
                    <div className="text-xs text-muted-foreground">%{Math.round(percentage)}</div>
                    <Progress value={percentage} className="mt-2" />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* NASA Verileri ile Gelişmiş Grafikler */}
      <NasaWeatherCharts analyses={analyses} />

      {/* Gerçek Veri Tabloları */}
      {completedAnalyses.filter(a => a.source === 'nasa' && a.nasaData).map((analysis, index) => (
        <div key={analysis.city.id} className="space-y-4">
          <RealDataTable 
            nasaData={analysis.nasaData?.current ? [analysis.nasaData.current] : []}
            cityName={analysis.city.name}
            source={analysis.source || 'fallback'}
          />
        </div>
      ))}

      {/* Tahmin Grafikleri */}
      {completedAnalyses.filter(a => a.source === 'nasa' && a.nasaData).map((analysis, index) => (
        <div key={`prediction-${analysis.city.id}`} className="space-y-4">
          <PredictionCharts 
            nasaData={analysis.nasaData?.current ? [analysis.nasaData.current] : []}
            cityName={analysis.city.name}
            source={analysis.source || 'fallback'}
          />
        </div>
      ))}
    </div>
  );
};
