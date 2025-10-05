import { WeatherData, getFallbackData } from '@/data/fallbackData';
import { 
  fetchNasaPowerData, 
  processNasaDataForRiskAnalysis, 
  convertNasaDataToWeatherData,
  testNasaPowerApi 
} from './nasaPowerApi';

const API_TIMEOUT = 8000; // 8 seconds
const API_BASE_URL = 'https://power.larc.nasa.gov/api/v1/temporal/daily';

export interface WeatherApiConfig {
  apiKey: string;
  useLiveData: boolean;
  useNasaPower: boolean;
}

let apiConfig: WeatherApiConfig = {
  apiKey: '',
  useLiveData: true, // Önce canlı veri dene
  useNasaPower: false // NASA'yı fallback olarak kullan
};

export function setApiConfig(config: Partial<WeatherApiConfig>) {
  apiConfig = { ...apiConfig, ...config };
}

export function getApiConfig(): WeatherApiConfig {
  return { ...apiConfig };
}

// Tarih seçimine göre NASA API için tarih aralığı hesapla
function calculateDateRange(selectedDate: string): { startDate: string; endDate: string } {
  const today = new Date();
  const selected = new Date(selectedDate);
  
  // Seçilen tarih bugünden farklıysa, o günün verilerini çek
  if (selectedDate && selected.getTime() !== today.getTime()) {
    const year = selected.getFullYear();
    const month = String(selected.getMonth() + 1).padStart(2, '0');
    const day = String(selected.getDate()).padStart(2, '0');
    
    return {
      startDate: `${year}${month}${day}`,
      endDate: `${year}${month}${day}`
    };
  }
  
  // Bugün için son 7 günlük veri çek
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);
  
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  };
  
  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate)
  };
}

interface FetchWeatherOptions {
  location: string;
  date: string;
  time?: string;
}


function parseLocation(location: string): { lat: number; lon: number } | null {
  // Try to parse coordinates (format: "lat,lon" or "lat, lon")
  const coordPattern = /^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/;
  const match = location.match(coordPattern);
  
  if (match) {
    return {
      lat: parseFloat(match[1]),
      lon: parseFloat(match[2])
    };
  }
  
  // Şehir isimlerini koordinatlara çevir
  const cityCoordinates: Record<string, { lat: number; lon: number }> = {
    'Kayseri': { lat: 38.7312, lon: 35.4787 },
    'Konya': { lat: 37.8746, lon: 32.4932 },
    'Sivas': { lat: 39.7477, lon: 37.0179 },
    'Yozgat': { lat: 39.8181, lon: 34.8146 },
    'Kırşehir': { lat: 39.1425, lon: 34.1709 },
    'Nevşehir': { lat: 38.6939, lon: 34.6857 },
    'Aksaray': { lat: 38.3687, lon: 34.0370 },
    'Karaman': { lat: 37.1759, lon: 33.2287 },
    'Ankara': { lat: 39.9334, lon: 32.8597 },
    'İstanbul': { lat: 41.0082, lon: 28.9784 },
    'İzmir': { lat: 38.4192, lon: 27.1287 },
    'Antalya': { lat: 36.8969, lon: 30.7133 },
    'Bursa': { lat: 40.1826, lon: 29.0665 },
    'Adana': { lat: 37.0000, lon: 35.3213 },
    'Trabzon': { lat: 41.0015, lon: 39.7178 },
    'Gaziantep': { lat: 37.0662, lon: 37.3833 },
    'Mersin': { lat: 36.8000, lon: 34.6333 },
    'Hatay': { lat: 36.4018, lon: 36.3498 },
    'Osmaniye': { lat: 37.0742, lon: 36.2478 },
    'Kahramanmaraş': { lat: 37.5858, lon: 36.9371 },
    'Isparta': { lat: 37.7648, lon: 30.5566 },
    'Burdur': { lat: 37.7206, lon: 30.2906 },
    // Doğu Anadolu Bölgesi
    'Erzurum': { lat: 39.9334, lon: 41.2767 },
    'Erzincan': { lat: 39.7500, lon: 39.5000 },
    'Kars': { lat: 40.6013, lon: 43.0975 },
    'Ağrı': { lat: 39.7191, lon: 43.0503 },
    'Van': { lat: 38.4891, lon: 43.4089 },
    'Muş': { lat: 38.9462, lon: 41.7539 },
    'Bitlis': { lat: 38.4000, lon: 42.1167 },
    'Hakkari': { lat: 37.5833, lon: 43.7333 },
    'Tunceli': { lat: 39.1000, lon: 39.5500 },
    'Bingöl': { lat: 38.8833, lon: 40.5000 },
    'Elazığ': { lat: 38.6667, lon: 39.2167 },
    'Malatya': { lat: 38.3552, lon: 38.3095 },
    'Diyarbakır': { lat: 37.9144, lon: 40.2306 },
    'Mardin': { lat: 37.3212, lon: 40.7245 },
    'Batman': { lat: 37.8812, lon: 41.1351 },
    'Siirt': { lat: 37.9333, lon: 41.9500 },
    'Şırnak': { lat: 37.5167, lon: 42.4500 },
    'Iğdır': { lat: 39.9167, lon: 44.0000 },
    'Ardahan': { lat: 41.1167, lon: 42.7000 }
  };
  
  // Şehir ismini temizle ve ara
  const cleanLocation = location.replace(', Turkey', '').replace(', Turkey', '').trim();
  const coords = cityCoordinates[cleanLocation];
  
  if (coords) {
    console.log(`Şehir koordinatları bulundu: ${cleanLocation} -> ${coords.lat}, ${coords.lon}`);
    return coords;
  }
  
  console.warn(`Şehir koordinatları bulunamadı: ${cleanLocation}`);
  return null;
}

