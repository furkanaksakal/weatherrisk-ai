import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/useLanguage';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { RiskCard } from './RiskCard';
import { RiskChart } from './RiskChart';

interface PresentationModeProps {
  analysis: RiskAnalysis;
  confidence: number;
  onExit: () => void;
}

export function PresentationMode({ analysis, confidence, onExit }: PresentationModeProps) {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-50 bg-background animate-fade-in">
      {/* Exit Button */}
      <Button
        onClick={onExit}
        variant="ghost"
        size="icon"
        className="absolute top-4 right-4 z-10"
      >
        <X className="h-6 w-6" />
      </Button>

      {/* Content */}
      <div className="h-full overflow-y-auto">
        <div className="container mx-auto px-8 py-12 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-12 animate-slide-in">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {t('riskAnalysis')}
            </h1>
            <div className="text-2xl text-muted-foreground mb-2">
              {analysis.weatherData.location}
            </div>
            <div className="text-xl text-muted-foreground">
              {analysis.weatherData.date} {analysis.weatherData.time && `• ${analysis.weatherData.time}`}
            </div>
            <div className="mt-4 inline-block px-6 py-2 bg-accent/20 rounded-full text-sm">
              {t('confidence')}: {Math.round(confidence * 100)}%
            </div>
          </div>

          {/* Explanation */}
          <div className="mb-12 text-center">
            <div className="max-w-4xl mx-auto p-8 bg-card rounded-2xl border-2 border-primary/20 animate-fade-in">
              <p className="text-2xl leading-relaxed text-foreground">
                {analysis.explanation}
              </p>
            </div>
          </div>

          {/* Risk Categories */}
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-6 text-center">{t('riskAnalysis')}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {analysis.categories.map((category, index) => (
                <div key={category.name} style={{ animationDelay: `${index * 100}ms` }}>
                  <RiskCard category={category} />
                </div>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="mb-12">
            <RiskChart categories={analysis.categories} />
          </div>

          {/* Weather Details */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="text-5xl font-bold text-chart-hot mb-2">
                {analysis.weatherData.temperature}°C
              </div>
              <div className="text-muted-foreground">{t('temperature')}</div>
            </div>
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="text-5xl font-bold text-chart-windy mb-2">
                {analysis.weatherData.windSpeed}
              </div>
              <div className="text-muted-foreground">{t('wind')} (km/h)</div>
            </div>
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="text-5xl font-bold text-chart-wet mb-2">
                {analysis.weatherData.rainfall}mm
              </div>
              <div className="text-muted-foreground">{t('rainfall')}</div>
            </div>
            <div className="p-6 bg-card rounded-xl border border-border">
              <div className="text-5xl font-bold text-chart-cold mb-2">
                {analysis.weatherData.humidity}%
              </div>
              <div className="text-muted-foreground">{t('humidity')}</div>
            </div>
          </div>

          {/* Team Credit */}
          <div className="mt-16 text-center text-muted-foreground">
            <p className="text-lg">{t('team')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
