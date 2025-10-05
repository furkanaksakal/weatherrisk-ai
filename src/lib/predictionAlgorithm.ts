import { NasaWeatherData } from './riskCalculator';

// Tahmin veri yapısı
export interface WeatherPrediction {
  timestamp: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  solarRadiation: number;
  precipitation: number;
  confidence: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

// Geçmiş veri analizi
export interface HistoricalAnalysis {
  averageTemperature: number;
  averageHumidity: number;
  averageWindSpeed: number;
  averagePressure: number;
  averageSolarRadiation: number;
  temperatureVariance: number;
  humidityVariance: number;
  windVariance: number;
  pressureVariance: number;
  solarVariance: number;
  trends: {
    temperature: 'increasing' | 'decreasing' | 'stable';
    humidity: 'increasing' | 'decreasing' | 'stable';
    wind: 'increasing' | 'decreasing' | 'stable';
    pressure: 'increasing' | 'decreasing' | 'stable';
    solar: 'increasing' | 'decreasing' | 'stable';
  };
  seasonalFactors: {
    season: 'spring' | 'summer' | 'autumn' | 'winter';
    temperatureMultiplier: number;
    humidityMultiplier: number;
    windMultiplier: number;
  };
}

// Tahmin algoritması sınıfı
export class WeatherPredictionAlgorithm {
  private historicalData: NasaWeatherData[];
  private analysis: HistoricalAnalysis;

  constructor(historicalData: NasaWeatherData[]) {
    this.historicalData = historicalData;
    this.analysis = this.analyzeHistoricalData();
  }

  // Geçmiş verileri analiz et
  private analyzeHistoricalData(): HistoricalAnalysis {
    if (this.historicalData.length === 0) {
      return this.getDefaultAnalysis();
    }

    const temperatures = this.historicalData.map(d => d.temperature || 0).filter(t => t !== 0);
    const humidities = this.historicalData.map(d => d.humidity || 0).filter(h => h !== 0);
    const windSpeeds = this.historicalData.map(d => d.windSpeed || 0).filter(w => w !== 0);
    const pressures = this.historicalData.map(d => d.pressure || 0).filter(p => p !== 0);
    const solarRadiations = this.historicalData.map(d => d.solarRadiation || 0).filter(s => s !== 0);

    // Ortalamaları hesapla
    const averageTemperature = temperatures.length > 0 ? temperatures.reduce((a, b) => a + b, 0) / temperatures.length : 20;
    const averageHumidity = humidities.length > 0 ? humidities.reduce((a, b) => a + b, 0) / humidities.length : 60;
    const averageWindSpeed = windSpeeds.length > 0 ? windSpeeds.reduce((a, b) => a + b, 0) / windSpeeds.length : 5;
    const averagePressure = pressures.length > 0 ? pressures.reduce((a, b) => a + b, 0) / pressures.length : 1013.25;
    const averageSolarRadiation = solarRadiations.length > 0 ? solarRadiations.reduce((a, b) => a + b, 0) / solarRadiations.length : 500;

    // Varyansları hesapla
    const temperatureVariance = this.calculateVariance(temperatures, averageTemperature);
    const humidityVariance = this.calculateVariance(humidities, averageHumidity);
    const windVariance = this.calculateVariance(windSpeeds, averageWindSpeed);
    const pressureVariance = this.calculateVariance(pressures, averagePressure);
    const solarVariance = this.calculateVariance(solarRadiations, averageSolarRadiation);

    // Trend analizi
    const trends = this.analyzeTrends();

    // Mevsimsel faktörler
    const seasonalFactors = this.calculateSeasonalFactors();

    return {
      averageTemperature,
      averageHumidity,
      averageWindSpeed,
      averagePressure,
      averageSolarRadiation,
      temperatureVariance,
      humidityVariance,
      windVariance,
      pressureVariance,
      solarVariance,
      trends,
      seasonalFactors
    };
  }

  // Varyans hesaplama
  private calculateVariance(values: number[], mean: number): number {
    if (values.length === 0) return 0;
    const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
    return squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  }

