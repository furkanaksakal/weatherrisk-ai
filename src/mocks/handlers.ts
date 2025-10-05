import { http, HttpResponse } from 'msw';

// Mock weather data
const mockWeatherData = {
  location: 'Istanbul',
  temperature: 22,
  humidity: 65,
  windSpeed: 12,
  pressure: 1013,
  description: 'Partly Cloudy',
  timestamp: new Date().toISOString(),
};

const mockWeatherForecast = [
  {
    date: '2024-01-01',
    temperature: { min: 15, max: 25 },
    humidity: 60,
    windSpeed: 10,
    description: 'Sunny',
  },
  {
    date: '2024-01-02',
    temperature: { min: 12, max: 20 },
    humidity: 70,
    windSpeed: 15,
    description: 'Cloudy',
  },
  {
    date: '2024-01-03',
    temperature: { min: 8, max: 18 },
    humidity: 80,
    windSpeed: 20,
    description: 'Rainy',
  },
];

const mockNasaPowerData = {
  location: 'Istanbul',
  coordinates: { lat: 41.0082, lon: 28.9784 },
  data: {
    temperature: 22.5,
    humidity: 65,
    windSpeed: 12.3,
    pressure: 1013.2,
    solarRadiation: 850,
    precipitation: 0,
  },
  timestamp: new Date().toISOString(),
};

export const handlers = [
  // Weather API endpoints
  http.get('/api/weather/current', () => {
    return HttpResponse.json(mockWeatherData);
  }),

  http.get('/api/weather/forecast', () => {
    return HttpResponse.json(mockWeatherForecast);
  }),

  http.get('/api/weather/location/:location', ({ params }) => {
    const { location } = params;
    return HttpResponse.json({
      ...mockWeatherData,
      location: location as string,
    });
  }),

  // NASA POWER API endpoints
  http.get('/api/nasa-power/weather', () => {
    return HttpResponse.json(mockNasaPowerData);
  }),

  http.get('/api/nasa-power/weather/:lat/:lon', ({ params }) => {
    const { lat, lon } = params;
    return HttpResponse.json({
      ...mockNasaPowerData,
      coordinates: { lat: Number(lat), lon: Number(lon) },
    });
  }),

  // Risk analysis endpoints
  http.post('/api/risk-analysis', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      location: body.location || 'Istanbul',
      riskLevel: 'medium',
      riskScore: 0.6,
      factors: [
        { name: 'Temperature', score: 0.3, weight: 0.3 },
        { name: 'Humidity', score: 0.4, weight: 0.2 },
        { name: 'Wind Speed', score: 0.5, weight: 0.3 },
        { name: 'Pressure', score: 0.2, weight: 0.2 },
      ],
      recommendations: [
        'Monitor temperature changes',
        'Check humidity levels regularly',
        'Be aware of wind conditions',
      ],
      timestamp: new Date().toISOString(),
    });
  }),

  // Analytics endpoints
  http.post('/api/analytics/track', async ({ request }) => {
    const body = await request.json();
    console.log('Analytics event:', body);
    return HttpResponse.json({ success: true });
  }),

  // Error simulation endpoints
  http.get('/api/weather/error', () => {
    return HttpResponse.json(
      { error: 'Weather service temporarily unavailable' },
      { status: 503 }
    );
  }),

  // Slow response simulation
  http.get('/api/weather/slow', async () => {
    await new Promise(resolve => setTimeout(resolve, 3000));
    return HttpResponse.json(mockWeatherData);
  }),
];
