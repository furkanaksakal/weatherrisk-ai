# 🚀 WeatherRisk AI - API Documentation

## 🌍 NASA POWER API Integration

### Overview

WeatherRisk AI leverages NASA's Prediction of Worldwide Energy Resources (POWER) API to provide accurate, global weather data. The POWER API offers high-resolution meteorological data from NASA's MERRA-2 reanalysis and other satellite observations.

### API Endpoints

#### 1. Temporal Hourly Data
**Endpoint**: `https://power.larc.nasa.gov/api/temporal/hourly/intpoint`

**Description**: Retrieves hourly weather data for a specific point location.

**Parameters**:
- `parameters`: Comma-separated list of weather parameters
- `community`: Data community (RE for renewable energy)
- `longitude`: Longitude coordinate (-180 to 180)
- `latitude`: Latitude coordinate (-90 to 90)
- `start`: Start date (YYYYMMDD format)
- `end`: End date (YYYYMMDD format)
- `format`: Response format (JSON, CSV, XML)

**Example Request**:
```http
GET https://power.larc.nasa.gov/api/temporal/hourly/intpoint
  ?parameters=T2M,RH2M,WS10M,PRECTOTCORR,PS,ALLSKY_SFC_SW_DWN
  &community=RE
  &longitude=39.9334
  &latitude=32.8597
  &start=20240101
  &end=20240102
  &format=JSON
```

**Example Response**:
```json
{
  "geometry": {
    "type": "Point",
    "coordinates": [39.9334, 32.8597]
  },
  "type": "Feature",
  "properties": {
    "parameter": {
      "T2M": {
        "2024-01-01T00:00:00Z": [12.5],
        "2024-01-01T01:00:00Z": [12.1]
      },
      "RH2M": {
        "2024-01-01T00:00:00Z": [65.2],
        "2024-01-01T01:00:00Z": [67.1]
      }
    }
  }
}
```

#### 2. Temporal Daily Data
**Endpoint**: `https://power.larc.nasa.gov/api/temporal/daily/intpoint`

**Description**: Retrieves daily aggregated weather data.

**Parameters**: Same as hourly endpoint

#### 3. Temporal Monthly Data
**Endpoint**: `https://power.larc.nasa.gov/api/temporal/monthly/intpoint`

**Description**: Retrieves monthly aggregated weather data.

**Parameters**: Same as hourly endpoint

### Available Parameters

| Parameter | Description | Unit | Range |
|-----------|-------------|------|-------|
| `T2M` | Air temperature at 2m | °C | -89.2 to 57.7 |
| `T2MDEW` | Dew point temperature at 2m | °C | -89.2 to 57.7 |
| `T2MWET` | Wet bulb temperature at 2m | °C | -89.2 to 57.7 |
| `RH2M` | Relative humidity at 2m | % | 0 to 100 |
| `WS10M` | Wind speed at 10m | m/s | 0 to 75 |
| `WD10M` | Wind direction at 10m | degrees | 0 to 360 |
| `PRECTOTCORR` | Precipitation | mm/day | 0 to 1000 |
| `PS` | Surface pressure | Pa | 87000 to 108000 |
| `ALLSKY_SFC_SW_DWN` | All-sky surface shortwave downward irradiance | W/m² | 0 to 1400 |
| `ALLSKY_SFC_PAR_TOT` | All-sky surface PAR total | W/m² | 0 to 700 |
| `CLRSKY_SFC_SW_DWN` | Clear-sky surface shortwave downward irradiance | W/m² | 0 to 1400 |
| `ALLSKY_SFC_UVB` | All-sky surface UV-B | W/m² | 0 to 0.1 |
| `ALLSKY_SFC_UVA` | All-sky surface UV-A | W/m² | 0 to 70 |
| `ALLSKY_SFC_UV_INDEX` | All-sky surface UV index | - | 0 to 20 |

### Data Quality and Resolution

- **Spatial Resolution**: 0.5° x 0.625° (approximately 50km x 50km)
- **Temporal Resolution**: Hourly, daily, monthly
- **Data Source**: MERRA-2 reanalysis, satellite observations
- **Coverage**: Global (land and ocean)
- **Time Range**: 1981 to present (near real-time)
- **Update Frequency**: Daily updates with 3-5 day delay

## 🔧 Implementation Details

### API Client Implementation

