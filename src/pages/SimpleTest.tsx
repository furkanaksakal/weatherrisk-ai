import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/hooks/useLanguage';
import { fetchWeatherData } from '@/lib/weatherApi';
import { calculateRisks } from '@/lib/riskCalculator';

const SimpleTest: React.FC = () => {
  const { t } = useLanguage();
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const testBasicFunctionality = async () => {
    setIsLoading(true);
    setResult('Test başlatılıyor...\n');

    try {
      // Test 1: Language
      setResult(prev => prev + `✅ Dil: ${t('appName')}\n`);

      // Test 2: Weather API
      setResult(prev => prev + '✅ Weather API test ediliyor...\n');
      const weatherResult = await fetchWeatherData({
        location: 'İstanbul, Turkey',
        date: '2024-01-15',
        time: '12:00'
      });
      setResult(prev => prev + `✅ Weather API: ${weatherResult.source}\n`);

      // Test 3: Risk Calculation
      setResult(prev => prev + '✅ Risk hesaplama test ediliyor...\n');
      const riskResult = calculateRisks(weatherResult.data);
      setResult(prev => prev + `✅ Risk kategorileri: ${riskResult.categories.length}\n`);

      setResult(prev => prev + '\n🎉 Tüm testler başarılı!');
    } catch (error) {
      setResult(prev => prev + `\n❌ Hata: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-2xl mx-auto">
        <Card className="bg-white/5 backdrop-blur-sm border-white/10">
          <CardHeader>
            <CardTitle className="text-2xl text-white">🧪 Basit Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={testBasicFunctionality} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Test Ediliyor...' : 'Temel Fonksiyonları Test Et'}
            </Button>
            
            <div className="bg-black/50 p-4 rounded-lg">
              <pre className="text-green-400 text-sm whitespace-pre-wrap">
                {result || 'Test sonuçları burada görünecek...'}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SimpleTest;
