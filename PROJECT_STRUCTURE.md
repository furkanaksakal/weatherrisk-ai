# 🏗️ WeatherRisk AI - Project Structure

## 📁 Directory Overview

```
weatherrisk-ai/
├── 📁 .github/                    # GitHub workflows and templates
│   ├── 📁 workflows/              # CI/CD pipelines
│   ├── 📁 ISSUE_TEMPLATE/         # Issue templates
│   └── 📁 PULL_REQUEST_TEMPLATE/  # PR templates
├── 📁 docs/                       # Documentation and assets
│   ├── 📁 screenshots/            # Application screenshots
│   ├── 📁 api/                    # API documentation
│   ├── 📁 architecture/           # System architecture docs
│   └── 📁 user-guide/             # User documentation
├── 📁 public/                     # Static assets
│   ├── 📄 favicon.ico             # Site favicon
│   ├── 📄 logo.svg                # Application logo
│   └── 📄 manifest.json           # PWA manifest
├── 📁 src/                        # Source code
│   ├── 📁 components/             # React components
│   ├── 📁 hooks/                  # Custom React hooks
│   ├── 📁 lib/                    # Utility libraries
│   ├── 📁 pages/                  # Page components
│   ├── 📁 data/                   # Static data
│   ├── 📁 styles/                 # Global styles
│   └── 📁 types/                  # TypeScript type definitions
├── 📁 python-backend/             # Python data processing
├── 📁 tests/                      # Test files
├── 📁 dist/                       # Build output
├── 📄 .env.example                # Environment variables template
├── 📄 .gitignore                  # Git ignore rules
├── 📄 package.json                # Dependencies and scripts
├── 📄 tsconfig.json               # TypeScript configuration
├── 📄 vite.config.ts              # Vite configuration
├── 📄 tailwind.config.js          # Tailwind CSS configuration
├── 📄 README.md                   # Main documentation
└── 📄 LICENSE                     # MIT License
```

## 🧩 Component Architecture

### 📁 src/components/

#### UI Components (`src/components/ui/`)
Base UI components built on Radix UI primitives:

- **`alert-dialog.tsx`** - Modal dialogs and alerts
- **`badge.tsx`** - Status badges and labels
- **`button.tsx`** - Interactive buttons
- **`card.tsx`** - Content containers
- **`dialog.tsx`** - Modal dialogs
- **`dropdown-menu.tsx`** - Dropdown menus
- **`input.tsx`** - Form inputs
- **`label.tsx`** - Form labels
- **`select.tsx`** - Select dropdowns
- **`sheet.tsx`** - Side panels
- **`toast.tsx`** - Toast notifications
- **`tooltip.tsx`** - Hover tooltips

#### Feature Components
Main application components:

- **`Header.tsx`** - Application header with navigation
- **`LanguageSelector.tsx`** - Language switching component
- **`LocationInput.tsx`** - Location search and input
- **`RiskCard.tsx`** - Risk analysis display card
- **`RiskChart.tsx`** - Interactive risk visualization charts
- **`RiskTrendChart.tsx`** - Trend analysis charts
- **`WeatherDetails.tsx`** - Weather information display
- **`UltraAnimatedHeroSection.tsx`** - Hero section with animations
- **`PresentationMode.tsx`** - Presentation mode controls
- **`RegionCitySelector.tsx`** - Multi-location selection
- **`MultiLocationAnalysis.tsx`** - Multi-location comparison

### 📁 src/hooks/

Custom React hooks for state management and side effects:

- **`useLanguage.tsx`** - Internationalization and language management
- **`use-toast.tsx`** - Toast notification system
- **`useApi.tsx`** - API data fetching and caching
- **`useWeatherData.tsx`** - Weather data management
- **`useRiskAnalysis.tsx`** - Risk calculation and analysis

### 📁 src/lib/

Core utility libraries and business logic:

#### API Integration
- **`nasaPowerApi.ts`** - NASA POWER API client and data processing
- **`openWeatherApi.ts`** - OpenWeatherMap API integration
- **`apiClient.ts`** - Generic API client with error handling

#### Business Logic
- **`riskCalculator.ts`** - Risk analysis algorithms and calculations
- **`syntheticWeather.ts`** - Synthetic weather data generation
- **`weatherUtils.ts`** - Weather data processing utilities
- **`locationUtils.ts`** - Geographic location utilities

#### Configuration
- **`i18n.ts`** - Internationalization configuration and translations
- **`constants.ts`** - Application constants and configuration
- **`types.ts`** - TypeScript type definitions
- **`utils.ts`** - General utility functions

### 📁 src/pages/

Main application pages and views:

