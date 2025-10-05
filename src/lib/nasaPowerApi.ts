// NASA POWER API entegrasyonu
// https://power.larc.nasa.gov/api/temporal/hourly/point

export interface NasaPowerData {
  latitude: number;
  longitude: number;
  start: string; // YYYYMMDD format
  end: string;   // YYYYMMDD format
  parameters: string; // comma separated
  community: 'ag' | 'sb' | 're';
  format: 'json';
  units: 'metric';
}

export interface NasaPowerResponse {
  type: string;
  geometry: {
    type: string;
    coordinates: [number, number, number];
  };
  properties: {
    parameter: {
      [key: string]: {
        [dateTime: string]: number;
      };
    };
  };
  header: {
    title: string;
    api: {
      version: string;
      name: string;
    };
    fill_value: number;
    start: string;
    end: string;
  };
  messages: string[];
  parameters: {
    [key: string]: {
      units: string;
      longname: string;
    };
  };
  times: {
    data: string;
    process: string;
  };
}

// NASA POWER API base URL
const NASA_POWER_BASE_URL = 'https://power.larc.nasa.gov/api/temporal/hourly/point';

// Hava durumu parametreleri
export const WEATHER_PARAMETERS = [
  'T2M',        // Temperature at 2 meters
  'RH2M',       // Relative Humidity at 2 meters
  'PRECTOTCORR', // Precipitation
  'WS2M',       // Wind Speed at 2 meters
  'WD2M',       // Wind Direction at 2 meters
  'PS',         // Surface Pressure
  'ALLSKY_SFC_SW_DWN', // All Sky Surface Shortwave Downward Irradiance
  'T2MDEW',     // Dew/Frost Point at 2 meters
  'T2MWET',     // Wet Bulb Temperature at 2 meters
  'QV2M',       // Specific Humidity at 2 meters
  'WS10M',      // Wind Speed at 10 meters
  'WD10M'       // Wind Direction at 10 meters
].join(',');

// Risk analizi için özel parametreler
export const RISK_PARAMETERS = [
  'T2M',        // Sıcaklık
  'RH2M',       // Nem
  'PRECTOTCORR', // Yağış
  'WS2M',       // Rüzgar hızı
  'PS',         // Basınç
  'ALLSKY_SFC_SW_DWN' // Güneş ışınımı
].join(',');

// Tarih formatı dönüştürücü
export const formatDateForNasa = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

// Son 7 günün verilerini al
export const getLast7Days = (): { start: string; end: string } => {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 7);
  
  return {
    start: formatDateForNasa(start),
    end: formatDateForNasa(end)
  };
};

// NASA POWER API'den veri çek
export const fetchNasaPowerData = async (
  latitude: number,
  longitude: number,
  startDate?: string,
  endDate?: string,
  parameters: string = RISK_PARAMETERS
): Promise<NasaPowerResponse> => {
  const { start, end } = startDate && endDate 
    ? { start: startDate, end: endDate }
    : getLast7Days();

  const params = new URLSearchParams({
    start,
    end,
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    parameters,
    community: 'ag',
    format: 'json',
    units: 'metric'
  });

  const url = `${NASA_POWER_BASE_URL}?${params.toString()}`;
  
  console.log('NASA POWER API Request:', url);

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`NASA POWER API Error: ${response.status} ${response.statusText}`);
    }

    const data: NasaPowerResponse = await response.json();
    
    if (data.messages && data.messages.length > 0) {
      console.warn('NASA POWER API Messages:', data.messages);
    }

    return data;
  } catch (error) {
    console.error('NASA POWER API Error:', error);
    throw error;
  }
};

