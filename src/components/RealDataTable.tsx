import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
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
  Download,
  RefreshCw
} from 'lucide-react';
import { NasaWeatherData } from '@/lib/riskCalculator';
import { WeatherPrediction, createPredictionFromNasaData, formatPredictionForDisplay } from '@/lib/predictionAlgorithm';
import { useState } from 'react';

interface RealDataTableProps {
  nasaData: NasaWeatherData[];
  cityName: string;
  source: 'nasa' | 'live' | 'fallback';
}

export const RealDataTable = ({ nasaData, cityName, source }: RealDataTableProps) => {
  const [showPredictions, setShowPredictions] = useState(false);
  const [predictionType, setPredictionType] = useState<'24hour' | '7day'>('24hour');

  // Tahmin algoritması oluştur
  const predictionAlgorithm = createPredictionFromNasaData(nasaData);
  const predictions = showPredictions 
    ? (predictionType === '24hour' 
        ? predictionAlgorithm.generate24HourPrediction()
        : predictionAlgorithm.generate7DayPrediction())
    : [];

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

  // Gerçek veri tablosu
  const renderRealDataTable = () => {
    if (nasaData.length === 0) {
      return (
        <div className="text-center py-8">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Veri Bulunamadı</h3>
          <p className="text-gray-500">Bu şehir için henüz veri çekilmemiş</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Özet Kartları */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Thermometer className="h-5 w-5 text-red-500" />
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {Math.round(nasaData[0]?.temperature || 0)}°C
                  </div>
                  <div className="text-xs text-muted-foreground">Sıcaklık</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Droplets className="h-5 w-5 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    %{Math.round(nasaData[0]?.humidity || 0)}
                  </div>
                  <div className="text-xs text-muted-foreground">Nem</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Wind className="h-5 w-5 text-green-500" />
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round((nasaData[0]?.windSpeed || 0) * 3.6)} km/h
                  </div>
                  <div className="text-xs text-muted-foreground">Rüzgar</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Gauge className="h-5 w-5 text-purple-500" />
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.round(nasaData[0]?.pressure || 0)} hPa
                  </div>
                  <div className="text-xs text-muted-foreground">Basınç</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detaylı Veri Tablosu */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Gerçek Zamanlı Veriler</CardTitle>
              {getSourceBadge()}
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Zaman</TableHead>
                  <TableHead className="text-center">Sıcaklık</TableHead>
                  <TableHead className="text-center">Nem</TableHead>
                  <TableHead className="text-center">Rüzgar</TableHead>
                  <TableHead className="text-center">Basınç</TableHead>
                  <TableHead className="text-center">Güneş</TableHead>
                  <TableHead className="text-center">Yağış</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nasaData.slice(0, 10).map((data, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {data.timestamp 
                        ? new Date(data.timestamp).toLocaleString('tr-TR')
                        : `Veri ${index + 1}`
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Thermometer className="h-4 w-4 text-red-500" />
                        <span className="font-semibold text-red-600">
                          {Math.round(data.temperature || 0)}°C
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Droplets className="h-4 w-4 text-blue-500" />
                        <span className="font-semibold text-blue-600">
                          %{Math.round(data.humidity || 0)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Wind className="h-4 w-4 text-green-500" />
                        <span className="font-semibold text-green-600">
                          {Math.round((data.windSpeed || 0) * 3.6)} km/h
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Gauge className="h-4 w-4 text-purple-500" />
                        <span className="font-semibold text-purple-600">
                          {Math.round(data.pressure || 0)} hPa
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Sun className="h-4 w-4 text-yellow-500" />
                        <span className="font-semibold text-yellow-600">
                          {Math.round(data.solarRadiation || 0)} W/m²
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <CloudRain className="h-4 w-4 text-blue-500" />
                        <span className="font-semibold text-blue-600">
                          {Math.round(data.precipitation || 0)} mm
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Tahmin tablosu
  const renderPredictionTable = () => {
    if (predictions.length === 0) return null;

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              {predictionType === '24hour' ? '24 Saatlik Tahmin' : '7 Günlük Tahmin'}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant={predictionType === '24hour' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPredictionType('24hour')}
              >
                24 Saat
              </Button>
              <Button
                variant={predictionType === '7day' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPredictionType('7day')}
              >
                7 Gün
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Zaman</TableHead>
                <TableHead className="text-center">Sıcaklık</TableHead>
                <TableHead className="text-center">Nem</TableHead>
                <TableHead className="text-center">Rüzgar</TableHead>
                <TableHead className="text-center">Basınç</TableHead>
                <TableHead className="text-center">Güneş</TableHead>
                <TableHead className="text-center">Yağış</TableHead>
                <TableHead className="text-center">Güven</TableHead>
                <TableHead className="text-center">Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {predictions.slice(0, predictionType === '24hour' ? 24 : 7).map((prediction, index) => {
                const formatted = formatPredictionForDisplay(prediction);
                return (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {formatted.formattedTime}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Thermometer className="h-4 w-4 text-red-500" />
                        <span className="font-semibold text-red-600">
                          {formatted.temperatureDisplay}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Droplets className="h-4 w-4 text-blue-500" />
                        <span className="font-semibold text-blue-600">
                          {formatted.humidityDisplay}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Wind className="h-4 w-4 text-green-500" />
                        <span className="font-semibold text-green-600">
                          {formatted.windDisplay}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Gauge className="h-4 w-4 text-purple-500" />
                        <span className="font-semibold text-purple-600">
                          {formatted.pressureDisplay}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Sun className="h-4 w-4 text-yellow-500" />
                        <span className="font-semibold text-yellow-600">
                          {formatted.solarDisplay}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <CloudRain className="h-4 w-4 text-blue-500" />
                        <span className="font-semibold text-blue-600">
                          {formatted.precipitationDisplay}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge 
                        variant="secondary" 
                        className={
                          prediction.confidence > 0.8 ? 'bg-green-100 text-green-800' :
                          prediction.confidence > 0.6 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }
                      >
                        {formatted.confidenceDisplay}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {prediction.trend === 'increasing' ? (
                        <TrendingUp className="h-4 w-4 text-green-500 mx-auto" />
                      ) : prediction.trend === 'decreasing' ? (
                        <TrendingDown className="h-4 w-4 text-red-500 mx-auto" />
                      ) : (
                        <Activity className="h-4 w-4 text-gray-500 mx-auto" />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Başlık ve Kontroller */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">{cityName} - Gerçek Veriler</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                NASA POWER API'den çekilen gerçek zamanlı hava durumu verileri
              </p>
            </div>
            <div className="flex items-center gap-2">
              {getSourceBadge()}
              <Button
                variant={showPredictions ? 'default' : 'outline'}
                onClick={() => setShowPredictions(!showPredictions)}
                size="sm"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {showPredictions ? 'Tahminleri Gizle' : 'Tahmin Göster'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Gerçek Veri Tablosu */}
      {renderRealDataTable()}

      {/* Tahmin Tablosu */}
      {showPredictions && renderPredictionTable()}
    </div>
  );
};
