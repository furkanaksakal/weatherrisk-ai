import { WeatherData } from '@/data/fallbackData';

// NASA POWER API veri yapısı
export interface NasaWeatherData {
  temperature?: number;
  humidity?: number;
  precipitation?: number;
  windSpeed?: number;
  windDirection?: number;
  pressure?: number;
  solarRadiation?: number;
  dewPoint?: number;
  wetBulbTemp?: number;
  specificHumidity?: number;
  windSpeed10m?: number;
  windDirection10m?: number;
  datetime?: string;
  timestamp?: string;
}

// Gelişmiş risk analizi için NASA verileri
export interface EnhancedRiskAnalysis extends RiskAnalysis {
  nasaData?: NasaWeatherData;
  trends?: {
    temperatureTrend: 'increasing' | 'decreasing' | 'stable';
    humidityTrend: 'increasing' | 'decreasing' | 'stable';
    precipitationTrend: 'increasing' | 'decreasing' | 'stable';
    windTrend: 'increasing' | 'decreasing' | 'stable';
  };
  alerts?: string[];
  confidence: number;
}

export interface RiskCategory {
  name: 'veryHot' | 'veryCold' | 'veryWindy' | 'veryWet' | 'veryUncomfortable';
  probability: number;
  reason: string;
}

export interface RiskAnalysis {
  categories: RiskCategory[];
  weatherData: WeatherData;
  explanation: string;
}

// Thresholds for risk categorization
const THRESHOLDS = {
  veryHot: {
    feelsLike: 30,
    temp: 33
  },
  veryCold: {
    feelsLike: 5,
    temp: 0
  },
  veryWindy: {
    high: 54, // km/h (15 m/s)
    moderate: 29 // km/h (8 m/s)
  },
  veryWet: {
    probability: 60,
    amount: 5 // mm
  }
};

// Calculate risk probabilities based on weather data
export function calculateRisks(
  weatherData: WeatherData,
  forecastWeight: number = 0.7,
  climatologyWeight: number = 0.3
): RiskAnalysis {
  console.log('🔍 Risk hesaplama başlıyor:', {
    temperature: weatherData.temperature,
    feelsLike: weatherData.feelsLike,
    humidity: weatherData.humidity,
    windSpeed: weatherData.windSpeed,
    rainfall: weatherData.rainfall,
    location: weatherData.location,
    date: weatherData.date,
    time: weatherData.time
  });

  const categories: RiskCategory[] = [];

  // VERY HOT calculation
  const hotScore = calculateHotRisk(weatherData);
  console.log('🔥 Hot risk skoru:', hotScore);
  categories.push({
    name: 'veryHot',
    probability: Math.round(hotScore * 100),
    reason: `Hissedilen sıcaklık ${weatherData.feelsLike}°C, gerçek sıcaklık ${weatherData.temperature}°C`
  });

  // VERY COLD calculation
  const coldScore = calculateColdRisk(weatherData);
  console.log('❄️ Cold risk skoru:', coldScore);
  categories.push({
    name: 'veryCold',
    probability: Math.round(coldScore * 100),
    reason: `Hissedilen sıcaklık ${weatherData.feelsLike}°C, rüzgar ${weatherData.windSpeed} km/h`
  });

  // VERY WINDY calculation
  const windyScore = calculateWindyRisk(weatherData);
  console.log('💨 Windy risk skoru:', windyScore);
  categories.push({
    name: 'veryWindy',
    probability: Math.round(windyScore * 100),
    reason: `Rüzgar hızı ${weatherData.windSpeed} km/h`
  });

  // VERY WET calculation
  const wetScore = calculateWetRisk(weatherData);
  console.log('💧 Wet risk skoru:', wetScore);
  categories.push({
    name: 'veryWet',
    probability: Math.round(wetScore * 100),
    reason: `Yağış miktarı ${weatherData.rainfall} mm, nem %${weatherData.humidity}`
  });

  // VERY UNCOMFORTABLE calculation
  const uncomfortableScore = calculateUncomfortableRisk(weatherData);
  console.log('😰 Uncomfortable risk skoru:', uncomfortableScore);
  categories.push({
    name: 'veryUncomfortable',
    probability: Math.round(uncomfortableScore * 100),
    reason: `Nem %${weatherData.humidity}, sıcaklık ${weatherData.temperature}°C, rüzgar ${weatherData.windSpeed} km/h`
  });

  // Artık her zaman 5 kategori var

  console.log('📊 Risk kategorileri:', categories);

  // Generate explanation
  const explanation = generateExplanation(weatherData, categories);

  const result = {
    categories,
    weatherData,
    explanation
  };
  
  console.log('✅ Risk analizi sonucu:', result);
  return result;
}

