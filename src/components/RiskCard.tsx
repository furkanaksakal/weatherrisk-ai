import { 
  Flame, 
  Snowflake, 
  Wind, 
  CloudRain, 
  AlertCircle,
  LucideIcon,
  Sun,
  Droplets,
  Gauge,
  Thermometer
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/hooks/useLanguage';
import { RiskCategory, EnhancedRiskAnalysis } from '@/lib/riskCalculator';

interface RiskCardProps {
  category: RiskCategory;
  analysis?: EnhancedRiskAnalysis;
  showNasaData?: boolean;
}

const riskIcons: Record<string, LucideIcon> = {
  veryHot: Flame,
  veryCold: Snowflake,
  veryWindy: Wind,
  veryWet: CloudRain,
  veryUncomfortable: AlertCircle,
};

const riskColors: Record<string, string> = {
  veryHot: 'text-chart-hot',
  veryCold: 'text-chart-cold',
  veryWindy: 'text-chart-windy',
  veryWet: 'text-chart-wet',
  veryUncomfortable: 'text-chart-uncomfortable',
};

export function RiskCard({ category, analysis, showNasaData = false }: RiskCardProps) {
  const { t } = useLanguage();
  const Icon = riskIcons[category.name] || AlertCircle;
  const colorClass = riskColors[category.name] || 'text-muted-foreground';

  // NASA veri kaynağı göstergesi
  const getDataSourceBadge = () => {
    if (!analysis?.source) return null;
    
    const sourceConfig = {
      nasa: { label: 'NASA', color: 'bg-blue-100 text-blue-800', icon: '🚀' },
      live: { label: 'Canlı', color: 'bg-green-100 text-green-800', icon: '🌐' },
      fallback: { label: 'Demo', color: 'bg-gray-100 text-gray-800', icon: '📊' }
    };
    
    const config = sourceConfig[analysis.source as keyof typeof sourceConfig];
    if (!config) return null;
    
    return (
      <Badge variant="secondary" className={`${config.color} text-xs`}>
        {config.icon} {config.label}
      </Badge>
    );
  };

  // NASA verilerini göster
  const renderNasaData = () => {
    if (!showNasaData || !analysis?.nasaData) return null;
    
    const nasaData = analysis.nasaData;
    
    return (
      <div className="mt-4 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200 shadow-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
            <Sun className="h-5 w-5 text-white" />
          </div>
          <span className="text-base font-bold text-blue-800">NASA Verileri</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3 text-sm">
          {nasaData.temperature && (
            <div className="flex items-center gap-2 p-2 bg-white/60 rounded-xl">
              <Thermometer className="h-4 w-4 text-red-500" />
              <span className="font-semibold text-gray-700">{Math.round(nasaData.temperature)}°C</span>
            </div>
          )}
          {nasaData.humidity && (
            <div className="flex items-center gap-2 p-2 bg-white/60 rounded-xl">
              <Droplets className="h-4 w-4 text-blue-500" />
              <span className="font-semibold text-gray-700">%{Math.round(nasaData.humidity)}</span>
            </div>
          )}
          {nasaData.windSpeed && (
            <div className="flex items-center gap-2 p-2 bg-white/60 rounded-xl">
              <Wind className="h-4 w-4 text-green-500" />
              <span className="font-semibold text-gray-700">{Math.round(nasaData.windSpeed * 3.6)} km/h</span>
            </div>
          )}
          {nasaData.pressure && (
            <div className="flex items-center gap-2 p-2 bg-white/60 rounded-xl">
              <Gauge className="h-4 w-4 text-purple-500" />
              <span className="font-semibold text-gray-700">{Math.round(nasaData.pressure)} hPa</span>
            </div>
          )}
        </div>
        
        {nasaData.solarRadiation && (
          <div className="mt-3 p-2 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl text-sm font-semibold text-orange-800 text-center">
            ☀️ Güneş ışınımı: {Math.round(nasaData.solarRadiation)} W/m²
          </div>
        )}
      </div>
    );
  };

  // Uyarıları göster
  const renderAlerts = () => {
    if (!analysis?.alerts || analysis.alerts.length === 0) return null;
    
    return (
      <div className="mt-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg">
            <AlertCircle className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-bold text-orange-800">Uyarılar</span>
        </div>
        <div className="space-y-2">
          {analysis.alerts.slice(0, 3).map((alert, index) => (
            <div key={index} className="text-sm text-orange-800 bg-gradient-to-r from-orange-50 to-red-50 px-3 py-2 rounded-xl border border-orange-200 font-medium">
              {alert}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Card className="overflow-hidden transition-all duration-500 hover:shadow-2xl hover:scale-105 animate-professional-fade-in-up bg-white/70 backdrop-blur-md border-0 shadow-xl rounded-3xl group">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-cyan-50/20 to-emerald-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      <CardContent className="relative p-6 sm:p-8">
        <div className="flex items-start gap-4 sm:gap-6">
          {/* Icon */}
          <div className={`p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-500 via-cyan-600 to-emerald-600 shadow-xl flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
          </div>

          {/* Content */}
          <div className="flex-1 space-y-4 sm:space-y-5 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-xl sm:text-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">{t(category.name)}</h3>
                <p className="text-sm sm:text-base text-gray-600 font-medium line-clamp-2 mt-2">
                  {category.reason}
                </p>
              </div>
              {getDataSourceBadge()}
            </div>

            {/* Probability */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm sm:text-base">
                <span className="text-gray-600 font-semibold">{t('probability')}</span>
                <span className="font-black text-2xl sm:text-3xl bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">{category.probability}%</span>
              </div>
              <div className="relative">
                <Progress value={category.probability} className="h-3 sm:h-4 bg-gray-200 rounded-full overflow-hidden" />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500 rounded-full" style={{ width: `${category.probability}%` }}></div>
              </div>
            </div>

            {/* NASA Verileri */}
            {renderNasaData()}

            {/* Uyarılar */}
            {renderAlerts()}

            {/* Güven Skoru */}
            {analysis?.confidence && (
              <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-bold text-green-800">
                    Güven: %{Math.round(analysis.confidence * 100)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
