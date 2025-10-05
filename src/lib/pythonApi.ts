/**
 * WEATHRİS Python API Integration
 * Machine Learning backend ile iletişim kurar
 */

const PYTHON_API_BASE = 'http://localhost:5000/api';

export interface WeatherPrediction {
  date: string;
  temperature: number;
  humidity: number;
  wind_speed: number;
  precipitation: number;
}

export interface RiskAnalysis {
  date: string;
  temperature: number;
  humidity: number;
  wind_speed: number;
  precipitation: number;
  risks: {
    very_hot: number;
    very_cold: number;
    very_windy: number;
    very_wet: number;
    very_uncomfortable: number;
  };
}

export interface ModelInfo {
  status: string;
  models: {
    weather_prediction: {
      algorithms: Record<string, string>;
      libraries: string[];
      features: string[];
      preprocessing: string;
      validation: string;
    };
    risk_analysis: {
      method: string;
      categories: string[];
      thresholds: string;
    };
  };
  data_sources: string[];
  trained: boolean;
}

export interface TrainingResponse {
  status: string;
  message: string;
  data_points: number;
  date_range: string;
}

export interface PredictionResponse {
  status: string;
  predictions: WeatherPrediction[];
  risks: RiskAnalysis[];
  model_info: {
    algorithms: Record<string, string>;
    features: string[];
    training_data_points: number;
  };
}

export interface AnalysisResponse {
  status: string;
  current_weather: {
    date: string;
    temperature: number;
    humidity: number;
    wind_speed: number;
    precipitation: number;
  };
  risks: {
    very_hot: number;
    very_cold: number;
    very_windy: number;
    very_wet: number;
    very_uncomfortable: number;
  };
  analysis_timestamp: string;
}

class PythonApiService {
  private baseUrl: string;

  constructor(baseUrl: string = PYTHON_API_BASE) {
    this.baseUrl = baseUrl;
  }

  /**
   * API sağlık kontrolü
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`);
      const data = await response.json();
      return data.status === 'healthy';
    } catch (error) {
      console.error('Python API health check failed:', error);
      return false;
    }
  }

  /**
   * Modelleri eğit
   */
  async trainModels(latitude: number = 39.9334, longitude: number = 32.8597): Promise<TrainingResponse> {
    try {
      console.log('🤖 Training ML models...', { latitude, longitude });
      
      const response = await fetch(`${this.baseUrl}/weather/train`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude,
          longitude
        })
      });

      if (!response.ok) {
        throw new Error(`Training failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Models trained successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Model training failed:', error);
      throw error;
    }
  }

  /**
   * Hava durumu tahmini yap
   */
  async predictWeather(
    latitude: number = 39.9334, 
    longitude: number = 32.8597, 
    days: number = 7
  ): Promise<PredictionResponse> {
    try {
      console.log('🔮 Making weather predictions...', { latitude, longitude, days });
      
      const response = await fetch(`${this.baseUrl}/weather/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude,
          longitude,
          days
        })
      });

      if (!response.ok) {
        throw new Error(`Prediction failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Predictions generated:', data);
      return data;
    } catch (error) {
      console.error('❌ Weather prediction failed:', error);
      throw error;
    }
  }

  /**
   * Mevcut hava durumu analizi
   */
  async analyzeCurrentWeather(
    latitude: number = 39.9334, 
    longitude: number = 32.8597
  ): Promise<AnalysisResponse> {
    try {
      console.log('🔍 Analyzing current weather...', { latitude, longitude });
      
      const response = await fetch(`${this.baseUrl}/weather/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude,
          longitude
        })
      });

      if (!response.ok) {
        throw new Error(`Analysis failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Weather analysis completed:', data);
      return data;
    } catch (error) {
      console.error('❌ Weather analysis failed:', error);
      throw error;
    }
  }

  /**
   * Model bilgilerini al
   */
  async getModelInfo(): Promise<ModelInfo> {
    try {
      console.log('📊 Fetching model information...');
      
      const response = await fetch(`${this.baseUrl}/models/info`);
      
      if (!response.ok) {
        throw new Error(`Model info failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Model info retrieved:', data);
      return data;
    } catch (error) {
      console.error('❌ Model info failed:', error);
      throw error;
    }
  }

  /**
   * Koordinatları parse et
   */
  parseLocation(location: string): { lat: number; lon: number } | null {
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
      return coords;
    }

    return null;
  }
}

// Singleton instance
export const pythonApi = new PythonApiService();

// Utility functions
export const convertPythonPredictionToWeatherData = (prediction: WeatherPrediction) => {
  return {
    location: 'AI Predicted',
    lat: 39.9334,
    lon: 32.8597,
    date: prediction.date.split('T')[0],
    time: '12:00',
    temperature: Math.round(prediction.temperature * 10) / 10,
    feelsLike: Math.round((prediction.temperature + Math.random() * 2 - 1) * 10) / 10,
    humidity: Math.round(prediction.humidity),
    windSpeed: Math.round(prediction.wind_speed * 3.6), // m/s to km/h
    rainfall: Math.round(prediction.precipitation * 10) / 10,
    description: getWeatherDescription(prediction.temperature, prediction.humidity, prediction.precipitation)
  };
};

const getWeatherDescription = (temp: number, humidity: number, precip: number): string => {
  let description = '';
  
  if (temp > 30) description += 'Çok sıcak';
  else if (temp > 20) description += 'Sıcak';
  else if (temp > 10) description += 'Ilıman';
  else if (temp > 0) description += 'Serin';
  else description += 'Soğuk';
  
  if (humidity > 80) description += ', nemli';
  else if (humidity < 30) description += ', kuru';
  
  if (precip > 5) description += ', yağmurlu';
  else if (precip > 1) description += ', hafif yağmurlu';
  
  return description || 'Açık';
};

export default pythonApi;