  // Trend analizi
  private analyzeTrends() {
    if (this.historicalData.length < 2) {
      return {
        temperature: 'stable' as const,
        humidity: 'stable' as const,
        wind: 'stable' as const,
        pressure: 'stable' as const,
        solar: 'stable' as const
      };
    }

    const sortedData = [...this.historicalData].sort((a, b) => 
      new Date(a.timestamp || '').getTime() - new Date(b.timestamp || '').getTime()
    );

    const firstHalf = sortedData.slice(0, Math.floor(sortedData.length / 2));
    const secondHalf = sortedData.slice(Math.floor(sortedData.length / 2));

    const getTrend = (first: number[], second: number[]) => {
      const firstAvg = first.reduce((a, b) => a + b, 0) / first.length;
      const secondAvg = second.reduce((a, b) => a + b, 0) / second.length;
      const diff = secondAvg - firstAvg;
      if (Math.abs(diff) < 0.1) return 'stable';
      return diff > 0 ? 'increasing' : 'decreasing';
    };

    return {
      temperature: getTrend(
        firstHalf.map(d => d.temperature || 0),
        secondHalf.map(d => d.temperature || 0)
      ),
      humidity: getTrend(
        firstHalf.map(d => d.humidity || 0),
        secondHalf.map(d => d.humidity || 0)
      ),
      wind: getTrend(
        firstHalf.map(d => d.windSpeed || 0),
        secondHalf.map(d => d.windSpeed || 0)
      ),
      pressure: getTrend(
        firstHalf.map(d => d.pressure || 0),
        secondHalf.map(d => d.pressure || 0)
      ),
      solar: getTrend(
        firstHalf.map(d => d.solarRadiation || 0),
        secondHalf.map(d => d.solarRadiation || 0)
      )
    };
  }

  // Mevsimsel faktörler
  private calculateSeasonalFactors() {
    const now = new Date();
    const month = now.getMonth() + 1;
    
    let season: 'spring' | 'summer' | 'autumn' | 'winter';
    let temperatureMultiplier: number;
    let humidityMultiplier: number;
    let windMultiplier: number;

    if (month >= 3 && month <= 5) {
      season = 'spring';
      temperatureMultiplier = 1.1;
      humidityMultiplier = 1.2;
      windMultiplier = 1.3;
    } else if (month >= 6 && month <= 8) {
      season = 'summer';
      temperatureMultiplier = 1.3;
      humidityMultiplier = 0.8;
      windMultiplier = 0.9;
    } else if (month >= 9 && month <= 11) {
      season = 'autumn';
      temperatureMultiplier = 0.9;
      humidityMultiplier = 1.1;
      windMultiplier = 1.2;
    } else {
      season = 'winter';
      temperatureMultiplier = 0.7;
      humidityMultiplier = 1.0;
      windMultiplier = 1.4;
    }

    return {
      season,
      temperatureMultiplier,
      humidityMultiplier,
      windMultiplier
    };
  }

  // Varsayılan analiz
  private getDefaultAnalysis(): HistoricalAnalysis {
    return {
      averageTemperature: 20,
      averageHumidity: 60,
      averageWindSpeed: 5,
      averagePressure: 1013.25,
      averageSolarRadiation: 500,
      temperatureVariance: 25,
      humidityVariance: 100,
      windVariance: 4,
      pressureVariance: 100,
      solarVariance: 10000,
      trends: {
        temperature: 'stable',
        humidity: 'stable',
        wind: 'stable',
        pressure: 'stable',
        solar: 'stable'
      },
      seasonalFactors: {
        season: 'spring',
        temperatureMultiplier: 1.0,
        humidityMultiplier: 1.0,
        windMultiplier: 1.0
      }
    };
  }

  // 24 saatlik tahmin oluştur
  public generate24HourPrediction(): WeatherPrediction[] {
    const predictions: WeatherPrediction[] = [];
    const now = new Date();

    for (let hour = 0; hour < 24; hour++) {
      const futureTime = new Date(now.getTime() + hour * 60 * 60 * 1000);
      
      // Mevcut verilerden başlangıç değerleri
      const currentData = this.historicalData[this.historicalData.length - 1] || {};
      
      // Tahmin hesaplamaları
      const temperature = this.predictTemperature(hour, currentData);
      const humidity = this.predictHumidity(hour, currentData);
      const windSpeed = this.predictWindSpeed(hour, currentData);
      const pressure = this.predictPressure(hour, currentData);
      const solarRadiation = this.predictSolarRadiation(hour, currentData);
      const precipitation = this.predictPrecipitation(hour, currentData);
      
      // Güven skoru hesapla
      const confidence = this.calculateConfidence(hour);
      
      // Trend belirle
      const trend = this.determineTrend(hour);

      predictions.push({
        timestamp: futureTime.toISOString(),
        temperature: Math.round(temperature * 10) / 10,
        humidity: Math.round(humidity * 10) / 10,
        windSpeed: Math.round(windSpeed * 10) / 10,
        pressure: Math.round(pressure * 10) / 10,
        solarRadiation: Math.round(solarRadiation),
        precipitation: Math.round(precipitation * 10) / 10,
        confidence: Math.round(confidence * 100) / 100,
        trend
      });
    }

    return predictions;
  }

