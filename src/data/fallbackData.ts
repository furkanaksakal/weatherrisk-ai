// Fallback weather data for offline/error scenarios
// Pre-validated sample data for Kayseri and global cities

export interface WeatherData {
  location: string;
  lat: number;
  lon: number;
  date: string;
  time?: string;
  temperature: number;
  feelsLike: number;
  windSpeed: number;
  rainfall: number;
  humidity: number;
  description: string;
}

export const fallbackData: Record<string, WeatherData[]> = {
  // Kayseri, Turkey samples
  kayseri: [
    {
      location: "Kayseri, Turkey",
      lat: 38.7312,
      lon: 35.4787,
      date: "2025-10-15",
      time: "14:00",
      temperature: 18,
      feelsLike: 16,
      windSpeed: 12,
      rainfall: 0,
      humidity: 45,
      description: "Pleasant autumn day with light winds"
    },
    {
      location: "Kayseri, Turkey",
      lat: 38.7312,
      lon: 35.4787,
      date: "2025-07-20",
      time: "15:00",
      temperature: 32,
      feelsLike: 35,
      windSpeed: 8,
      rainfall: 0,
      humidity: 25,
      description: "Hot summer day with low humidity"
    },
    {
      location: "Kayseri, Turkey",
      lat: 38.7312,
      lon: 35.4787,
      date: "2025-04-10",
      time: "12:00",
      temperature: 15,
      feelsLike: 13,
      windSpeed: 18,
      rainfall: 2,
      humidity: 65,
      description: "Cool spring day with occasional rain"
    },
    {
      location: "Kayseri, Turkey",
      lat: 38.7312,
      lon: 35.4787,
      date: "2025-01-15",
      time: "10:00",
      temperature: -2,
      feelsLike: -8,
      windSpeed: 22,
      rainfall: 0,
      humidity: 80,
      description: "Very cold winter morning with strong winds"
    }
  ],
  
  // Global samples
  newyork: [
    {
      location: "New York, USA",
      lat: 40.7128,
      lon: -74.0060,
      date: "2025-10-15",
      time: "14:00",
      temperature: 16,
      feelsLike: 14,
      windSpeed: 15,
      rainfall: 0,
      humidity: 55,
      description: "Typical autumn weather in NYC"
    }
  ],
  
  london: [
    {
      location: "London, UK",
      lat: 51.5074,
      lon: -0.1278,
      date: "2025-10-15",
      time: "14:00",
      temperature: 12,
      feelsLike: 10,
      windSpeed: 20,
      rainfall: 3,
      humidity: 75,
      description: "Rainy and windy London afternoon"
    }
  ],
  
  tokyo: [
    {
      location: "Tokyo, Japan",
      lat: 35.6762,
      lon: 139.6503,
      date: "2025-10-15",
      time: "14:00",
      temperature: 20,
      feelsLike: 19,
      windSpeed: 10,
      rainfall: 0,
      humidity: 60,
      description: "Comfortable autumn day in Tokyo"
    }
  ],
  
  sydney: [
    {
      location: "Sydney, Australia",
      lat: -33.8688,
      lon: 151.2093,
      date: "2025-10-15",
      time: "14:00",
      temperature: 22,
      feelsLike: 21,
      windSpeed: 18,
      rainfall: 0,
      humidity: 65,
      description: "Spring weather with moderate winds"
    }
  ],
  
  dubai: [
    {
      location: "Dubai, UAE",
      lat: 25.2048,
      lon: 55.2708,
      date: "2025-10-15",
      time: "14:00",
      temperature: 35,
      feelsLike: 40,
      windSpeed: 12,
      rainfall: 0,
      humidity: 50,
      description: "Very hot with high humidity"
    }
  ]
};

// Helper function to get fallback data for a location
export function getFallbackData(location: string, date?: string): WeatherData | null {
  const locationKey = location.toLowerCase().replace(/[^a-z]/g, '');
  const dataArray = fallbackData[locationKey];
  
  if (!dataArray || dataArray.length === 0) {
    // Return first available data from any location
    const firstKey = Object.keys(fallbackData)[0];
    return fallbackData[firstKey]?.[0] || null;
  }
  
  if (date) {
    // Try to find closest date match
    const targetDate = new Date(date);
    const closest = dataArray.reduce((prev, curr) => {
      const prevDiff = Math.abs(new Date(prev.date).getTime() - targetDate.getTime());
      const currDiff = Math.abs(new Date(curr.date).getTime() - targetDate.getTime());
      return currDiff < prevDiff ? curr : prev;
    });
    return closest;
  }
  
  // Return most recent data
  return dataArray[0];
}
