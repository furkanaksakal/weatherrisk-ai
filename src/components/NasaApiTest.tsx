import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Activity, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Rocket,
  Globe,
  Database
} from 'lucide-react';
import { testNasaPowerApi } from '@/lib/nasaPowerApi';
import { fetchWeatherData, setApiConfig, getApiConfig } from '@/lib/weatherApi';

export const NasaApiTest = () => {
  const [isTesting, setIsTesting] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const runNasaTest = async () => {
    setIsTesting(true);
    setError(null);
    setTestResults(null);

    try {
      console.log('🧪 NASA API test başlatılıyor...');
      
      // API konfigürasyonunu kontrol et
      const config = getApiConfig();
      console.log('⚙️ Mevcut konfigürasyon:', config);
      
      // NASA API testini çalıştır
      const nasaTest = await testNasaPowerApi();
      console.log('🚀 NASA API test sonucu:', nasaTest);
      
      // Gerçek veri çekme testi
      console.log('🌍 Gerçek veri çekme testi...');
      const weatherTest = await fetchWeatherData({
        location: 'Kayseri, Turkey',
        date: new Date().toISOString().split('T')[0],
        time: '14:00'
      });
      
      console.log('🌤️ Hava durumu test sonucu:', weatherTest);
      
      setTestResults({
        nasaTest,
        weatherTest,
        config
      });
      
    } catch (err: any) {
      console.error('❌ Test hatası:', err);
      setError(err.message || 'Bilinmeyen hata');
    } finally {
      setIsTesting(false);
    }
  };

  const getStatusIcon = (success: boolean) => {
    if (success) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    return <XCircle className="h-5 w-5 text-red-500" />;
  };

  const getStatusBadge = (success: boolean) => {
    if (success) {
      return <Badge className="bg-green-100 text-green-800">Başarılı</Badge>;
    }
    return <Badge className="bg-red-100 text-red-800">Başarısız</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">NASA POWER API Test</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button 
              onClick={runNasaTest} 
              disabled={isTesting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isTesting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Test Ediliyor...
                </>
              ) : (
                <>
                  <Activity className="h-4 w-4 mr-2" />
                  NASA API Test Et
                </>
              )}
            </Button>
            
            {testResults && (
              <Badge variant="outline" className="text-green-600">
                Test Tamamlandı
              </Badge>
            )}
          </div>

          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Hata:</strong> {error}
              </AlertDescription>
            </Alert>
          )}

          {testResults && (
            <div className="space-y-4">
              {/* NASA API Test Sonucu */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">NASA POWER API Test</CardTitle>
                    {getStatusIcon(testResults.nasaTest.success)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Durum:</span>
                      {getStatusBadge(testResults.nasaTest.success)}
                    </div>
                    {testResults.nasaTest.success && testResults.nasaTest.data && (
                      <div className="mt-3 p-3 bg-green-50 rounded-lg">
                        <h4 className="font-medium text-green-800 mb-2">Alınan Veriler:</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>Sıcaklık: {testResults.nasaTest.data.current?.temperature?.toFixed(1)}°C</div>
                          <div>Nem: %{testResults.nasaTest.data.current?.humidity?.toFixed(1)}</div>
                          <div>Rüzgar: {testResults.nasaTest.data.current?.windSpeed?.toFixed(1)} m/s</div>
                          <div>Basınç: {testResults.nasaTest.data.current?.pressure?.toFixed(1)} hPa</div>
                        </div>
                      </div>
                    )}
                    {!testResults.nasaTest.success && (
                      <div className="mt-3 p-3 bg-red-50 rounded-lg">
                        <p className="text-red-800 text-sm">
                          <strong>Hata:</strong> {testResults.nasaTest.error}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Hava Durumu Test Sonucu */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Hava Durumu Veri Çekme Testi</CardTitle>
                    {getStatusIcon(testResults.weatherTest.source !== 'fallback')}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Veri Kaynağı:</span>
                      <Badge className={
                        testResults.weatherTest.source === 'nasa' ? 'bg-blue-100 text-blue-800' :
                        testResults.weatherTest.source === 'live' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {testResults.weatherTest.source === 'nasa' ? '🚀 NASA' :
                         testResults.weatherTest.source === 'live' ? '🌐 Canlı' :
                         '📊 Demo'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Güven Skoru:</span>
                      <span className="font-medium">%{Math.round(testResults.weatherTest.confidence * 100)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Lokasyon:</span>
                      <span>{testResults.weatherTest.data.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Sıcaklık:</span>
                      <span>{testResults.weatherTest.data.temperature}°C</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Nem:</span>
                      <span>%{testResults.weatherTest.data.humidity}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Rüzgar:</span>
                      <span>{testResults.weatherTest.data.windSpeed} km/h</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Konfigürasyon */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Mevcut Konfigürasyon</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span>NASA POWER API:</span>
                      <Badge className={testResults.config.useNasaPower ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {testResults.config.useNasaPower ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Canlı API:</span>
                      <Badge className={testResults.config.useLiveData ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {testResults.config.useLiveData ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>API Anahtarı:</span>
                      <Badge className={testResults.config.apiKey ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {testResults.config.apiKey ? 'Mevcut' : 'Yok'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
