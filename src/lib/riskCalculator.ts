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
  if (hotScore > 0) {
    categories.push({
      name: 'veryHot',
      probability: Math.round(hotScore * 100),
      reason: `Hissedilen sıcaklık ${weatherData.feelsLike}°C, gerçek sıcaklık ${weatherData.temperature}°C`
    });
  }

  // VERY COLD calculation
  const coldScore = calculateColdRisk(weatherData);
  console.log('❄️ Cold risk skoru:', coldScore);
  if (coldScore > 0) {
    categories.push({
      name: 'veryCold',
      probability: Math.round(coldScore * 100),
      reason: `Hissedilen sıcaklık ${weatherData.feelsLike}°C, rüzgar ${weatherData.windSpeed} km/h`
    });
  }

  // VERY WINDY calculation
  const windyScore = calculateWindyRisk(weatherData);
  console.log('💨 Windy risk skoru:', windyScore);
  if (windyScore > 0) {
    categories.push({
      name: 'veryWindy',
      probability: Math.round(windyScore * 100),
      reason: `Rüzgar hızı ${weatherData.windSpeed} km/h`
    });
  }

  // VERY WET calculation
  const wetScore = calculateWetRisk(weatherData);
  console.log('💧 Wet risk skoru:', wetScore);
  if (wetScore > 0) {
    categories.push({
      name: 'veryWet',
      probability: Math.round(wetScore * 100),
      reason: `Yağış miktarı ${weatherData.rainfall} mm, nem %${weatherData.humidity}`
    });
  }

  // VERY UNCOMFORTABLE calculation
  const uncomfortableScore = calculateUncomfortableRisk(weatherData);
  console.log('😰 Uncomfortable risk skoru:', uncomfortableScore);
  if (uncomfortableScore > 0) {
    categories.push({
      name: 'veryUncomfortable',
      probability: Math.round(uncomfortableScore * 100),
      reason: `Nem %${weatherData.humidity}, sıcaklık ${weatherData.temperature}°C, rüzgar ${weatherData.windSpeed} km/h`
    });
  }

  // If no specific risks, add a general comfort level based on actual data
  if (categories.length === 0) {
    console.log('⚠️ Hiçbir risk kategorisi bulunamadı, veri analizi yapılıyor...');
    
    // Gerçek verilere dayalı genel konfor değerlendirmesi
    let comfortScore = 0;
    
    // Sıcaklık bazlı konfor (15-25°C ideal)
    if (weatherData.temperature >= 15 && weatherData.temperature <= 25) {
      comfortScore += 20;
    } else if (weatherData.temperature >= 10 && weatherData.temperature <= 30) {
      comfortScore += 10;
    }
    
    // Nem bazlı konfor (40-70% ideal)
    if (weatherData.humidity >= 40 && weatherData.humidity <= 70) {
      comfortScore += 15;
    } else if (weatherData.humidity >= 30 && weatherData.humidity <= 80) {
      comfortScore += 8;
    }
    
    // Rüzgar bazlı konfor (5-15 km/h ideal)
    if (weatherData.windSpeed >= 5 && weatherData.windSpeed <= 15) {
      comfortScore += 10;
    } else if (weatherData.windSpeed >= 0 && weatherData.windSpeed <= 25) {
      comfortScore += 5;
    }
    
    // Yağış bazlı konfor (0-2 mm ideal)
    if (weatherData.rainfall >= 0 && weatherData.rainfall <= 2) {
      comfortScore += 15;
    } else if (weatherData.rainfall >= 0 && weatherData.rainfall <= 5) {
      comfortScore += 8;
    }
    
    // Konfor skorunu risk yüzdesine çevir (yüksek skor = düşük risk)
    const riskPercentage = Math.max(0, Math.min(100, 100 - comfortScore));
    
    if (riskPercentage > 0) {
      categories.push({
        name: 'veryUncomfortable',
        probability: Math.round(riskPercentage),
        reason: `Genel konfor değerlendirmesi (sıcaklık: ${weatherData.temperature}°C, nem: ${weatherData.humidity}%, rüzgar: ${weatherData.windSpeed} km/h)`
      });
    }
  }

  console.log('📊 Risk kategorileri:', categories);

  // Generate explanation
  const explanation = generateExplanation(weatherData, categories);

  return {
    categories,
    weatherData,
    explanation
  };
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
  
  // Sıcaklık bazlı risk (25°C üzeri - daha düşük eşik)
  if (data.temperature >= 25) {
    hotScore = Math.min((data.temperature - 25) / 15, 1);
  }
  
  // Hissedilen sıcaklık bazlı risk (30°C üzeri - daha düşük eşik)
  if (data.feelsLike >= 30) {
    hotScore = Math.max(hotScore, Math.min((data.feelsLike - 30) / 20, 1));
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
  
  // Rüzgar hızı bazlı risk (15 km/h üzeri - daha düşük eşik)
  if (data.windSpeed >= 15) {
    windyScore = Math.min((data.windSpeed - 15) / 30, 1);
  }
  
  // Güçlü rüzgar (30 km/h üzeri - daha düşük eşik)
  if (data.windSpeed >= 30) {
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
  
  // Yağış bazlı risk (2 mm üzeri - daha düşük eşik)
  if (data.rainfall >= 2) {
    wetScore = Math.min(data.rainfall / 20, 1);
  }
  
  // Nem bazlı risk (80% üzeri - daha düşük eşik)
  if (data.humidity >= 80) {
    wetScore = Math.max(wetScore, (data.humidity - 80) / 20);
  }
  
  // Yoğun yağış (15 mm üzeri - daha düşük eşik)
  if (data.rainfall >= 15) {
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

  // Sıcaklık bazlı rahatsızlık (15-25°C ideal)
  if (data.temperature < 15) {
    discomfortScore += (15 - data.temperature) / 20; // Soğuk rahatsızlığı
  } else if (data.temperature > 25) {
    discomfortScore += (data.temperature - 25) / 15; // Sıcak rahatsızlığı
  }

  // Nem bazlı rahatsızlık (40-70% ideal)
  if (data.humidity < 40) {
    discomfortScore += (40 - data.humidity) / 100; // Kuru hava rahatsızlığı
  } else if (data.humidity > 70) {
    discomfortScore += (data.humidity - 70) / 50; // Nemli hava rahatsızlığı
  }

  // Rüzgar bazlı rahatsızlık (5-15 km/h ideal)
  if (data.windSpeed < 5) {
    discomfortScore += (5 - data.windSpeed) / 20; // Durgun hava rahatsızlığı
  } else if (data.windSpeed > 15) {
    discomfortScore += (data.windSpeed - 15) / 30; // Güçlü rüzgar rahatsızlığı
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