function calculateHotRisk(data: WeatherData): number {
  console.log('🔥 Hot risk hesaplanıyor:', {
    feelsLike: data.feelsLike,
    temperature: data.temperature,
    feelsLikeThreshold: THRESHOLDS.veryHot.feelsLike,
    tempThreshold: THRESHOLDS.veryHot.temp
  });
  
  // Daha gerçekçi sıcaklık riski hesaplama
  let hotScore = 0;
  
  // Sıcaklık bazlı risk (20°C üzeri - daha düşük eşik)
  if (data.temperature >= 20) {
    hotScore = Math.min((data.temperature - 20) / 25, 1);
  }
  
  // Hissedilen sıcaklık bazlı risk (25°C üzeri - daha düşük eşik)
  if (data.feelsLike >= 25) {
    hotScore = Math.max(hotScore, Math.min((data.feelsLike - 25) / 25, 1));
  }
  
  // Nem ile kombinasyon (yüksek nem + sıcaklık = daha yüksek risk)
  if (data.temperature >= 20 && data.humidity >= 50) {
    hotScore *= 1.2; // %20 artır
  }

  const result = Math.min(hotScore, 1);
  console.log('🔥 Hot risk sonucu:', { hotScore, result });
  return result;
}

function calculateColdRisk(data: WeatherData): number {
  console.log('❄️ Cold risk hesaplanıyor:', {
    feelsLike: data.feelsLike,
    temperature: data.temperature,
    feelsLikeThreshold: THRESHOLDS.veryCold.feelsLike,
    tempThreshold: THRESHOLDS.veryCold.temp
  });
  
  // Daha gerçekçi soğuk riski hesaplama
  let coldScore = 0;
  
  // Sıcaklık bazlı risk (10°C altı - daha yüksek eşik)
  if (data.temperature <= 10) {
    coldScore = Math.min((10 - data.temperature) / 20, 1);
  }
  
  // Hissedilen sıcaklık bazlı risk (5°C altı - daha yüksek eşik)
  if (data.feelsLike <= 5) {
    coldScore = Math.max(coldScore, Math.min((5 - data.feelsLike) / 25, 1));
  }
  
  // Rüzgar ile kombinasyon (güçlü rüzgar + soğuk = daha yüksek risk)
  if (data.temperature <= 15 && data.windSpeed >= 15) {
    coldScore *= 1.3; // %30 artır
  }

  const result = Math.min(coldScore, 1);
  console.log('❄️ Cold risk sonucu:', { coldScore, result });
  return result;
}

function calculateWindyRisk(data: WeatherData): number {
  console.log('💨 Windy risk hesaplanıyor:', {
    windSpeed: data.windSpeed,
    moderateThreshold: THRESHOLDS.veryWindy.moderate,
    highThreshold: THRESHOLDS.veryWindy.high
  });
  
  // Daha gerçekçi rüzgar riski hesaplama
  let windyScore = 0;
  
  // Rüzgar hızı bazlı risk (10 km/h üzeri - daha düşük eşik)
  if (data.windSpeed >= 10) {
    windyScore = Math.min((data.windSpeed - 10) / 40, 1);
  }
  
  // Güçlü rüzgar (25 km/h üzeri - daha düşük eşik)
  if (data.windSpeed >= 25) {
    windyScore = 1; // %100 risk
  }
  
  // Yağış ile kombinasyon (güçlü rüzgar + yağış = daha yüksek risk)
  if (data.windSpeed >= 10 && data.rainfall > 0) {
    windyScore *= 1.2; // %20 artır
  }

  const result = Math.min(windyScore, 1);
  console.log('💨 Windy risk sonucu:', { windyScore, result });
  return result;
}