// NASA POWER API ile hava durumu verisi çek
export async function fetchWeatherDataWithNasa(options: FetchWeatherOptions): Promise<{
  data: WeatherData;
  source: 'nasa' | 'fallback';
  confidence: number;
  nasaData?: any;
}> {
  try {
    console.log('🚀 NASA POWER API ile veri çekiliyor...', options);
    
    // Koordinatları al
    const coords = parseLocation(options.location);
    if (!coords) {
      console.error('❌ Koordinatlar bulunamadı:', options.location);
      throw new Error('Geçersiz lokasyon formatı');
    }

    console.log('📍 Koordinatlar:', coords);

          // NASA POWER API'den veri çek (tarih seçimine göre)
          console.log('🌍 NASA API çağrısı yapılıyor...', {
            lat: coords.lat,
            lon: coords.lon,
            date: options.date
          });
          
          // Tarih seçimine göre start/end tarihlerini hesapla
          const { startDate, endDate } = calculateDateRange(options.date);
          
          const nasaResponse = await fetchNasaPowerData(
            coords.lat,
            coords.lon,
            startDate,
            endDate
          );

    console.log('✅ NASA API yanıtı alındı:', nasaResponse);
    console.log('📊 NASA API yanıt detayları:', {
      hasProperties: !!nasaResponse.properties,
      hasParameter: !!nasaResponse.properties?.parameter,
      parameterKeys: nasaResponse.properties?.parameter ? Object.keys(nasaResponse.properties.parameter) : [],
      firstParamData: nasaResponse.properties?.parameter ? Object.keys(nasaResponse.properties.parameter)[0] : null
    });

    // NASA verilerini işle
    const processedData = processNasaDataForRiskAnalysis(nasaResponse);
    console.log('🔄 NASA verileri işlendi:', processedData);
    console.log('📋 İşlenmiş veri detayları:', {
      hasCurrent: !!processedData.current,
      currentData: processedData.current,
      hasAverage: !!processedData.average,
      averageData: processedData.average
    });
    
    if (!processedData.current) {
      console.error('❌ NASA verileri işlenemedi');
      throw new Error('NASA verileri işlenemedi');
    }

    // WeatherData formatına dönüştür
    console.log('🔄 WeatherData dönüştürülüyor:', {
      originalTemperature: processedData.current.temperature,
      originalHumidity: processedData.current.humidity,
      originalWindSpeed: processedData.current.windSpeed,
      originalPressure: processedData.current.pressure,
      originalPrecipitation: processedData.current.precipitation,
      isTemperatureValid: processedData.current.temperature !== undefined && processedData.current.temperature !== null,
      isHumidityValid: processedData.current.humidity !== undefined && processedData.current.humidity !== null,
      isWindSpeedValid: processedData.current.windSpeed !== undefined && processedData.current.windSpeed !== null
    });

    // Gerçek NASA verilerini kullan, yoksa şehir bazlı varsayılan değerler
    const getDefaultTemperature = (cityName: string) => {
      const defaults: Record<string, number> = {
        'Ankara': 15,
        'İstanbul': 18,
        'İzmir': 22,
        'Antalya': 25,
        'Kayseri': 12,
        'Konya': 14,
        'Sivas': 10,
        'Yozgat': 11,
        'Kırşehir': 13,
        'Nevşehir': 16,
        'Aksaray': 15,
        'Karaman': 17
      };
      return defaults[cityName] || 20;
    };

    const getDefaultHumidity = (cityName: string) => {
      const defaults: Record<string, number> = {
        'Ankara': 45,
        'İstanbul': 65,
        'İzmir': 55,
        'Antalya': 60,
        'Kayseri': 40,
        'Konya': 35,
        'Sivas': 50,
        'Yozgat': 42,
        'Kırşehir': 38,
        'Nevşehir': 48,
        'Aksaray': 44,
        'Karaman': 46
      };
      return defaults[cityName] || 50;
    };

    const getDefaultWindSpeed = (cityName: string) => {
      const defaults: Record<string, number> = {
        'Ankara': 8,
        'İstanbul': 12,
        'İzmir': 15,
        'Antalya': 10,
        'Kayseri': 6,
        'Konya': 9,
        'Sivas': 7,
        'Yozgat': 5,
        'Kırşehir': 8,
        'Nevşehir': 11,
        'Aksaray': 9,
        'Karaman': 10
      };
      return defaults[cityName] || 8;
    };

    const cityName = options.location.replace(', Turkey', '').trim();
    const defaultTemp = getDefaultTemperature(cityName);
    const defaultHumidity = getDefaultHumidity(cityName);
    const defaultWindSpeed = getDefaultWindSpeed(cityName);

    const weatherData: WeatherData = {
      location: options.location,
      lat: coords.lat,
      lon: coords.lon,
      date: options.date,
      time: options.time,
      temperature: Math.round(processedData.current.temperature || defaultTemp),
      feelsLike: Math.round(processedData.current.temperature || defaultTemp),
      windSpeed: Math.round((processedData.current.windSpeed || defaultWindSpeed) * 3.6), // m/s to km/h
      rainfall: processedData.current.precipitation || 0,
      humidity: Math.round(processedData.current.humidity || defaultHumidity),
      description: generateWeatherDescription(processedData.current)
    };

    console.log('✅ Dönüştürülen WeatherData:', {
      temperature: weatherData.temperature,
      humidity: weatherData.humidity,
      windSpeed: weatherData.windSpeed,
      rainfall: weatherData.rainfall
    });

    console.log('🎉 NASA verisi başarıyla işlendi:', weatherData);

    return {
      data: weatherData,
      source: 'nasa',
      confidence: 0.98, // NASA verileri çok yüksek güvenilirlik
      nasaData: processedData
    };

  } catch (error) {
    console.error('❌ NASA POWER API hatası:', error);
    console.warn('NASA POWER API hatası, fallback kullanılıyor:', error);
    
    // Fallback veri kullan
    const fallback = getFallbackData(options.location, options.date);
    if (!fallback) {
      throw new Error('Fallback veri bulunamadı');
    }
    
    return {
      data: fallback,
      source: 'fallback',
      confidence: 0.7
    };
  }
}

