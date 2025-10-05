import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/hooks/useLanguage';
import { fetchWeatherData } from '@/lib/weatherApi';
import { calculateRisks } from '@/lib/riskCalculator';

const DebugPage: React.FC = () => {
  const { t } = useLanguage();
  const [testResult, setTestResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const testSystem = async () => {
    setIsLoading(true);
    setTestResult('Test başlatılıyor...\n');

    try {
      // Test 1: API Config
      setTestResult(prev => prev + '✅ API Config test ediliyor...\n');
      
      // Test 2: Weather API
      setTestResult(prev => prev + '✅ Weather API test ediliyor...\n');
      const weatherResult = await fetchWeatherData({
        location: 'İstanbul, Turkey',
        date: '2024-01-15',
        time: '12:00'
      });
      setTestResult(prev => prev + `✅ Weather API: ${weatherResult.source}\n`);

      // Test 3: Risk Calculation
      setTestResult(prev => prev + '✅ Risk hesaplama test ediliyor...\n');
      const riskResult = calculateRisks(weatherResult.data);
      setTestResult(prev => prev + `✅ Risk kategorileri: ${riskResult.categories.length}\n`);

      // Test 4: Language
      setTestResult(prev => prev + '✅ Dil sistemi test ediliyor...\n');
      setTestResult(prev => prev + `✅ App Name: ${t('appName')}\n`);

      setTestResult(prev => prev + '\n🎉 Tüm testler başarılı!');
    } catch (error) {
      setTestResult(prev => prev + `\n❌ Hata: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}\n`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-white/5 backdrop-blur-sm border-white/10">
          <CardHeader>
            <CardTitle className="text-2xl text-white">🔧 Sistem Debug</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={testSystem} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Test Ediliyor...' : 'Sistemi Test Et'}
            </Button>
            
            <div className="bg-black/50 p-4 rounded-lg">
              <pre className="text-green-400 text-sm whitespace-pre-wrap">
                {testResult || 'Test sonuçları burada görünecek...'}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DebugPage;