```typescript
// src/lib/nasaPowerApi.ts
export interface NasaPowerApiConfig {
  baseUrl: string;
  apiKey?: string;
  timeout: number;
  retryAttempts: number;
}

export class NasaPowerApiClient {
  private config: NasaPowerApiConfig;
  private cache: Map<string, any> = new Map();

  constructor(config: NasaPowerApiConfig) {
    this.config = config;
  }

  async getWeatherData(params: WeatherDataParams): Promise<WeatherData> {
    const cacheKey = this.generateCacheKey(params);
    
    // Check cache first
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const response = await this.makeRequest(params);
      const weatherData = this.processResponse(response);
      
      // Cache the result
      this.cache.set(cacheKey, weatherData);
      
      return weatherData;
    } catch (error) {
      throw new NasaPowerApiError('Failed to fetch weather data', error);
    }
  }

  private async makeRequest(params: WeatherDataParams): Promise<any> {
    const url = this.buildUrl(params);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'WeatherRisk-AI/2.0.0'
      },
      signal: AbortSignal.timeout(this.config.timeout)
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  private buildUrl(params: WeatherDataParams): string {
    const url = new URL(`${this.config.baseUrl}/temporal/hourly/intpoint`);
    
    url.searchParams.set('parameters', params.parameters.join(','));
    url.searchParams.set('community', 'RE');
    url.searchParams.set('longitude', params.longitude.toString());
    url.searchParams.set('latitude', params.latitude.toString());
    url.searchParams.set('start', params.startDate);
    url.searchParams.set('end', params.endDate);
    url.searchParams.set('format', 'JSON');
    
    if (this.config.apiKey) {
      url.searchParams.set('key', this.config.apiKey);
    }
    
    return url.toString();
  }
}
```

### Data Processing Pipeline

```typescript
// src/lib/weatherDataProcessor.ts
export class WeatherDataProcessor {
  processNasaPowerData(rawData: any): WeatherData {
    const parameters = rawData.properties.parameter;
    const timestamps = Object.keys(parameters.T2M || {});
    
    return timestamps.map(timestamp => ({
      timestamp: new Date(timestamp),
      temperature: this.extractValue(parameters.T2M, timestamp),
      humidity: this.extractValue(parameters.RH2M, timestamp),
      windSpeed: this.extractValue(parameters.WS10M, timestamp),
      windDirection: this.extractValue(parameters.WD10M, timestamp),
      precipitation: this.extractValue(parameters.PRECTOTCORR, timestamp),
      pressure: this.extractValue(parameters.PS, timestamp),
      solarRadiation: this.extractValue(parameters.ALLSKY_SFC_SW_DWN, timestamp),
      dewPoint: this.extractValue(parameters.T2MDEW, timestamp),
      wetBulbTemp: this.extractValue(parameters.T2MWET, timestamp)
    }));
  }

  private extractValue(parameter: any, timestamp: string): number {
    return parameter?.[timestamp]?.[0] || 0;
  }
}
```

### Error Handling

```typescript
// src/lib/apiErrors.ts
export class NasaPowerApiError extends Error {
  constructor(
    message: string,
    public originalError?: Error,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'NasaPowerApiError';
  }
}

export class ApiRateLimitError extends NasaPowerApiError {
  constructor(message: string = 'API rate limit exceeded') {
    super(message);
    this.name = 'ApiRateLimitError';
  }
}

export class ApiTimeoutError extends NasaPowerApiError {
  constructor(message: string = 'API request timeout') {
    super(message);
    this.name = 'ApiTimeoutError';
  }
}
```

## 🔄 Caching Strategy

### Client-Side Caching

```typescript
// src/lib/cacheManager.ts
export class CacheManager {
  private cache: Map<string, CacheEntry> = new Map();
  private maxAge: number = 5 * 60 * 1000; // 5 minutes

  set(key: string, data: any, ttl?: number): void {
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.maxAge
    };
    this.cache.set(key, entry);
  }

  get(key: string): any | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  clear(): void {
    this.cache.clear();
  }
}
```

### Cache Key Generation

```typescript
// src/lib/cacheKeys.ts
export function generateCacheKey(params: WeatherDataParams): string {
  const key = [
    'nasa-power',
    params.longitude,
    params.latitude,
    params.startDate,
    params.endDate,
    params.parameters.sort().join(',')
  ].join(':');
  
  return btoa(key); // Base64 encode for URL safety
}
```

## 📊 Performance Optimization

### Request Batching

```typescript
// src/lib/requestBatcher.ts
export class RequestBatcher {
  private pendingRequests: Map<string, Promise<any>> = new Map();
  private batchDelay: number = 100; // 100ms

  async batchRequest<T>(
    key: string,
    requestFn: () => Promise<T>
  ): Promise<T> {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!;
    }

    const promise = requestFn().finally(() => {
      this.pendingRequests.delete(key);
    });

    this.pendingRequests.set(key, promise);
    return promise;
  }
}
```

### Response Compression

