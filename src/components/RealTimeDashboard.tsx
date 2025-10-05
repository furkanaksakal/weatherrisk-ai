import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { 
  Activity, 
  Clock, 
  RefreshCw, 
  TrendingUp, 
  TrendingDown,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface LocationAnalysis {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
}

interface RealTimeDashboardProps {
  analyses: LocationAnalysis[];
  onRefresh?: () => void;
}

export const RealTimeDashboard = ({ analyses, onRefresh }: RealTimeDashboardProps) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [updateCount, setUpdateCount] = useState(0);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      setUpdateCount(prev => prev + 1);
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    onRefresh?.();
    setIsRefreshing(false);
    setLastUpdate(new Date());
  };

  const completedAnalyses = analyses.filter(a => !a.isLoading && !a.error);
  const errorAnalyses = analyses.filter(a => a.error);
  const loadingAnalyses = analyses.filter(a => a.isLoading);

  // Calculate real-time statistics
  const totalCities = analyses.length;
  const successRate = (completedAnalyses.length / totalCities) * 100;
  const averageConfidence = completedAnalyses.reduce((sum, a) => sum + a.confidence, 0) / completedAnalyses.length;
  
  // Risk trends
  const riskTrends = completedAnalyses.map(analysis => {
    const maxRisk = Math.max(...analysis.analysis.categories.map(c => c.probability));
    return {
      city: analysis.city,
      maxRisk,
      trend: maxRisk > 70 ? 'high' : maxRisk > 40 ? 'medium' : 'low'
    };
  });

  const highRiskCities = riskTrends.filter(r => r.trend === 'high').length;
  const mediumRiskCities = riskTrends.filter(r => r.trend === 'medium').length;
  const lowRiskCities = riskTrends.filter(r => r.trend === 'low').length;

  const getStatusIcon = (analysis: LocationAnalysis) => {
    if (analysis.isLoading) return <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />;
    if (analysis.error) return <XCircle className="h-4 w-4 text-red-500" />;
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const getStatusText = (analysis: LocationAnalysis) => {
    if (analysis.isLoading) return 'Analiz Ediliyor';
    if (analysis.error) return 'Hata';
    return 'Tamamlandı';
  };

  const getRiskBadge = (analysis: LocationAnalysis) => {
    if (analysis.isLoading || analysis.error) return null;
    
    const maxRisk = Math.max(...analysis.analysis.categories.map(c => c.probability));
    if (maxRisk > 80) return <Badge variant="destructive">Yüksek Risk</Badge>;
    if (maxRisk > 60) return <Badge variant="secondary" className="bg-orange-500">Orta-Yüksek</Badge>;
    if (maxRisk > 40) return <Badge variant="secondary" className="bg-yellow-500">Orta</Badge>;
    if (maxRisk > 20) return <Badge variant="secondary" className="bg-green-500">Düşük</Badge>;
    return <Badge variant="outline">Çok Düşük</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header with refresh */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-500" />
            <h2 className="text-xl font-semibold">Anlık Veri Paneli</h2>
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Son Güncelleme: {lastUpdate.toLocaleTimeString()}
          </Badge>
        </div>
        <Button 
          onClick={handleRefresh} 
          disabled={isRefreshing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Yenile
        </Button>
      </div>

      {/* Real-time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Toplam Şehir</p>
                <p className="text-2xl font-bold">{totalCities}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
            <div className="mt-2">
              <Progress value={100} className="w-full" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Başarı Oranı</p>
                <p className="text-2xl font-bold text-green-600">%{Math.round(successRate)}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <div className="mt-2">
              <Progress value={successRate} className="w-full" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ortalama Güven</p>
                <p className="text-2xl font-bold text-blue-600">%{Math.round(averageConfidence * 100)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
            <div className="mt-2">
              <Progress value={averageConfidence * 100} className="w-full" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Güncelleme Sayısı</p>
                <p className="text-2xl font-bold text-purple-600">{updateCount}</p>
              </div>
              <RefreshCw className="h-8 w-8 text-purple-500" />
            </div>
            <div className="mt-2">
              <div className="text-xs text-muted-foreground">
                Son 30 saniyede güncellendi
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Distribution */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Risk Dağılımı</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{highRiskCities}</div>
              <div className="text-sm text-muted-foreground">Yüksek Risk</div>
              <div className="text-xs text-red-500">%{Math.round((highRiskCities / totalCities) * 100)}</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{mediumRiskCities}</div>
              <div className="text-sm text-muted-foreground">Orta Risk</div>
              <div className="text-xs text-yellow-500">%{Math.round((mediumRiskCities / totalCities) * 100)}</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{lowRiskCities}</div>
              <div className="text-sm text-muted-foreground">Düşük Risk</div>
              <div className="text-xs text-green-500">%{Math.round((lowRiskCities / totalCities) * 100)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* City Status Grid */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Şehir Durumları</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {analyses.map((analysis) => (
              <div key={analysis.city.id} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(analysis)}
                    <span className="font-medium">{analysis.city.name}</span>
                  </div>
                  {getRiskBadge(analysis)}
                </div>
                <div className="text-sm text-muted-foreground mb-2">
                  {getStatusText(analysis)}
                </div>
                {!analysis.isLoading && !analysis.error && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Güven:</span>
                      <span>%{Math.round(analysis.confidence * 100)}</span>
                    </div>
                    <Progress value={analysis.confidence * 100} className="w-full h-1" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      {(errorAnalyses.length > 0 || loadingAnalyses.length > 0) && (
        <Card>
          <CardContent className="p-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Uyarılar
            </h3>
            <div className="space-y-2">
              {errorAnalyses.length > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium text-red-700">
                      {errorAnalyses.length} şehirde analiz hatası
                    </span>
                  </div>
                </div>
              )}
              {loadingAnalyses.length > 0 && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
                    <span className="text-sm font-medium text-blue-700">
                      {loadingAnalyses.length} şehir analiz ediliyor
                    </span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