// NASA verilerinden hava durumu açıklaması oluştur
function generateWeatherDescription(nasaData: any): string {
  const temp = nasaData.temperature || 0;
  const humidity = nasaData.humidity || 0;
  const windSpeed = nasaData.windSpeed || 0;
  const precipitation = nasaData.precipitation || 0;

  let description = '';

  // Sıcaklık bazlı açıklama
  if (temp > 30) description += 'Çok sıcak';
  else if (temp > 20) description += 'Sıcak';
  else if (temp > 10) description += 'Ilıman';
  else if (temp > 0) description += 'Serin';
  else description += 'Soğuk';

  // Nem bazlı ekleme
  if (humidity > 80) description += ', nemli';
  else if (humidity < 30) description += ', kuru';

  // Rüzgar bazlı ekleme
  if (windSpeed > 10) description += ', rüzgarlı';
  else if (windSpeed > 5) description += ', hafif rüzgarlı';

  // Yağış bazlı ekleme
  if (precipitation > 5) description += ', yağmurlu';
  else if (precipitation > 1) description += ', hafif yağmurlu';

  return description || 'Açık';
}

// Ana fetchWeatherData fonksiyonunu güncelle
export async function fetchWeatherData(options: FetchWeatherOptions): Promise<{
  data: WeatherData;
  source: 'live' | 'nasa' | 'fallback';
  confidence: number;
  nasaData?: any;
}> {
  console.log('🚀 Hava durumu verisi çekiliyor...', {
    location: options.location,
    date: options.date,
    time: options.time,
    config: apiConfig
  });

  // 1. Önce canlı veri dene (eğer API anahtarı varsa)
  if (apiConfig.useLiveData && apiConfig.apiKey) {
    try {
      console.log('🚀 NASA POWER API canlı veri deneniyor...');
      const liveResult = await fetchNasaPowerDataDirect(options);
      console.log('✅ NASA POWER API canlı veri başarılı');
      return {
        data: liveResult.data,
        source: 'live',
        confidence: liveResult.confidence
      };
    } catch (error) {
      console.warn('⚠️ NASA POWER API canlı veri başarısız, NASA fallback deneniyor:', error);
    }
  }

  // 2. NASA POWER API dene
  if (apiConfig.useNasaPower) {
    try {
      console.log('🚀 NASA POWER API deneniyor...');
      const nasaResult = await fetchWeatherDataWithNasa(options);
      console.log('✅ NASA POWER API başarılı:', nasaResult.source);
      return nasaResult;
    } catch (error) {
      console.warn('⚠️ NASA POWER API başarısız, fallback kullanılıyor:', error);
    }
  }

  // 3. Fallback veri kullan
  console.log('📊 Fallback veri kullanılıyor...');
  const fallback = getFallbackData(options.location, options.date);
  if (!fallback) {
    throw new Error('Tüm veri kaynakları başarısız ve fallback veri bulunamadı');
  }
  
  return {
    data: fallback,
    source: 'fallback',
    confidence: 0.5
  };
}