  // Sıcaklık tahmini
  private predictTemperature(hour: number, currentData: NasaWeatherData): number {
    const baseTemp = currentData.temperature || this.analysis.averageTemperature;
    const seasonalFactor = this.analysis.seasonalFactors.temperatureMultiplier;
    
    // Günlük sıcaklık döngüsü (gündüz/night)
    const dailyCycle = Math.sin((hour - 6) * Math.PI / 12) * 8; // 6'da en düşük, 18'de en yüksek
    
    // Trend faktörü
    const trendFactor = this.analysis.trends.temperature === 'increasing' ? 0.5 : 
                       this.analysis.trends.temperature === 'decreasing' ? -0.5 : 0;
    
    // Rastgele varyasyon
    const randomVariation = (Math.random() - 0.5) * Math.sqrt(this.analysis.temperatureVariance) * 0.3;
    
    return (baseTemp + dailyCycle + trendFactor + randomVariation) * seasonalFactor;
  }

  // Nem tahmini
  private predictHumidity(hour: number, currentData: NasaWeatherData): number {
    const baseHumidity = currentData.humidity || this.analysis.averageHumidity;
    const seasonalFactor = this.analysis.seasonalFactors.humidityMultiplier;
    
    // Nem döngüsü (gece daha yüksek)
    const humidityCycle = Math.sin((hour - 2) * Math.PI / 12) * 15;
    
    // Trend faktörü
    const trendFactor = this.analysis.trends.humidity === 'increasing' ? 5 : 
                       this.analysis.trends.humidity === 'decreasing' ? -5 : 0;
    
    // Rastgele varyasyon
    const randomVariation = (Math.random() - 0.5) * Math.sqrt(this.analysis.humidityVariance) * 0.2;
    
    const result = (baseHumidity + humidityCycle + trendFactor + randomVariation) * seasonalFactor;
    return Math.max(0, Math.min(100, result));
  }

  // Rüzgar hızı tahmini
  private predictWindSpeed(hour: number, currentData: NasaWeatherData): number {
    const baseWind = currentData.windSpeed || this.analysis.averageWindSpeed;
    const seasonalFactor = this.analysis.seasonalFactors.windMultiplier;
    
    // Rüzgar döngüsü (öğleden sonra daha güçlü)
    const windCycle = Math.sin((hour - 14) * Math.PI / 12) * 2;
    
    // Trend faktörü
    const trendFactor = this.analysis.trends.wind === 'increasing' ? 1 : 
                       this.analysis.trends.wind === 'decreasing' ? -1 : 0;
    
    // Rastgele varyasyon
    const randomVariation = (Math.random() - 0.5) * Math.sqrt(this.analysis.windVariance) * 0.4;
    
    const result = (baseWind + windCycle + trendFactor + randomVariation) * seasonalFactor;
    return Math.max(0, result);
  }

  // Basınç tahmini
  private predictPressure(hour: number, currentData: NasaWeatherData): number {
    const basePressure = currentData.pressure || this.analysis.averagePressure;
    
    // Basınç döngüsü (çok küçük değişimler)
    const pressureCycle = Math.sin((hour - 10) * Math.PI / 12) * 0.5;
    
    // Trend faktörü
    const trendFactor = this.analysis.trends.pressure === 'increasing' ? 0.5 : 
                       this.analysis.trends.pressure === 'decreasing' ? -0.5 : 0;
    
    // Rastgele varyasyon
    const randomVariation = (Math.random() - 0.5) * Math.sqrt(this.analysis.pressureVariance) * 0.1;
    
    return basePressure + pressureCycle + trendFactor + randomVariation;
  }