function calculateWetRisk(data: WeatherData): number {
  console.log('💧 Wet risk hesaplanıyor:', {
    rainfall: data.rainfall,
    humidity: data.humidity,
    rainfallThreshold: THRESHOLDS.veryWet.amount
  });
  
  // Daha gerçekçi yağış riski hesaplama
  let wetScore = 0;
  
  // Yağış bazlı risk (1 mm üzeri - daha düşük eşik)
  if (data.rainfall >= 1) {
    wetScore = Math.min(data.rainfall / 15, 1);
  }
  
  // Nem bazlı risk (70% üzeri - daha düşük eşik)
  if (data.humidity >= 70) {
    wetScore = Math.max(wetScore, (data.humidity - 70) / 30);
  }
  
  // Yoğun yağış (10 mm üzeri - daha düşük eşik)
  if (data.rainfall >= 10) {
    wetScore = 1; // %100 risk
  }
  
  // Sıcaklık ile kombinasyon (düşük sıcaklık + yağış = daha yüksek risk)
  if (data.rainfall > 0 && data.temperature < 18) {
    wetScore *= 1.1; // %10 artır
  }

  const result = Math.min(wetScore, 1);
  console.log('💧 Wet risk sonucu:', { wetScore, result });
  return result;
}

function calculateUncomfortableRisk(data: WeatherData): number {
  console.log('😰 Uncomfortable risk hesaplanıyor:', {
    temperature: data.temperature,
    humidity: data.humidity,
    windSpeed: data.windSpeed,
    rainfall: data.rainfall
  });

  let discomfortScore = 0;

  // Sıcaklık bazlı rahatsızlık (18-28°C ideal)
  if (data.temperature < 18) {
    discomfortScore += (18 - data.temperature) / 30; // Soğuk rahatsızlığı
  } else if (data.temperature > 28) {
    discomfortScore += (data.temperature - 28) / 20; // Sıcak rahatsızlığı
  }

  // Nem bazlı rahatsızlık (30-80% ideal)
  if (data.humidity < 30) {
    discomfortScore += (30 - data.humidity) / 100; // Kuru hava rahatsızlığı
  } else if (data.humidity > 80) {
    discomfortScore += (data.humidity - 80) / 50; // Nemli hava rahatsızlığı
  }

  // Rüzgar bazlı rahatsızlık (3-20 km/h ideal)
  if (data.windSpeed < 3) {
    discomfortScore += (3 - data.windSpeed) / 30; // Durgun hava rahatsızlığı
  } else if (data.windSpeed > 20) {
    discomfortScore += (data.windSpeed - 20) / 40; // Güçlü rüzgar rahatsızlığı
  }

  // Yağış bazlı rahatsızlık
  if (data.rainfall > 0) {
    discomfortScore += Math.min(data.rainfall / 10, 0.5); // Yağış rahatsızlığı
  }

  // Kombinasyon etkisi (birden fazla faktör varsa artır)
  const factorCount = [
    data.temperature < 15 || data.temperature > 25,
    data.humidity < 40 || data.humidity > 70,
    data.windSpeed < 5 || data.windSpeed > 15,
    data.rainfall > 0
  ].filter(Boolean).length;

  if (factorCount > 1) {
    discomfortScore *= (1 + factorCount * 0.2); // Kombinasyon bonusu
  }

  const result = Math.min(discomfortScore, 1);
  console.log('😰 Uncomfortable risk sonucu:', { discomfortScore, factorCount, result });
  return result;
}

