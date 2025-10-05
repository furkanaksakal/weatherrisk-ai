import { WeatherData } from '@/data/fallbackData';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';
export type SeriesGranularity = 'hourly' | 'daily' | 'monthly';

export function inferSeason(date: Date): Season {
  const month = date.getMonth() + 1;
  if (month === 12 || month <= 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'autumn';
}

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

// Mevsime uygun tipik aralıklar
const seasonRanges = {
  winter: { temp: [-5, 10], wind: [5, 45], humidity: [50, 90], rain: [0, 6] },
  spring: { temp: [8, 22], wind: [5, 35], humidity: [40, 80], rain: [0, 8] },
  summer: { temp: [22, 38], wind: [2, 25], humidity: [25, 70], rain: [0, 4] },
  autumn: { temp: [10, 20], wind: [5, 35], humidity: [45, 85], rain: [0, 7] },
} as const;

function generateOne(season: Season, base: Partial<WeatherData> & { location: string; date: string; time?: string }, baseWeather?: WeatherData): WeatherData {
  const ranges = seasonRanges[season];
  
  // Base weather varsa onu kullan, yoksa mevsimsel aralıkları kullan
  let temperature, windSpeed, humidity, rainfall, feelsLike;
  
  if (baseWeather) {
    // Gerçek veriyi base alarak varyasyon ekle
    const tempVariation = rand(-3, 3);
    const windVariation = rand(-5, 5);
    const humidityVariation = rand(-10, 10);
    const rainVariation = rand(-1, 1);
    
    temperature = Math.round(clamp(baseWeather.temperature + tempVariation, ranges.temp[0], ranges.temp[1]));
    windSpeed = Math.round(clamp(baseWeather.windSpeed + windVariation, ranges.wind[0], ranges.wind[1]));
    humidity = Math.round(clamp(baseWeather.humidity + humidityVariation, ranges.humidity[0], ranges.humidity[1]));
    rainfall = Math.max(0, Math.round(baseWeather.rainfall + rainVariation));
    feelsLike = Math.round(temperature + rand(-2, 3));
  } else {
    // Normal sentetik veri üretimi
    temperature = Math.round(rand(ranges.temp[0], ranges.temp[1]));
    windSpeed = Math.round(rand(ranges.wind[0], ranges.wind[1]));
    humidity = Math.round(rand(ranges.humidity[0], ranges.humidity[1]));
    rainfall = Math.random() < 0.35 ? Math.round(rand(ranges.rain[0], ranges.rain[1])) : 0;
    feelsLike = Math.round(temperature + rand(-2, 3));
  }

  return {
    location: base.location,
    lat: base.lat ?? 0,
    lon: base.lon ?? 0,
    date: base.date,
    time: base.time,
    temperature,
    feelsLike,
    windSpeed,
    rainfall,
    humidity,
    description: baseWeather ? 'Real-based synthetic' : 'Synthetic seasonal sample'
  };
}

function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function generateSyntheticSeries(params: {
  location: string;
  start: Date;
  granularity: SeriesGranularity;
  points?: number;
  baseWeather?: WeatherData;
}): WeatherData[] {
  const { location, start, granularity, baseWeather } = params;
  const season = inferSeason(start);

  // Başlangıç tarihlerini normalize et
  let normalizedStart = new Date(start);
  let totalPoints = params.points ?? (granularity === 'hourly' ? 24 : granularity === 'daily' ? daysInMonth(start) : 12);
  if (granularity === 'daily') {
    normalizedStart = new Date(start.getFullYear(), start.getMonth(), 1);
  } else if (granularity === 'monthly') {
    normalizedStart = new Date(start.getFullYear(), 0, 1);
  }

  const data: WeatherData[] = [];
  let prev: WeatherData | null = null;
  for (let i = 0; i < totalPoints; i++) {
    const d = new Date(normalizedStart);
    if (granularity === 'hourly') d.setHours(normalizedStart.getHours() + i);
    if (granularity === 'daily') d.setDate(normalizedStart.getDate() + i);
    if (granularity === 'monthly') d.setMonth(normalizedStart.getMonth() + i);

    const dateStr = d.toISOString().slice(0, 10);
    const timeStr = granularity === 'hourly' ? `${String(d.getHours()).padStart(2, '0')}:00` : undefined;

    // İlk nokta mevsime uygun rasgele, sonrakiler önceki güne/saya göre yumuşak geçiş (AR(1))
    let base = prev ?? generateOne(season, { location, date: dateStr, time: timeStr }, baseWeather);
    if (prev) {
      const ranges = seasonRanges[season];
      const approach = (val: number, targetMin: number, targetMax: number, drift: number) => {
        const target = clamp(val, targetMin, targetMax);
        const next = target + rand(-drift, drift);
        return clamp(Math.round(next), targetMin - 5, targetMax + 5);
      };
      base = {
        ...base,
        location,
        date: dateStr,
        time: timeStr,
        temperature: approach(prev.temperature, ranges.temp[0], ranges.temp[1], granularity === 'monthly' ? 2.5 : 1.5),
        feelsLike: approach(prev.feelsLike, ranges.temp[0]-2, ranges.temp[1]+2, granularity === 'monthly' ? 2.5 : 1.5),
        windSpeed: approach(prev.windSpeed, ranges.wind[0], ranges.wind[1], granularity === 'monthly' ? 4 : 2.5),
        humidity: clamp(approach(prev.humidity, ranges.humidity[0], ranges.humidity[1], granularity === 'monthly' ? 4 : 3), 10, 100),
        rainfall: Math.random() < 0.3 ? clamp(prev.rainfall + Math.round(rand(-2, 3)), 0, 20) : 0,
        description: 'Synthetic seasonal sample'
      };
    }

    // Saatlikte “aynı gün içinde sabit” isteği: ayarlamayı minimum dalgalanma ile yap
    if (granularity === 'hourly' && prev && prev.date === dateStr) {
      base.temperature = prev.temperature;
      base.feelsLike = prev.feelsLike;
      base.windSpeed = prev.windSpeed;
      base.humidity = prev.humidity;
      base.rainfall = prev.rainfall;
    }

    data.push(base);
    prev = base;
  }

  return data;
}

// UltraIndex için basit synthetic data generator
export function generateSyntheticWeatherData(location: string, date: Date): WeatherData {
  const season = inferSeason(date);
  const ranges = seasonRanges[season];
  
  const temperature = rand(ranges.temp[0], ranges.temp[1]);
  const feelsLike = temperature + rand(-3, 3);
  const humidity = rand(ranges.humidity[0], ranges.humidity[1]);
  const windSpeed = rand(ranges.wind[0], ranges.wind[1]);
  const rainfall = rand(ranges.rain[0], ranges.rain[1]);
  
  // Türkiye koordinatları (basit)
  const lat = rand(36, 42);
  const lon = rand(26, 45);
  
  return {
    location,
    lat,
    lon,
    date: date.toISOString().split('T')[0],
    time: '12:00',
    temperature: Math.round(temperature * 10) / 10,
    feelsLike: Math.round(feelsLike * 10) / 10,
    humidity: Math.round(humidity),
    windSpeed: Math.round(windSpeed),
    rainfall: Math.round(rainfall * 10) / 10,
    description: season === 'winter' ? 'Karlı' : season === 'summer' ? 'Güneşli' : 'Parçalı Bulutlu'
  };
}