  // Güneş ışınımı tahmini
  private predictSolarRadiation(hour: number, currentData: NasaWeatherData): number {
    const baseSolar = currentData.solarRadiation || this.analysis.averageSolarRadiation;
    
    // Güneş ışınımı döngüsü (gündüz saatlerinde)
    let solarCycle = 0;
    if (hour >= 6 && hour <= 18) {
      solarCycle = Math.sin((hour - 6) * Math.PI / 12) * 600;
    }
    
    // Trend faktörü
    const trendFactor = this.analysis.trends.solar === 'increasing' ? 50 : 
                       this.analysis.trends.solar === 'decreasing' ? -50 : 0;
    
    // Rastgele varyasyon
    const randomVariation = (Math.random() - 0.5) * Math.sqrt(this.analysis.solarVariance) * 0.3;
    
    const result = baseSolar + solarCycle + trendFactor + randomVariation;
    return Math.max(0, result);
  }

  // Yağış tahmini
  private predictPrecipitation(hour: number, currentData: NasaWeatherData): number {
    // Yağış olasılığı (nem ve basınca bağlı)
    const humidity = this.predictHumidity(hour, currentData);
    const pressure = this.predictPressure(hour, currentData);
    
    // Yağış olasılığı hesapla
    const humidityFactor = Math.max(0, (humidity - 70) / 30);
    const pressureFactor = Math.max(0, (1013.25 - pressure) / 20);
    const precipitationProbability = (humidityFactor + pressureFactor) / 2;
    
    // Rastgele yağış
    if (Math.random() < precipitationProbability * 0.3) {
      return Math.random() * 5; // 0-5 mm arası
    }
    
    return 0;
  }

  // Güven skoru hesapla
  private calculateConfidence(hour: number): number {
    // İlk 6 saat daha güvenilir
    if (hour <= 6) return 0.9;
    if (hour <= 12) return 0.8;
    if (hour <= 18) return 0.7;
    return 0.6;
  }

  // Trend belirle
  private determineTrend(hour: number): 'increasing' | 'decreasing' | 'stable' {
    // Saatlik trend (basit)
    if (hour < 6) return 'stable';
    if (hour < 12) return 'increasing';
    if (hour < 18) return 'stable';
    return 'decreasing';
  }

  // 7 günlük tahmin oluştur
  public generate7DayPrediction(): WeatherPrediction[] {
    const predictions: WeatherPrediction[] = [];
    const now = new Date();

    for (let day = 0; day < 7; day++) {
      const futureDate = new Date(now.getTime() + day * 24 * 60 * 60 * 1000);
      
      // Günlük ortalama değerler
      const dailyTemp = this.predictTemperature(12, {}); // Öğlen sıcaklığı
      const dailyHumidity = this.predictHumidity(6, {}); // Sabah nemi
      const dailyWind = this.predictWindSpeed(14, {}); // Öğleden sonra rüzgar
      const dailyPressure = this.predictPressure(12, {});
      const dailySolar = this.predictSolarRadiation(12, {});
      const dailyPrecipitation = this.predictPrecipitation(12, {});
      
      predictions.push({
        timestamp: futureDate.toISOString(),
        temperature: Math.round(dailyTemp * 10) / 10,
        humidity: Math.round(dailyHumidity * 10) / 10,
        windSpeed: Math.round(dailyWind * 10) / 10,
        pressure: Math.round(dailyPressure * 10) / 10,
        solarRadiation: Math.round(dailySolar),
        precipitation: Math.round(dailyPrecipitation * 10) / 10,
        confidence: Math.max(0.5, 0.9 - day * 0.1), // Gün geçtikçe güven azalır
        trend: day < 3 ? 'stable' : 'increasing'
      });
    }

    return predictions;
  }

  // Analiz verilerini al
  public getAnalysis(): HistoricalAnalysis {
    return this.analysis;
  }
}

// Yardımcı fonksiyonlar
export function createPredictionFromNasaData(nasaData: NasaWeatherData[]): WeatherPredictionAlgorithm {
  return new WeatherPredictionAlgorithm(nasaData);
}

export function formatPredictionForDisplay(prediction: WeatherPrediction) {
  return {
    ...prediction,
    formattedTime: new Date(prediction.timestamp).toLocaleString('tr-TR'),
    temperatureDisplay: `${prediction.temperature}°C`,
    humidityDisplay: `%${prediction.humidity}`,
    windDisplay: `${prediction.windSpeed} m/s`,
    pressureDisplay: `${prediction.pressure} hPa`,
    solarDisplay: `${prediction.solarRadiation} W/m²`,
    precipitationDisplay: `${prediction.precipitation} mm`,
    confidenceDisplay: `%${Math.round(prediction.confidence * 100)}`
  };
}
