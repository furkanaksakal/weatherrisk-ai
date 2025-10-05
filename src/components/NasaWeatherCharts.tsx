import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Thermometer, 
  Wind, 
  Droplets, 
  Sun, 
  Gauge, 
  Activity,
  TrendingUp,
  AlertTriangle,
  MapPin,
  Zap
} from 'lucide-react';

interface NasaWeatherData {
  temperature?: number;
  humidity?: number;
  precipitation?: number;
  windSpeed?: number;
  windDirection?: number;
  pressure?: number;
  solarRadiation?: number;
  dewPoint?: number;
  wetBulbTemp?: number;
  specificHumidity?: number;
  windSpeed10m?: number;
  windDirection10m?: number;
  datetime?: string;
  timestamp?: string;
}

interface LocationAnalysis {
  city: {
    id: string;
    name: string;
    region: string;
    coordinates: { lat: number; lon: number };
  };
  analysis: {
    nasaData?: NasaWeatherData;
    trends?: {
      temperatureTrend: 'increasing' | 'decreasing' | 'stable';
      humidityTrend: 'increasing' | 'decreasing' | 'stable';
      precipitationTrend: 'increasing' | 'decreasing' | 'stable';
      windTrend: 'increasing' | 'decreasing' | 'stable';
    };
    alerts?: string[];
    confidence: number;
  };
  source?: 'nasa' | 'live' | 'fallback';
}

interface NasaWeatherChartsProps {
  analyses: LocationAnalysis[];
}