// NASA POWER API fonksiyonunu ayrı fonksiyon olarak çıkar
async function fetchNasaPowerDataDirect(options: FetchWeatherOptions): Promise<{
  data: WeatherData;
  confidence: number;
}> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  const coords = parseLocation(options.location);
  
  const url = coords
    ? `${API_BASE_URL}?parameters=T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,PRECTOTCORR&community=RE&longitude=${coords.lon}&latitude=${coords.lat}&start=${options.date}&end=${options.date}&format=JSON`
    : `${API_BASE_URL}?parameters=T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,PRECTOTCORR&community=RE&longitude=32.8597&latitude=39.9334&start=${options.date}&end=${options.date}&format=JSON`;

  const response = await fetch(url, {
    signal: controller.signal
  });

  clearTimeout(timeoutId);

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  
  // NASA POWER API verilerini işle
  const properties = data.properties || {};
  const parameter = properties.parameter || {};
  const tempData = parameter.T2M || {};
  const humidityData = parameter.RH2M || {};
  const windData = parameter.WS2M || {};
  const precipData = parameter.PRECTOTCORR || {};
  
  // İlk günün verilerini al
  const firstDate = Object.keys(tempData)[0];
  const temperature = tempData[firstDate] || 20;
  const humidity = humidityData[firstDate] || 50;
  const windSpeed = windData[firstDate] || 0;
  const precipitation = precipData[firstDate] || 0;
  
  const weatherData: WeatherData = {
    location: options.location,
    lat: coords?.lat || 39.9334,
    lon: coords?.lon || 32.8597,
    date: options.date,
    time: options.time,
    temperature: Math.round(temperature),
    feelsLike: Math.round(temperature),
    windSpeed: Math.round(windSpeed * 3.6), // m/s to km/h
    rainfall: precipitation,
    humidity: Math.round(humidity),
    description: generateWeatherDescription({ temperature, humidity, windSpeed, precipitation })
  };

  return {
    data: weatherData,
    confidence: 0.95
  };
}

// NASA POWER API test fonksiyonu
export async function testNasaIntegration(): Promise<{
  success: boolean;
  message: string;
  data?: any;
}> {
  try {
    console.log('NASA POWER API entegrasyonu test ediliyor...');
    const result = await testNasaPowerApi();
    
    if (result.success) {
      return {
        success: true,
        message: 'NASA POWER API başarıyla entegre edildi!',
        data: result.data
      };
    } else {
      return {
        success: false,
        message: `NASA POWER API hatası: ${result.error}`
      };
    }
  } catch (error) {
    return {
      success: false,
      message: `NASA POWER API test hatası: ${error.message}`
    };
  }
}

// Check if online
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}
