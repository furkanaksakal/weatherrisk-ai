import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer,
  Cell,
  LabelList,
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
  Radar
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/hooks/useLanguage';
import { RiskCategory, EnhancedRiskAnalysis } from '@/lib/riskCalculator';
import { 
  Thermometer, 
  Wind, 
  Droplets, 
  Sun, 
  Gauge, 
  Activity,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

interface RiskChartProps {
  categories: RiskCategory[];
  analysis?: EnhancedRiskAnalysis;
  showNasaData?: boolean;
}

const riskColors: Record<string, string> = {
  veryHot: 'hsl(var(--chart-hot))',
  veryCold: 'hsl(var(--chart-cold))',
  veryWindy: 'hsl(var(--chart-windy))',
  veryWet: 'hsl(var(--chart-wet))',
  veryUncomfortable: 'hsl(var(--chart-uncomfortable))',
};

export function RiskChart({ categories, analysis, showNasaData = false }: RiskChartProps) {
  const { t } = useLanguage();

  // Debug: Gelen verileri kontrol et
  console.log('🔍 RiskChart - Gelen veriler:', { 
    categories, 
    analysis, 
    categoriesLength: categories?.length,
    analysisCategories: analysis?.categories?.length,
    analysisCategoriesData: analysis?.categories
  });
  
  // Debug: analysis prop değişikliklerini takip et
  React.useEffect(() => {
    console.log('🔄 RiskChart - Analysis prop değişti:', analysis);
    if (analysis?.categories) {
      console.log('📊 RiskChart - Categories güncellendi:', analysis.categories);
    }
  }, [analysis]);

  // Grafiğin her zaman görünmesi için, kategoriler boşsa 5 kategoriyi 0 değerle göster
  const defaultNames: RiskCategory['name'][] = [
    'veryHot',
    'veryCold',
    'veryWindy',
    'veryWet',
    'veryUncomfortable'
  ];

  // Her zaman 5 kategoriyi göster; mevcut sonuçlarda olanların değerlerini kullan
  // Önce analysis.categories'i kontrol et, sonra categories prop'unu kullan
  const sourceCategories = analysis?.categories || categories;
  console.log('🔍 RiskChart - sourceCategories:', sourceCategories);
  
  const baseData = defaultNames.map(name => {
    const found = sourceCategories.find(c => c.name === name);
    const probability = found ? found.probability : 0;
    console.log(`🔍 RiskChart - ${name}: ${probability}% (found: ${!!found})`);
    return { key: name, probability };
  });

  const chartData = baseData.map(item => ({
    name: t(item.key),
    probability: item.probability,
    color: riskColors[item.key] || 'hsl(var(--muted))'
  }));
  
  console.log('📊 RiskChart - chartData:', chartData);

  // NASA verileri için grafik verileri
  const nasaChartData = analysis?.nasaData ? [
    {
      name: 'Sıcaklık',
      value: analysis.nasaData.temperature || 0,
      unit: '°C',
      icon: '🌡️',
      color: '#ef4444'
    },
    {
      name: 'Nem',
      value: analysis.nasaData.humidity || 0,
      unit: '%',
      icon: '💧',
      color: '#3b82f6'
    },
    {
      name: 'Rüzgar',
      value: (analysis.nasaData.windSpeed || 0) * 3.6,
      unit: 'km/h',
      icon: '💨',
      color: '#10b981'
    },
    {
      name: 'Basınç',
      value: analysis.nasaData.pressure || 0,
      unit: 'hPa',
      icon: '📊',
      color: '#8b5cf6'
    },
    {
      name: 'Güneş Işınımı',
      value: analysis.nasaData.solarRadiation || 0,
      unit: 'W/m²',
      icon: '☀️',
      color: '#f59e0b'
    }
  ] : [];

  // Trend verileri
  const trendData = analysis?.trends ? [
    { name: 'Sıcaklık', trend: analysis.trends.temperatureTrend, value: 85 },
    { name: 'Nem', trend: analysis.trends.humidityTrend, value: 70 },
    { name: 'Yağış', trend: analysis.trends.precipitationTrend, value: 60 },
    { name: 'Rüzgar', trend: analysis.trends.windTrend, value: 45 }
  ] : [];

  return (
    <div className="space-y-8">
      {/* Ana Risk Grafiği */}
      <Card className="animate-professional-slide-up bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-cyan-50/20 to-emerald-50/30 pointer-events-none"></div>
        <CardHeader className="relative pb-6 sm:pb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">{t('riskAnalysis')}</CardTitle>
            </div>
            {analysis?.source && (
              <Badge variant="secondary" className="text-sm font-semibold px-4 py-2 rounded-xl shadow-lg">
                {analysis.source === 'nasa' ? '🚀 NASA' : 
                 analysis.source === 'live' ? '🌐 Canlı' : '📊 Demo'}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="relative p-6 sm:p-8">
          <ResponsiveContainer width="100%" height={300} className="sm:h-[350px]">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#374151', fontSize: 14, fontWeight: 600 }}
                tickLine={{ stroke: '#d1d5db' }}
                axisLine={{ stroke: '#d1d5db' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tick={{ fill: '#374151', fontSize: 14, fontWeight: 600 }}
                tickLine={{ stroke: '#d1d5db' }}
                axisLine={{ stroke: '#d1d5db' }}
                domain={[0, 100]}
                label={{ 
                  value: 'Olasılık (%)', 
                  angle: -90, 
                  position: 'insideLeft',
                  fill: '#374151',
                  fontSize: 14,
                  fontWeight: 600
                }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none',
                  borderRadius: '16px',
                  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
                formatter={(value, name) => [`${value}%`, 'Olasılık']}
              />
              <Bar dataKey="probability" radius={[12, 12, 0, 0]} maxBarSize={80}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={`url(#gradient-${index})`} />
                ))}
                <LabelList 
                  dataKey="probability" 
                  position="top" 
                  style={{ fill: '#374151', fontSize: '14px', fontWeight: '700' }}
                />
              </Bar>
              <defs>
                {chartData.map((entry, index) => (
                  <linearGradient key={`gradient-${index}`} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={entry.color} stopOpacity={0.8} />
                    <stop offset="100%" stopColor={entry.color} stopOpacity={0.4} />
                  </linearGradient>
                ))}
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* NASA Verileri Grafikleri */}
      {showNasaData && analysis?.nasaData && (
        <>
          {/* NASA Hava Durumu Verileri */}
          <Card className="animate-professional-fade-in-up bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-indigo-50/20 to-purple-50/30 pointer-events-none"></div>
            <CardHeader className="relative pb-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">NASA Hava Durumu Verileri</CardTitle>
                <Badge variant="secondary" className="bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 px-4 py-2 rounded-xl shadow-lg font-semibold">
                  🚀 NASA POWER
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="relative p-6">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={nasaChartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#374151', fontSize: 14, fontWeight: 600 }}
                    tickLine={{ stroke: '#d1d5db' }}
                    axisLine={{ stroke: '#d1d5db' }}
                  />
                  <YAxis 
                    tick={{ fill: '#374151', fontSize: 14, fontWeight: 600 }}
                    tickLine={{ stroke: '#d1d5db' }}
                    axisLine={{ stroke: '#d1d5db' }}
                  />
                  <Tooltip 
                    formatter={(value, name, props) => [
                      `${value} ${props.payload.unit}`,
                      props.payload.name
                    ]}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: 'none',
                      borderRadius: '16px',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={60}>
                    {nasaChartData.map((entry, index) => (
                      <Cell key={`nasa-cell-${index}`} fill={`url(#nasa-gradient-${index})`} />
                    ))}
                  </Bar>
                  <defs>
                    {nasaChartData.map((entry, index) => (
                      <linearGradient key={`nasa-gradient-${index}`} id={`nasa-gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={entry.color} stopOpacity={0.8} />
                        <stop offset="100%" stopColor={entry.color} stopOpacity={0.4} />
                      </linearGradient>
                    ))}
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Trend Analizi Radar Grafiği */}
          {trendData.length > 0 && (
            <Card className="animate-professional-scale-in bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-green-50/30 via-emerald-50/20 to-teal-50/30 pointer-events-none"></div>
              <CardHeader className="relative pb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Trend Analizi</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="relative p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={trendData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <PolarGrid stroke="#e2e8f0" opacity={0.3} />
                    <PolarAngleAxis 
                      dataKey="name" 
                      tick={{ fill: '#374151', fontSize: 14, fontWeight: 600 }} 
                    />
                    <PolarRadiusAxis 
                      domain={[0, 100]} 
                      tick={{ fill: '#374151', fontSize: 12, fontWeight: 600 }}
                      axisLine={{ stroke: '#d1d5db' }}
                    />
                    <Radar 
                      name="Trend Değeri" 
                      dataKey="value" 
                      stroke="#3b82f6" 
                      fill="url(#radar-gradient)"
                      fillOpacity={0.4}
                      strokeWidth={3}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        border: 'none',
                        borderRadius: '16px',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}
                    />
                    <defs>
                      <linearGradient id="radar-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.6} />
                        <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.2} />
                      </linearGradient>
                    </defs>
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Uyarılar Pasta Grafiği */}
          {analysis.alerts && analysis.alerts.length > 0 && (
            <Card className="animate-professional-bounce bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-50/30 via-red-50/20 to-pink-50/30 pointer-events-none"></div>
              <CardHeader className="relative pb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-lg">
                    <AlertTriangle className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Aktif Uyarılar</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="relative p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-gray-800">Uyarı Kategorileri</h4>
                    <div className="space-y-3">
                      {analysis.alerts.map((alert, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200">
                          <div className="w-3 h-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"></div>
                          <span className="text-sm font-semibold text-gray-700">{alert}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-gray-800">Güven Skoru</h4>
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
                        <span className="text-sm font-semibold text-gray-700">Güven Seviyesi</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${(analysis.confidence || 0) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-lg font-bold text-blue-600">
                          %{Math.round((analysis.confidence || 0) * 100)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