export const NasaWeatherCharts = ({ analyses }: NasaWeatherChartsProps) => {
  const nasaAnalyses = analyses.filter(a => a.source === 'nasa' && a.analysis.nasaData);
  
  if (nasaAnalyses.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="space-y-4">
            <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg border border-blue-200">
              <div className="flex items-center justify-center mb-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Activity className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-blue-800 mb-2">
                🚀 NASA POWER API Hazır
              </h3>
              <p className="text-blue-600 mb-4">
                NASA'nın güçlü hava durumu verilerini görmek için şehirleri seçin ve analiz yapın
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2 text-blue-700">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Gerçek zamanlı veri</span>
                </div>
                <div className="flex items-center gap-2 text-blue-700">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>7 günlük geçmiş</span>
                </div>
                <div className="flex items-center gap-2 text-blue-700">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Trend analizi</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Sıcaklık dağılımı
  const temperatureData = nasaAnalyses.map(analysis => ({
    city: analysis.city.name,
    temperature: analysis.analysis.nasaData?.temperature || 0,
    humidity: analysis.analysis.nasaData?.humidity || 0,
    windSpeed: (analysis.analysis.nasaData?.windSpeed || 0) * 3.6,
    pressure: analysis.analysis.nasaData?.pressure || 0,
    solarRadiation: analysis.analysis.nasaData?.solarRadiation || 0
  }));

  // Risk dağılımı
  const riskDistribution = nasaAnalyses.map(analysis => {
    const alerts = analysis.analysis.alerts || [];
    return {
      city: analysis.city.name,
      alertCount: alerts.length,
      confidence: analysis.analysis.confidence * 100,
      hasHighTemp: (analysis.analysis.nasaData?.temperature || 0) > 30,
      hasHighHumidity: (analysis.analysis.nasaData?.humidity || 0) > 80,
      hasHighWind: ((analysis.analysis.nasaData?.windSpeed || 0) * 3.6) > 30
    };
  });

  // Trend analizi
  const trendData = nasaAnalyses
    .filter(a => a.analysis.trends)
    .map(analysis => ({
      city: analysis.city.name,
      temperature: analysis.analysis.trends?.temperatureTrend === 'increasing' ? 100 : 
                  analysis.analysis.trends?.temperatureTrend === 'decreasing' ? 0 : 50,
      humidity: analysis.analysis.trends?.humidityTrend === 'increasing' ? 100 : 
                analysis.analysis.trends?.humidityTrend === 'decreasing' ? 0 : 50,
      precipitation: analysis.analysis.trends?.precipitationTrend === 'increasing' ? 100 : 
                    analysis.analysis.trends?.precipitationTrend === 'decreasing' ? 0 : 50,
      wind: analysis.analysis.trends?.windTrend === 'increasing' ? 100 : 
            analysis.analysis.trends?.windTrend === 'decreasing' ? 0 : 50
    }));

  // Bölgesel analiz
  const regionalData = nasaAnalyses.reduce((acc, analysis) => {
    const region = analysis.city.region;
    if (!acc[region]) {
      acc[region] = {
        cities: [],
        avgTemp: 0,
        avgHumidity: 0,
        avgWind: 0,
        totalAlerts: 0
      };
    }
    
    const nasaData = analysis.analysis.nasaData;
    if (nasaData) {
      acc[region].cities.push(analysis.city.name);
      acc[region].avgTemp += nasaData.temperature || 0;
      acc[region].avgHumidity += nasaData.humidity || 0;
      acc[region].avgWind += (nasaData.windSpeed || 0) * 3.6;
      acc[region].totalAlerts += (analysis.analysis.alerts || []).length;
    }
    
    return acc;
  }, {} as Record<string, any>);

  // Ortalamaları hesapla
  Object.keys(regionalData).forEach(region => {
    const data = regionalData[region];
    const cityCount = data.cities.length;
    data.avgTemp = Math.round(data.avgTemp / cityCount);
    data.avgHumidity = Math.round(data.avgHumidity / cityCount);
    data.avgWind = Math.round(data.avgWind / cityCount);
  });

  const regionalChartData = Object.entries(regionalData).map(([region, data]) => ({
    region,
    sıcaklık: data.avgTemp,
    nem: data.avgHumidity,
    rüzgar: data.avgWind,
    uyarılar: data.totalAlerts
  }));

  return (
    <div className="space-y-6">
      {/* NASA Veri Özeti */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">NASA POWER API Veri Analizi</CardTitle>
            </div>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              🚀 {nasaAnalyses.length} Şehir
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-500">
                {Math.round(nasaAnalyses.reduce((sum, a) => sum + (a.analysis.nasaData?.temperature || 0), 0) / nasaAnalyses.length)}°C
              </div>
              <div className="text-xs text-muted-foreground">Ort. Sıcaklık</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">
                {Math.round(nasaAnalyses.reduce((sum, a) => sum + (a.analysis.nasaData?.humidity || 0), 0) / nasaAnalyses.length)}%
              </div>
              <div className="text-xs text-muted-foreground">Ort. Nem</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">
                {Math.round(nasaAnalyses.reduce((sum, a) => sum + ((a.analysis.nasaData?.windSpeed || 0) * 3.6), 0) / nasaAnalyses.length)} km/h
              </div>
              <div className="text-xs text-muted-foreground">Ort. Rüzgar</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">
                {nasaAnalyses.reduce((sum, a) => sum + (a.analysis.alerts?.length || 0), 0)}
              </div>
              <div className="text-xs text-muted-foreground">Toplam Uyarı</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hava Durumu Karşılaştırması */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Şehir Bazlı Hava Durumu Karşılaştırması</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={temperatureData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="city" 
                tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                tickLine={{ stroke: 'hsl(var(--border))' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tick={{ fill: 'hsl(var(--foreground))' }}
                tickLine={{ stroke: 'hsl(var(--border))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Bar dataKey="temperature" fill="#ef4444" name="Sıcaklık (°C)" />
              <Bar dataKey="humidity" fill="#3b82f6" name="Nem (%)" />
              <Bar dataKey="windSpeed" fill="#10b981" name="Rüzgar (km/h)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bölgesel Analiz */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Bölgesel Hava Durumu Analizi</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={regionalChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="region" 
                tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                tickLine={{ stroke: 'hsl(var(--border))' }}
              />
              <YAxis 
                tick={{ fill: 'hsl(var(--foreground))' }}
                tickLine={{ stroke: 'hsl(var(--border))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Bar dataKey="sıcaklık" fill="#ef4444" name="Sıcaklık (°C)" />
              <Bar dataKey="nem" fill="#3b82f6" name="Nem (%)" />
              <Bar dataKey="rüzgar" fill="#10b981" name="Rüzgar (km/h)" />
              <Bar dataKey="uyarılar" fill="#f59e0b" name="Uyarı Sayısı" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Trend Analizi Radar Grafiği */}
      {trendData.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Trend Analizi</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={trendData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="city" tick={{ fill: 'hsl(var(--foreground))' }} />
                <PolarRadiusAxis 
                  domain={[0, 100]} 
                  tick={{ fill: 'hsl(var(--foreground))' }}
                />
                <Radar 
                  name="Sıcaklık Trendi" 
                  dataKey="temperature" 
                  stroke="#ef4444" 
                  fill="#ef4444" 
                  fillOpacity={0.3}
                />
                <Radar 
                  name="Nem Trendi" 
                  dataKey="humidity" 
                  stroke="#3b82f6" 
                  fill="#3b82f6" 
                  fillOpacity={0.3}
                />
                <Radar 
                  name="Yağış Trendi" 
                  dataKey="precipitation" 
                  stroke="#10b981" 
                  fill="#10b981" 
                  fillOpacity={0.3}
                />
                <Radar 
                  name="Rüzgar Trendi" 
                  dataKey="wind" 
                  stroke="#8b5cf6" 
                  fill="#8b5cf6" 
                  fillOpacity={0.3}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Risk Dağılımı */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            <CardTitle className="text-lg">Risk Dağılımı ve Uyarılar</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Uyarı Sayısı Grafiği */}
            <div>
              <h4 className="font-medium text-sm mb-3">Şehir Bazlı Uyarı Sayısı</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={riskDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="city" 
                    tick={{ fill: 'hsl(var(--foreground))', fontSize: 10 }}
                    tickLine={{ stroke: 'hsl(var(--border))' }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis 
                    tick={{ fill: 'hsl(var(--foreground))' }}
                    tickLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="alertCount" fill="#f59e0b" name="Uyarı Sayısı" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Güven Skoru Grafiği */}
            <div>
              <h4 className="font-medium text-sm mb-3">Veri Güven Skorları</h4>
              <div className="space-y-3">
                {riskDistribution.map((item, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{item.city}</span>
                      <span className="font-medium">%{Math.round(item.confidence)}</span>
                    </div>
                    <Progress value={item.confidence} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Güneş Işınımı ve Basınç Analizi */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Sun className="h-5 w-5 text-yellow-600" />
            <CardTitle className="text-lg">Güneş Işınımı ve Atmosferik Basınç</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart data={temperatureData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                type="number" 
                dataKey="solarRadiation" 
                name="Güneş Işınımı"
                unit="W/m²"
                tick={{ fill: 'hsl(var(--foreground))' }}
                tickLine={{ stroke: 'hsl(var(--border))' }}
              />
              <YAxis 
                type="number" 
                dataKey="pressure" 
                name="Basınç"
                unit="hPa"
                tick={{ fill: 'hsl(var(--foreground))' }}
                tickLine={{ stroke: 'hsl(var(--border))' }}
              />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Scatter 
                name="Şehirler" 
                dataKey="temperature" 
                fill="#ef4444"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
