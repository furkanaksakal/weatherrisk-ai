import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Thermometer, Wind, CloudRain, Droplets, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { WeatherData } from '@/data/fallbackData';

interface WeatherDetailsProps {
  weatherData: WeatherData;
  confidence: number;
}

export function WeatherDetails({ weatherData, confidence }: WeatherDetailsProps) {
  const { t } = useLanguage();

  const details = [
    {
      icon: Thermometer,
      label: t('temperature'),
      value: `${weatherData.temperature}°C`,
      color: 'text-chart-hot'
    },
    {
      icon: TrendingUp,
      label: t('feelsLike'),
      value: `${weatherData.feelsLike}°C`,
      color: 'text-chart-uncomfortable'
    },
    {
      icon: Wind,
      label: t('wind'),
      value: `${weatherData.windSpeed} km/h`,
      color: 'text-chart-windy'
    },
    {
      icon: CloudRain,
      label: t('rainfall'),
      value: `${weatherData.rainfall} mm`,
      color: 'text-chart-wet'
    },
    {
      icon: Droplets,
      label: t('humidity'),
      value: `${weatherData.humidity}%`,
      color: 'text-chart-cold'
    }
  ];

  return (
    <Card className="animate-professional-fade-in-up bg-white/70 backdrop-blur-md border-0 shadow-2xl rounded-3xl overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-cyan-50/20 to-emerald-50/30 pointer-events-none"></div>
      <CardHeader className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 pb-6 sm:pb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg">
            <Thermometer className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">{t('details')}</CardTitle>
        </div>
        <Badge variant="outline" className="text-sm font-semibold px-4 py-2 rounded-xl shadow-lg bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200">
          {t('confidence')}: {Math.round(confidence * 100)}%
        </Badge>
      </CardHeader>
      <CardContent className="relative p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {details.map((detail, index) => (
            <div 
              key={index}
              className="group flex items-center gap-4 p-4 sm:p-5 rounded-2xl bg-white/60 hover:bg-white/80 border border-white/40 hover:border-white/60 transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              <div className="p-3 bg-gradient-to-br from-blue-500 via-cyan-600 to-emerald-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <detail.icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-600 mb-1">{detail.label}</p>
                <p className="font-black text-lg sm:text-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">{detail.value}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-gradient-to-r from-blue-50 via-cyan-50 to-emerald-50 rounded-2xl border border-blue-200 shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
              <CloudRain className="h-5 w-5 text-white" />
            </div>
            <h4 className="text-lg font-bold text-gray-800">Hava Durumu Açıklaması</h4>
          </div>
          <p className="text-base sm:text-lg text-gray-700 font-medium leading-relaxed">{weatherData.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