- **`SimpleUltraIndex.tsx`** - Main application dashboard
- **`About.tsx`** - About page
- **`Contact.tsx`** - Contact information
- **`Privacy.tsx`** - Privacy policy
- **`Terms.tsx`** - Terms of service

### 📁 src/data/

Static data and fallback information:

- **`fallbackData.ts`** - Fallback weather data
- **`cities.ts`** - City and location data
- **`riskThresholds.ts`** - Risk calculation thresholds
- **`translations.ts`** - Translation data

## 🔧 Configuration Files

### Build Configuration

#### `vite.config.ts`
Vite build tool configuration:
```typescript
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
```

#### `tsconfig.json`
TypeScript configuration:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

#### `tailwind.config.js`
Tailwind CSS configuration:
```javascript
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom color palette
      },
      animation: {
        // Custom animations
      },
    },
  },
  plugins: [],
}
```

### Package Configuration

#### `package.json`
Dependencies and scripts:
```json
{
  "name": "weatherrisk-ai",
  "version": "2.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "format": "prettier --write ."
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.0.0",
    // ... other dependencies
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^4.4.0",
    // ... other dev dependencies
  }
}
```

## 🌐 API Integration Architecture

### NASA POWER API Integration

```typescript
// src/lib/nasaPowerApi.ts
export class NasaPowerApiClient {
  private baseUrl = 'https://power.larc.nasa.gov/api';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getWeatherData(params: WeatherDataParams): Promise<WeatherData> {
    // Implementation
  }

  async getHistoricalData(params: HistoricalDataParams): Promise<HistoricalData> {
    // Implementation
  }
}
```

### Risk Calculation Engine

```typescript
// src/lib/riskCalculator.ts
export interface RiskAnalysis {
  categories: RiskCategory[];
  weatherData: WeatherData;
  explanation: string;
}

export function calculateRisks(weatherData: WeatherData): RiskAnalysis {
  // Risk calculation implementation
}
```

## 🎨 Styling Architecture

### CSS Architecture
- **Tailwind CSS**: Utility-first CSS framework
- **CSS Modules**: Component-scoped styles
- **CSS Variables**: Dynamic theming
- **Responsive Design**: Mobile-first approach

### Design System
- **Color Palette**: Consistent color scheme
- **Typography**: Font hierarchy and sizing
- **Spacing**: Consistent spacing scale
- **Components**: Reusable UI components

## 🧪 Testing Architecture

### Test Structure
```
tests/
├── 📁 unit/           # Unit tests
├── 📁 integration/    # Integration tests
├── 📁 e2e/           # End-to-end tests
├── 📁 fixtures/      # Test data
└── 📁 utils/         # Test utilities
```

### Testing Tools
- **Vitest**: Unit testing framework
- **React Testing Library**: Component testing
- **Playwright**: E2E testing
- **MSW**: API mocking

## 🚀 Deployment Architecture

### Build Process
1. **TypeScript Compilation**: Type checking and compilation
2. **Vite Bundling**: Module bundling and optimization
3. **Asset Processing**: Image and font optimization
4. **Code Splitting**: Dynamic imports and lazy loading

### Deployment Targets
- **Vercel**: Primary deployment platform
- **Netlify**: Alternative deployment option
- **Docker**: Containerized deployment
- **CDN**: Static asset delivery

## 📊 Performance Monitoring

### Metrics Tracked
- **Core Web Vitals**: LCP, FID, CLS
- **Bundle Size**: JavaScript and CSS bundle sizes
- **API Performance**: Response times and error rates
- **User Experience**: Interaction metrics

### Monitoring Tools
- **Vercel Analytics**: Built-in performance monitoring
- **Google Analytics**: User behavior tracking
- **Sentry**: Error tracking and monitoring
- **Lighthouse**: Performance auditing

## 🔒 Security Architecture

### Security Measures
- **API Key Protection**: Environment variable management
- **Input Validation**: Client and server-side validation
- **CORS Configuration**: Cross-origin request handling
- **Content Security Policy**: XSS protection

### Data Privacy
- **No Personal Data**: No user data collection
- **Local Storage**: Client-side data only
- **API Caching**: Temporary data caching
- **GDPR Compliance**: Privacy regulation compliance

## 📈 Scalability Considerations

### Performance Optimization
- **Code Splitting**: Lazy loading of components
- **Image Optimization**: WebP format and lazy loading
- **Caching Strategy**: API response caching
- **Bundle Optimization**: Tree shaking and minification

### Scalability Features
- **CDN Integration**: Global content delivery
- **API Rate Limiting**: Request throttling
- **Error Boundaries**: Graceful error handling
- **Progressive Enhancement**: Core functionality first

---

This project structure ensures maintainability, scalability, and developer experience while providing a solid foundation for the WeatherRisk AI platform.
