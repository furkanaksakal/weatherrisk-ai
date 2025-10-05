import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer,
  Tooltip,
  Legend,
  Area,
  AreaChart,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Gauge, 
  Sun, 
  CloudRain,
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3,
  LineChart as LineChartIcon
} from 'lucide-react';
import { WeatherPrediction, createPredictionFromNasaData } from '@/lib/predictionAlgorithm';
import { NasaWeatherData } from '@/lib/riskCalculator';
import { useState } from 'react';

interface PredictionChartsProps {
  nasaData: NasaWeatherData[];
  cityName: string;
  source: 'nasa' | 'live' | 'fallback';
}

export const PredictionCharts = ({ nasaData, cityName, source }: PredictionChartsProps) => {
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('line');
  const [timeRange, setTimeRange] = useState<'24hour' | '7day'>('24hour');

  // Tahmin algoritması oluştur
  const predictionAlgorithm = createPredictionFromNasaData(nasaData);
  const predictions = timeRange === '24hour' 
    ? predictionAlgorithm.generate24HourPrediction()
    : predictionAlgorithm.generate7DayPrediction();

  // Grafik verilerini hazırla
  const chartData = predictions.map((pred, index) => ({
    time: timeRange === '24hour' 
      ? `${index}:00` 
      : new Date(pred.timestamp).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' }),
    temperature: pred.temperature,
    humidity: pred.humidity,
    windSpeed: pred.windSpeed * 3.6, // m/s to km/h
    pressure: pred.pressure,
    solarRadiation: pred.solarRadiation,
    precipitation: pred.precipitation,
    confidence: pred.confidence * 100,
    trend: pred.trend
  }));

  // Veri kaynağı rozeti
  const getSourceBadge = () => {
    const sourceConfig = {
      nasa: { label: 'NASA POWER', color: 'bg-blue-100 text-blue-800', icon: '🚀' },
      live: { label: 'Canlı API', color: 'bg-green-100 text-green-800', icon: '🌐' },
      fallback: { label: 'Demo Veri', color: 'bg-gray-100 text-gray-800', icon: '📊' }
    };
    
    const config = sourceConfig[source];
    return (
      <Badge variant="secondary" className={`${config.color} text-xs`}>
        {config.icon} {config.label}
      </Badge>
    );
  };

  // Trend rengi
  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return '#10b981';
      case 'decreasing': return '#ef4444';
      default: return '#6b7280';
    }
  };

  // Trend ikonu
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'decreasing': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  // Ana grafik
  const renderMainChart = () => {
    const ChartComponent = chartType === 'line' ? LineChart : chartType === 'area' ? AreaChart : BarChart;

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LineChartIcon className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">
                {timeRange === '24hour' ? '24 Saatlik Tahmin' : '7 Günlük Tahmin'}
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              {getSourceBadge()}
              <div className="flex gap-1">
                <Button
                  variant={chartType === 'line' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChartType('line')}
                >
                  <LineChartIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant={chartType === 'area' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChartType('area')}
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={chartType === 'bar' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChartType('bar')}
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-2">
            <Button
              variant={timeRange === '24hour' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange('24hour')}
            >
              24 Saat
            </Button>
            <Button
              variant={timeRange === '7day' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange('7day')}
            >
              7 Gün
            </Button>
          </div>
          
          <ResponsiveContainer width="100%" height={400}>
            <ChartComponent data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="time" 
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
              
              {chartType === 'line' ? (
                <>
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    name="Sıcaklık (°C)"
                    dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="humidity" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="Nem (%)"
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="windSpeed" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Rüzgar (km/h)"
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="pressure" 
                    stroke="#8b5cf6" 
                    strokeWidth={2}
                    name="Basınç (hPa)"
                    dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                  />
                </>
              ) : chartType === 'area' ? (
                <>
                  <Area 
                    type="monotone" 
                    dataKey="temperature" 
                    stackId="1"
                    stroke="#ef4444" 
                    fill="#ef4444" 
                    fillOpacity={0.3}
                    name="Sıcaklık (°C)"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="humidity" 
                    stackId="2"
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.3}
                    name="Nem (%)"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="windSpeed" 
                    stackId="3"
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.3}
                    name="Rüzgar (km/h)"
                  />
                </>
              ) : (
                <>
                  <Bar dataKey="temperature" fill="#ef4444" name="Sıcaklık (°C)" />
                  <Bar dataKey="humidity" fill="#3b82f6" name="Nem (%)" />
                  <Bar dataKey="windSpeed" fill="#10b981" name="Rüzgar (km/h)" />
                  <Bar dataKey="pressure" fill="#8b5cf6" name="Basınç (hPa)" />
                </>
              )}
            </ChartComponent>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  };

  // Güneş ışınımı ve yağış grafiği
  const renderSolarPrecipitationChart = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Güneş Işınımı ve Yağış Tahmini</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="time" 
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
            <Area 
              type="monotone" 
              dataKey="solarRadiation" 
              stroke="#f59e0b" 
              fill="#f59e0b" 
              fillOpacity={0.3}
              name="Güneş Işınımı (W/m²)"
            />
            <Area 
              type="monotone" 
              dataKey="precipitation" 
              stroke="#3b82f6" 
              fill="#3b82f6" 
              fillOpacity={0.3}
              name="Yağış (mm)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );

  // Güven skoru grafiği
  const renderConfidenceChart = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Tahmin Güven Skorları</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="time" 
              tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
              tickLine={{ stroke: 'hsl(var(--border))' }}
            />
            <YAxis 
              domain={[0, 100]}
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
            <Bar dataKey="confidence" name="Güven Skoru (%)">
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={
                    entry.confidence > 80 ? '#10b981' :
                    entry.confidence > 60 ? '#f59e0b' :
                    '#ef4444'
                  } 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );

  // Trend analizi
  const renderTrendAnalysis = () => {
    const trends = chartData.map(item => item.trend);
    const trendCounts = trends.reduce((acc, trend) => {
      acc[trend] = (acc[trend] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Trend Analizi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(trendCounts).map(([trend, count]) => (
              <div key={trend} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  {getTrendIcon(trend)}
                </div>
                <div className="text-2xl font-bold" style={{ color: getTrendColor(trend) }}>
                  {count}
                </div>
                <div className="text-sm text-muted-foreground">
                  {trend === 'increasing' ? 'Artış' : 
                   trend === 'decreasing' ? 'Azalış' : 'Stabil'}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  %{Math.round((count / trends.length) * 100)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (nasaData.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Tahmin Verisi Bulunamadı</h3>
          <p className="text-gray-500">Tahmin oluşturmak için önce NASA verilerini çekin</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Ana Grafik */}
      {renderMainChart()}

      {/* Güneş Işınımı ve Yağış */}
      {renderSolarPrecipitationChart()}

      {/* Güven Skoru */}
      {renderConfidenceChart()}

      {/* Trend Analizi */}
      {renderTrendAnalysis()}
    </div>
  );
};