// NASA verilerini risk analizi formatına dönüştür
export const convertNasaDataToWeatherData = (nasaData: NasaPowerResponse) => {
  console.log('🔄 NASA verisi işleniyor:', nasaData);
  
  const { properties } = nasaData;
  const weatherData: any[] = [];

  if (!properties || !properties.parameter) {
    console.error('❌ NASA verisi geçersiz:', properties);
    return weatherData;
  }

  console.log('📊 NASA parametreleri:', Object.keys(properties.parameter));

  // İlk parametreyi referans al (tüm parametreler aynı zaman aralığına sahip)
  const firstParam = Object.keys(properties.parameter)[0];
  if (!firstParam) {
    console.error('❌ NASA parametreleri bulunamadı');
    return weatherData;
  }

  const timeStamps = Object.keys(properties.parameter[firstParam]);
  console.log('⏰ Zaman damgaları:', timeStamps.length, 'adet');

  timeStamps.forEach((timestamp, index) => {
    const date = new Date(
      parseInt(timestamp.substring(0, 4)), // year
      parseInt(timestamp.substring(4, 6)) - 1, // month (0-indexed)
      parseInt(timestamp.substring(6, 8)), // day
      parseInt(timestamp.substring(8, 10)) // hour
    );

    // İlk birkaç veri noktasını detaylı logla
    if (index < 3) {
      console.log(`🔍 Veri noktası ${index} (${timestamp}):`, {
        T2M: properties.parameter.T2M?.[timestamp],
        RH2M: properties.parameter.RH2M?.[timestamp],
        PRECTOTCORR: properties.parameter.PRECTOTCORR?.[timestamp],
        WS2M: properties.parameter.WS2M?.[timestamp],
        PS: properties.parameter.PS?.[timestamp],
        ALLSKY_SFC_SW_DWN: properties.parameter.ALLSKY_SFC_SW_DWN?.[timestamp]
      });
    }

    const weatherPoint: any = {
      datetime: date.toISOString(),
      timestamp: timestamp,
      temperature: properties.parameter.T2M?.[timestamp] || null,
      humidity: properties.parameter.RH2M?.[timestamp] || null,
      precipitation: properties.parameter.PRECTOTCORR?.[timestamp] || null,
      windSpeed: properties.parameter.WS2M?.[timestamp] || null,
      windDirection: properties.parameter.WD2M?.[timestamp] || null,
      pressure: properties.parameter.PS?.[timestamp] || null,
      solarRadiation: properties.parameter.ALLSKY_SFC_SW_DWN?.[timestamp] || null,
      dewPoint: properties.parameter.T2MDEW?.[timestamp] || null,
      wetBulbTemp: properties.parameter.T2MWET?.[timestamp] || null,
      specificHumidity: properties.parameter.QV2M?.[timestamp] || null,
      windSpeed10m: properties.parameter.WS10M?.[timestamp] || null,
      windDirection10m: properties.parameter.WD10M?.[timestamp] || null
    };

    // Null değerleri undefined yap (0 yapma!)
    Object.keys(weatherPoint).forEach(key => {
      if (weatherPoint[key] === null || weatherPoint[key] === -999) {
        weatherPoint[key] = undefined; // 0 yapma, undefined yap
      }
    });

    weatherData.push(weatherPoint);
  });

  console.log('✅ İşlenmiş NASA verisi:', weatherData.length, 'adet');
  if (weatherData.length > 0) {
    console.log('📋 İlk veri noktası:', weatherData[0]);
  }

  return weatherData;
};

