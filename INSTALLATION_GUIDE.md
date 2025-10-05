# 🚀 WeatherRisk AI - Installation Guide

## 📋 Prerequisites

Before installing WeatherRisk AI, ensure you have the following software installed on your system:

### Required Software

- **Node.js** 18.0 or higher
- **npm** 9.0 or higher (comes with Node.js)
- **Git** for version control
- **Modern web browser** (Chrome, Firefox, Safari, Edge)

### Optional Software

- **Python 3.8+** (for backend data processing)
- **Docker** (for containerized deployment)
- **VS Code** (recommended IDE)

## 🔧 Installation Methods

### Method 1: Quick Start (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/weatherrisk-ai.git
   cd weatherrisk-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

4. **Configure API keys**
   Edit `.env.local` and add your API keys:
   ```env
   VITE_NASA_POWER_API_KEY=your_nasa_api_key_here
   VITE_OPENWEATHER_API_KEY=your_openweather_api_key_here
   VITE_APP_TITLE=WeatherRisk AI
   VITE_DEFAULT_LANGUAGE=tr
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5173`

### Method 2: Docker Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/weatherrisk-ai.git
   cd weatherrisk-ai
   ```

2. **Build the Docker image**
   ```bash
   docker build -t weatherrisk-ai .
   ```

3. **Run the container**
   ```bash
   docker run -p 3000:3000 \
     -e VITE_NASA_POWER_API_KEY=your_api_key \
     -e VITE_OPENWEATHER_API_KEY=your_api_key \
     weatherrisk-ai
   ```

4. **Access the application**
   Open `http://localhost:3000` in your browser

### Method 3: Manual Installation

1. **Download the source code**
   ```bash
   wget https://github.com/yourusername/weatherrisk-ai/archive/main.zip
   unzip main.zip
   cd weatherrisk-ai-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your API keys
   ```

4. **Build the application**
   ```bash
   npm run build
   ```

5. **Serve the built files**
   ```bash
   npm run preview
   ```

## 🔑 API Key Setup

### NASA POWER API Key

1. **Visit NASA POWER API**
   Go to [NASA POWER API](https://power.larc.nasa.gov/data-access-viewer/)

2. **Register for an account**
   - Click "Register" on the top right
   - Fill in your information
   - Verify your email address

3. **Generate API key**
   - Log in to your account
   - Go to "API Access" section
   - Generate a new API key
   - Copy the key to your `.env.local` file

4. **Test your API key**
   ```bash
   curl "https://power.larc.nasa.gov/api/temporal/hourly/intpoint?parameters=T2M&community=RE&longitude=39.9334&latitude=32.8597&start=20240101&end=20240102&format=JSON&key=YOUR_API_KEY"
   ```

### OpenWeatherMap API Key (Optional)

1. **Visit OpenWeatherMap**
   Go to [OpenWeatherMap API](https://openweathermap.org/api)

2. **Sign up for an account**
   - Click "Sign Up" on the top right
   - Choose the free plan
   - Verify your email

3. **Get your API key**
   - Go to "API Keys" in your account
   - Copy the default key
   - Add it to your `.env.local` file

## 🐍 Python Backend Setup (Optional)

If you want to use the Python backend for data processing:

1. **Install Python dependencies**
   ```bash
   cd python-backend
   pip install -r requirements.txt
   ```

2. **Set up virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Run the backend server**
   ```bash
   python streamlit_app.py
   ```

## 🌐 Deployment Options

### Vercel Deployment (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy the application**
   ```bash
   vercel --prod
   ```

4. **Set environment variables**
   - Go to your Vercel dashboard
   - Select your project
   - Go to "Settings" > "Environment Variables"
   - Add your API keys

### Netlify Deployment

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Build the application**
   ```bash
   npm run build
   ```

3. **Deploy to Netlify**
   ```bash
   netlify deploy --prod --dir=dist
   ```

4. **Set environment variables**
   - Go to your Netlify dashboard
   - Select your site
   - Go to "Site settings" > "Environment variables"
   - Add your API keys

### Docker Deployment

1. **Create a Dockerfile**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   RUN npm run build
   EXPOSE 3000
   CMD ["npm", "run", "preview"]
   ```

2. **Build and run**
   ```bash
   docker build -t weatherrisk-ai .
   docker run -p 3000:3000 weatherrisk-ai
   ```

## 🔧 Configuration Options

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_NASA_POWER_API_KEY` | NASA POWER API key | Yes | - |
| `VITE_OPENWEATHER_API_KEY` | OpenWeatherMap API key | No | - |
| `VITE_APP_TITLE` | Application title | No | WeatherRisk AI |
| `VITE_DEFAULT_LANGUAGE` | Default language | No | tr |
| `VITE_API_TIMEOUT` | API request timeout (ms) | No | 10000 |
| `VITE_CACHE_TTL` | Cache time-to-live (ms) | No | 300000 |
| `VITE_MAX_RETRIES` | Maximum API retry attempts | No | 3 |

### Build Configuration

#### Vite Configuration
```typescript
// vite.config.ts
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
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          charts: ['recharts'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu']
        }
      }
    }
  }
});
```

#### TypeScript Configuration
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
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

## 🧪 Testing Setup

### Unit Testing

1. **Install testing dependencies**
   ```bash
   npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
   ```

2. **Run tests**
   ```bash
   npm run test
   ```

3. **Run tests with coverage**
   ```bash
   npm run test:coverage
   ```

### End-to-End Testing

1. **Install Playwright**
   ```bash
   npm install --save-dev @playwright/test
   npx playwright install
   ```

2. **Run E2E tests**
   ```bash
   npm run test:e2e
   ```

## 🐛 Troubleshooting

### Common Issues

#### 1. API Key Not Working
**Problem**: API requests are failing with authentication errors.

**Solution**:
- Verify your API key is correct
- Check if the API key has proper permissions
- Ensure the key is properly set in environment variables

#### 2. Build Failures
**Problem**: `npm run build` fails with errors.

**Solution**:
- Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check TypeScript errors: `npm run type-check`
- Verify all dependencies are installed

#### 3. CORS Issues
**Problem**: API requests are blocked by CORS policy.

**Solution**:
- Use a proxy server for development
- Configure CORS headers on your server
- Use the production build for testing

#### 4. Memory Issues
**Problem**: Application crashes with out-of-memory errors.

**Solution**:
- Increase Node.js memory limit: `node --max-old-space-size=4096`
- Optimize bundle size
- Use code splitting

### Debug Mode

Enable debug mode for detailed logging:

```bash
DEBUG=weatherrisk:* npm run dev
```

### Performance Profiling

Profile the application for performance issues:

```bash
npm run build -- --profile
```

## 📚 Additional Resources

### Documentation
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

### API Documentation
- [NASA POWER API](https://power.larc.nasa.gov/data-access-viewer/)
- [OpenWeatherMap API](https://openweathermap.org/api)

### Community
- [GitHub Issues](https://github.com/yourusername/weatherrisk-ai/issues)
- [GitHub Discussions](https://github.com/yourusername/weatherrisk-ai/discussions)
- [Discord Community](https://discord.gg/weatherrisk-ai)

---

## 🆘 Support

If you encounter any issues during installation:

1. **Check the troubleshooting section above**
2. **Search existing issues on GitHub**
3. **Create a new issue with detailed information**
4. **Join our Discord community for help**

**Happy coding! 🚀**