function generateExplanation(data: WeatherData, categories: RiskCategory[]): string {
  if (categories.length === 0) {
    return `${data.date} tarihinde ${data.location} için hava koşulları normal sınırlar içinde. Sıcaklık ${data.temperature}°C, rüzgar ${data.windSpeed} km/h, nem %${data.humidity}.`;
  }

  const dominant = categories.reduce((prev, curr) => 
    curr.probability > prev.probability ? curr : prev
  );

  const riskNames: Record<string, string> = {
    veryHot: 'sıcaklık',
    veryCold: 'soğuk',
    veryWindy: 'rüzgarlı',
    veryWet: 'yağış',
    veryUncomfortable: 'konfor'
  };

  return `${data.date} tarihinde ${data.location} — ${riskNames[dominant.name]} (olasılık %${dominant.probability}). Sebep: ${dominant.reason}.`;
}

// NASA verileri ile gelişmiş risk analizi
export function calculateEnhancedRisks(
  weatherData: WeatherData,
  nasaData?: NasaWeatherData,
  trends?: any
): EnhancedRiskAnalysis {
  // Temel risk analizi
  const baseAnalysis = calculateRisks(weatherData);
  
  // NASA verileri ile gelişmiş hesaplamalar
  const enhancedCategories = [...baseAnalysis.categories];
  
  // NASA verileri varsa ek risk kategorileri ekle
  if (nasaData) {
    // Güneş ışınımı riski
    if (nasaData.solarRadiation && nasaData.solarRadiation > 800) {
      enhancedCategories.push({
        name: 'veryHot',
        probability: Math.min(Math.round((nasaData.solarRadiation - 800) / 200 * 100), 100),
        reason: `Yüksek güneş ışınımı: ${Math.round(nasaData.solarRadiation)} W/m²`
      });
    }
    
    // Basınç değişimi riski
    if (nasaData.pressure) {
      const pressureRisk = calculatePressureRisk(nasaData.pressure);
      if (pressureRisk > 0) {
        enhancedCategories.push({
          name: 'veryWet',
          probability: pressureRisk,
          reason: `Atmosferik basınç: ${Math.round(nasaData.pressure)} hPa`
        });
      }
    }
    
    // Çiğ noktası riski
    if (nasaData.dewPoint && nasaData.temperature) {
      const dewPointRisk = calculateDewPointRisk(nasaData.temperature, nasaData.dewPoint);
      if (dewPointRisk > 0) {
        enhancedCategories.push({
          name: 'veryWet',
          probability: dewPointRisk,
          reason: `Çiğ noktası: ${Math.round(nasaData.dewPoint)}°C`
        });
      }
    }
  }
  
  // Trend analizi ile risk artırma
  if (trends) {
    enhancedCategories.forEach(category => {
      let trendMultiplier = 1;
      
      switch (category.name) {
        case 'veryHot':
          if (trends.temperatureTrend === 'increasing') trendMultiplier = 1.2;
          break;
        case 'veryWet':
          if (trends.precipitationTrend === 'increasing') trendMultiplier = 1.3;
          if (trends.humidityTrend === 'increasing') trendMultiplier = 1.1;
          break;
        case 'veryWindy':
          if (trends.windTrend === 'increasing') trendMultiplier = 1.2;
          break;
      }
      
      category.probability = Math.min(Math.round(category.probability * trendMultiplier), 100);
    });
  }
  
  // Uyarılar oluştur
  const alerts = generateAlerts(weatherData, nasaData, trends);
  
  // Güven skoru hesapla
  const confidence = calculateConfidence(weatherData, nasaData);
  
  return {
    ...baseAnalysis,
    categories: enhancedCategories,
    nasaData,
    trends,
    alerts,
    confidence
  };
}

// Basınç riski hesaplama
function calculatePressureRisk(pressure: number): number {
  // Normal basınç: 1013.25 hPa
  const normalPressure = 1013.25;
  const deviation = Math.abs(pressure - normalPressure);
  
  if (deviation > 20) return 80; // Yüksek risk
  if (deviation > 15) return 60; // Orta risk
  if (deviation > 10) return 40; // Düşük risk
  return 0;
}