// Risk analizi için NASA verilerini işle
export const processNasaDataForRiskAnalysis = (nasaData: NasaPowerResponse) => {
  console.log('🔍 NASA verisi risk analizi için işleniyor...');
  
  const weatherData = convertNasaDataToWeatherData(nasaData);
  
  if (weatherData.length === 0) {
    console.warn('⚠️ NASA verisi boş, varsayılan değerler döndürülüyor');
    return {
      current: null,
      average: null,
      trends: null,
      alerts: []
    };
  }

  // Son veri noktası (güncel)
  const current = weatherData[weatherData.length - 1];
  console.log('📊 Güncel veri:', current);

  // Ortalama değerler
  const average = {
    temperature: weatherData.reduce((sum, w) => sum + (w.temperature || 0), 0) / weatherData.length,
    humidity: weatherData.reduce((sum, w) => sum + (w.humidity || 0), 0) / weatherData.length,
    precipitation: weatherData.reduce((sum, w) => sum + (w.precipitation || 0), 0) / weatherData.length,
    windSpeed: weatherData.reduce((sum, w) => sum + (w.windSpeed || 0), 0) / weatherData.length,
    pressure: weatherData.reduce((sum, w) => sum + (w.pressure || 0), 0) / weatherData.length
  };

  console.log('📈 Ortalama değerler:', average);

  // Trend analizi
  const trends = {
    temperatureTrend: calculateTrend(weatherData.map(w => w.temperature).filter(t => t !== null)),
    humidityTrend: calculateTrend(weatherData.map(w => w.humidity).filter(h => h !== null)),
    precipitationTrend: calculateTrend(weatherData.map(w => w.precipitation).filter(p => p !== null)),
    windTrend: calculateTrend(weatherData.map(w => w.windSpeed).filter(w => w !== null))
  };

  console.log('📊 Trend analizi:', trends);

  // Uyarılar
  const alerts = generateWeatherAlerts(current, average);

  const result = {
    current,
    average,
    trends,
    alerts,
    rawData: weatherData
  };

  console.log('✅ Risk analizi sonucu:', result);
  return result;
};

// Trend hesaplama (basit lineer regresyon)
const calculateTrend = (values: number[]): 'increasing' | 'decreasing' | 'stable' => {
  if (values.length < 2) return 'stable';
  
  const n = values.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const y = values;
  
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  
  if (slope > 0.1) return 'increasing';
  if (slope < -0.1) return 'decreasing';
  return 'stable';
};

// Hava durumu uyarıları
const generateWeatherAlerts = (current: any, average: any) => {
  const alerts: string[] = [];
  
  if (current.temperature && current.temperature > 35) {
    alerts.push('Yüksek sıcaklık uyarısı');
  }
  
  if (current.temperature && current.temperature < -5) {
    alerts.push('Düşük sıcaklık uyarısı');
  }
  
  if (current.humidity && current.humidity > 90) {
    alerts.push('Yüksek nem uyarısı');
  }
  
  if (current.windSpeed && current.windSpeed > 15) {
    alerts.push('Güçlü rüzgar uyarısı');
  }
  
  if (current.precipitation && current.precipitation > 10) {
    alerts.push('Yoğun yağış uyarısı');
  }
  
  return alerts;
};

// Test fonksiyonu
export const testNasaPowerApi = async () => {
  try {
    console.log('🧪 NASA POWER API test başlatılıyor...');
    
    // Ankara koordinatları ile test
    const data = await fetchNasaPowerData(39.9334, 32.8597);
    console.log('✅ NASA POWER API Test Başarılı:', data);
    console.log('📊 NASA API yanıt yapısı:', {
      hasProperties: !!data.properties,
      hasParameter: !!data.properties?.parameter,
      parameterKeys: data.properties?.parameter ? Object.keys(data.properties.parameter) : [],
      firstParamSample: data.properties?.parameter ? 
        Object.keys(data.properties.parameter).slice(0, 3).reduce((acc, key) => {
          acc[key] = Object.keys(data.properties.parameter[key]).slice(0, 3);
          return acc;
        }, {} as any) : null
    });
    
    const processed = processNasaDataForRiskAnalysis(data);
    console.log('🔄 İşlenmiş Veri:', processed);
    console.log('📋 İşlenmiş veri detayları:', {
      hasCurrent: !!processed.current,
      currentKeys: processed.current ? Object.keys(processed.current) : [],
      currentValues: processed.current ? {
        temperature: processed.current.temperature,
        humidity: processed.current.humidity,
        windSpeed: processed.current.windSpeed,
        pressure: processed.current.pressure
      } : null
    });
    
    return { success: true, data: processed };
  } catch (error) {
    console.error('❌ NASA POWER API Test Hatası:', error);
    return { success: false, error: error.message };
  }
};