```typescript
// src/lib/compression.ts
export class ResponseCompressor {
  async compress(data: any): Promise<ArrayBuffer> {
    const jsonString = JSON.stringify(data);
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(jsonString);
    
    const stream = new CompressionStream('gzip');
    const writer = stream.writable.getWriter();
    const reader = stream.readable.getReader();
    
    writer.write(dataBuffer);
    writer.close();
    
    const chunks: Uint8Array[] = [];
    let done = false;
    
    while (!done) {
      const { value, done: readerDone } = await reader.read();
      done = readerDone;
      if (value) {
        chunks.push(value);
      }
    }
    
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }
    
    return result.buffer;
  }
}
```

## 🔒 Security Considerations

### API Key Management

```typescript
// src/lib/security.ts
export class ApiKeyManager {
  private static instance: ApiKeyManager;
  private apiKey: string | null = null;

  static getInstance(): ApiKeyManager {
    if (!ApiKeyManager.instance) {
      ApiKeyManager.instance = new ApiKeyManager();
    }
    return ApiKeyManager.instance;
  }

  setApiKey(key: string): void {
    this.apiKey = key;
  }

  getApiKey(): string | null {
    return this.apiKey;
  }

  validateApiKey(key: string): boolean {
    // Basic validation - can be extended
    return key.length > 0 && key.includes('NASA');
  }
}
```

### Rate Limiting

```typescript
// src/lib/rateLimiter.ts
export class RateLimiter {
  private requests: number[] = [];
  private maxRequests: number = 100;
  private windowMs: number = 60 * 1000; // 1 minute

  canMakeRequest(): boolean {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    
    // Remove old requests
    this.requests = this.requests.filter(time => time > windowStart);
    
    return this.requests.length < this.maxRequests;
  }

  recordRequest(): void {
    this.requests.push(Date.now());
  }
}
```

## 📈 Monitoring and Analytics

### API Metrics

```typescript
// src/lib/metrics.ts
export class ApiMetrics {
  private static instance: ApiMetrics;
  private metrics: Map<string, number> = new Map();

  static getInstance(): ApiMetrics {
    if (!ApiMetrics.instance) {
      ApiMetrics.instance = new ApiMetrics();
    }
    return ApiMetrics.instance;
  }

  recordRequest(endpoint: string, duration: number, success: boolean): void {
    this.increment(`requests.${endpoint}.total`);
    this.increment(`requests.${endpoint}.${success ? 'success' : 'error'}`);
    this.record(`requests.${endpoint}.duration`, duration);
  }

  private increment(key: string): void {
    this.metrics.set(key, (this.metrics.get(key) || 0) + 1);
  }

  private record(key: string, value: number): void {
    this.metrics.set(key, value);
  }

  getMetrics(): Record<string, number> {
    return Object.fromEntries(this.metrics);
  }
}
```

## 🧪 Testing

### API Mocking

```typescript
// tests/mocks/nasaPowerApiMock.ts
export const mockNasaPowerApiResponse = {
  geometry: {
    type: "Point",
    coordinates: [39.9334, 32.8597]
  },
  type: "Feature",
  properties: {
    parameter: {
      T2M: {
        "2024-01-01T00:00:00Z": [12.5],
        "2024-01-01T01:00:00Z": [12.1]
      },
      RH2M: {
        "2024-01-01T00:00:00Z": [65.2],
        "2024-01-01T01:00:00Z": [67.1]
      }
    }
  }
};

export class MockNasaPowerApiClient extends NasaPowerApiClient {
  async getWeatherData(params: WeatherDataParams): Promise<WeatherData> {
    return this.processResponse(mockNasaPowerApiResponse);
  }
}
```

### Integration Tests

```typescript
// tests/integration/nasaPowerApi.test.ts
describe('NASA POWER API Integration', () => {
  let apiClient: NasaPowerApiClient;

  beforeEach(() => {
    apiClient = new NasaPowerApiClient({
      baseUrl: 'https://power.larc.nasa.gov/api',
      timeout: 10000,
      retryAttempts: 3
    });
  });

  it('should fetch weather data successfully', async () => {
    const params: WeatherDataParams = {
      longitude: 39.9334,
      latitude: 32.8597,
      startDate: '20240101',
      endDate: '20240102',
      parameters: ['T2M', 'RH2M', 'WS10M']
    };

    const result = await apiClient.getWeatherData(params);
    
    expect(result).toBeDefined();
    expect(result.temperature).toBeGreaterThan(-100);
    expect(result.temperature).toBeLessThan(100);
  });
});
```

---

This comprehensive API documentation provides detailed information about the NASA POWER API integration, implementation details, and best practices for the WeatherRisk AI platform.