// Çiğ noktası riski hesaplama
function calculateDewPointRisk(temperature: number, dewPoint: number): number {
  const difference = temperature - dewPoint;
  
  if (difference < 2) return 90; // Çok yüksek nem riski
  if (difference < 4) return 70; // Yüksek nem riski
  if (difference < 6) return 50; // Orta nem riski
  return 0;
}

// Uyarı sistemi
function generateAlerts(weatherData: WeatherData, nasaData?: NasaWeatherData, trends?: any): string[] {
  const alerts: string[] = [];
  
  // Temel uyarılar
  if (weatherData.temperature > 35) {
    alerts.push('🔥 Aşırı sıcaklık uyarısı');
  }
  
  if (weatherData.temperature < -10) {
    alerts.push('❄️ Aşırı soğuk uyarısı');
  }
  
  if (weatherData.windSpeed > 50) {
    alerts.push('💨 Güçlü rüzgar uyarısı');
  }
  
  if (weatherData.rainfall > 20) {
    alerts.push('🌧️ Yoğun yağış uyarısı');
  }
  
  if (weatherData.humidity > 90) {
    alerts.push('💧 Yüksek nem uyarısı');
  }
  
  // NASA verileri uyarıları
  if (nasaData) {
    if (nasaData.solarRadiation && nasaData.solarRadiation > 1000) {
      alerts.push('☀️ Yüksek UV riski');
    }
    
    if (nasaData.pressure && Math.abs(nasaData.pressure - 1013.25) > 25) {
      alerts.push('🌪️ Atmosferik basınç değişimi');
    }
    
    if (nasaData.dewPoint && nasaData.temperature && (nasaData.temperature - nasaData.dewPoint) < 3) {
      alerts.push('🌫️ Sis riski');
    }
  }
  
  // Trend uyarıları
  if (trends) {
    if (trends.temperatureTrend === 'increasing' && weatherData.temperature > 25) {
      alerts.push('📈 Sıcaklık artış trendi');
    }
    
    if (trends.precipitationTrend === 'increasing' && weatherData.rainfall > 5) {
      alerts.push('📈 Yağış artış trendi');
    }
    
    if (trends.windTrend === 'increasing' && weatherData.windSpeed > 20) {
      alerts.push('📈 Rüzgar artış trendi');
    }
  }
  
  return alerts;
}

// Güven skoru hesaplama
function calculateConfidence(weatherData: WeatherData, nasaData?: NasaWeatherData): number {
  let confidence = 0.7; // Temel güven
  
  // NASA verileri varsa güven artır
  if (nasaData) {
    confidence += 0.2;
    
    // Veri kalitesi kontrolü
    const dataQuality = checkDataQuality(nasaData);
    confidence += dataQuality * 0.1;
  }
  
  // Hava durumu verisi kalitesi
  if (weatherData.temperature && weatherData.humidity && weatherData.windSpeed) {
    confidence += 0.1;
  }
  
  return Math.min(confidence, 1.0);
}

// Veri kalitesi kontrolü
function checkDataQuality(nasaData: NasaWeatherData): number {
  let quality = 0;
  let checks = 0;
  
  if (nasaData.temperature !== undefined) {
    quality += nasaData.temperature > -50 && nasaData.temperature < 60 ? 1 : 0;
    checks++;
  }
  
  if (nasaData.humidity !== undefined) {
    quality += nasaData.humidity >= 0 && nasaData.humidity <= 100 ? 1 : 0;
    checks++;
  }
  
  if (nasaData.windSpeed !== undefined) {
    quality += nasaData.windSpeed >= 0 && nasaData.windSpeed < 100 ? 1 : 0;
    checks++;
  }
  
  if (nasaData.pressure !== undefined) {
    quality += nasaData.pressure > 800 && nasaData.pressure < 1200 ? 1 : 0;
    checks++;
  }
  
  return checks > 0 ? quality / checks : 0;
}
