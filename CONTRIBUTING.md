# 🤝 Contributing to WeatherRisk AI

Thank you for your interest in contributing to WeatherRisk AI! This document provides guidelines and information for contributors.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contributing Guidelines](#contributing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)
- [Release Process](#release-process)

## 📜 Code of Conduct

This project adheres to a code of conduct that we expect all contributors to follow. Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

### Our Pledge

We are committed to providing a welcoming and inspiring community for all. We pledge to:

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on what is best for the community
- Show empathy towards other community members
- Accept constructive criticism gracefully
- Give credit where it's due

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have:

- **Node.js** 18.0 or higher
- **npm** 9.0 or higher
- **Git** for version control
- **VS Code** (recommended) or your preferred IDE
- **Modern web browser** for testing

### Fork and Clone

1. **Fork the repository**
   - Click the "Fork" button on GitHub
   - This creates a copy of the repository in your account

2. **Clone your fork**
   ```bash
   git clone https://github.com/yourusername/weatherrisk-ai.git
   cd weatherrisk-ai
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/original-owner/weatherrisk-ai.git
   ```

## 🔧 Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your API keys:
```env
VITE_NASA_POWER_API_KEY=your_nasa_api_key_here
VITE_OPENWEATHER_API_KEY=your_openweather_api_key_here
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### 4. Run Tests

```bash
# Unit tests
npm run test

# Tests with coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

## 📝 Contributing Guidelines

### Types of Contributions

We welcome various types of contributions:

#### 🐛 Bug Fixes
- Fix existing bugs and issues
- Improve error handling
- Enhance stability

#### ✨ New Features
- Add new functionality
- Improve existing features
- Enhance user experience

#### 📚 Documentation
- Improve README files
- Add code comments
- Create tutorials and guides

#### 🎨 UI/UX Improvements
- Enhance visual design
- Improve user interactions
- Add animations and transitions

#### 🌍 Internationalization
- Add new language support
- Improve existing translations
- Fix translation issues

#### 🧪 Testing
- Add unit tests
- Improve test coverage
- Add integration tests

#### ⚡ Performance
- Optimize code performance
- Reduce bundle size
- Improve loading times

### Before You Start

1. **Check existing issues**
   - Look for existing issues related to your contribution
   - Comment on issues you plan to work on
   - Ask questions if you need clarification

2. **Create an issue** (for new features)
   - Describe your proposed changes
   - Get feedback from maintainers
   - Ensure the feature aligns with project goals

3. **Choose an issue**
   - Look for issues labeled `good first issue` or `help wanted`
   - Pick something that matches your skills and interests
   - Ask for assignment if needed

## 🔄 Pull Request Process

### 1. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b bugfix/issue-number
# or
git checkout -b docs/improve-readme
```

### 2. Make Your Changes

- Write clean, readable code
- Follow the coding standards
- Add tests for new functionality
- Update documentation as needed

### 3. Commit Your Changes

Use conventional commit messages:

```bash
git add .
git commit -m "feat: add new weather risk calculation algorithm"
git commit -m "fix: resolve API timeout issue"
git commit -m "docs: update installation guide"
```

### 4. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 5. Create a Pull Request

1. Go to your fork on GitHub
2. Click "New Pull Request"
3. Fill out the PR template
4. Request review from maintainers

### 6. Address Feedback

- Respond to review comments
- Make requested changes
- Update your branch with new commits
- Keep the PR up to date with main branch

## 🐛 Issue Guidelines

### Creating Issues

When creating an issue, please:

1. **Use the issue templates**
   - Bug reports: Use the bug report template
   - Feature requests: Use the feature request template

2. **Provide detailed information**
   - Clear description of the problem or request
   - Steps to reproduce (for bugs)
   - Expected vs actual behavior
   - Screenshots or videos if applicable

3. **Use appropriate labels**
   - `bug` for bugs
   - `enhancement` for new features
   - `documentation` for docs
   - `good first issue` for beginner-friendly tasks

### Issue Labels

- **🐛 bug**: Something isn't working
- **✨ enhancement**: New feature or request
- **📚 documentation**: Improvements to documentation
- **🎨 ui/ux**: User interface or user experience
- **🌍 i18n**: Internationalization
- **🧪 testing**: Testing related
- **⚡ performance**: Performance improvements
- **🔒 security**: Security related
- **🚀 good first issue**: Good for newcomers
- **🤝 help wanted**: Extra attention is needed
- **📋 question**: Further information is requested

## 💻 Coding Standards

### TypeScript/JavaScript

```typescript
// ✅ Good
interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
}

const calculateRisk = (data: WeatherData): RiskAnalysis => {
  // Implementation
};

// ❌ Bad
const calculateRisk = (data) => {
  // Implementation
};
```

### React Components

```typescript
// ✅ Good
interface ComponentProps {
  title: string;
  onClose: () => void;
}

export const Component: React.FC<ComponentProps> = ({ title, onClose }) => {
  return (
    <div>
      <h1>{title}</h1>
      <button onClick={onClose}>Close</button>
    </div>
  );
};

// ❌ Bad
export const Component = (props) => {
  return <div>{props.title}</div>;
};
```

### CSS/Styling

```css
/* ✅ Good - Use Tailwind classes */
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md">

/* ❌ Bad - Custom CSS when Tailwind exists */
<div style={{ display: 'flex', alignItems: 'center', padding: '16px' }}>
```

### File Naming

- **Components**: PascalCase (`WeatherCard.tsx`)
- **Hooks**: camelCase with `use` prefix (`useWeatherData.ts`)
- **Utilities**: camelCase (`weatherUtils.ts`)
- **Types**: PascalCase (`WeatherTypes.ts`)
- **Constants**: UPPER_SNAKE_CASE (`API_ENDPOINTS.ts`)

### Import Organization

```typescript
// 1. React imports
import React, { useState, useEffect } from 'react';

// 2. Third-party imports
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

// 3. Internal imports
import { useWeatherData } from '@/hooks/useWeatherData';
import { WeatherData } from '@/types/weather';

// 4. Relative imports
import './Component.css';
```

## 🧪 Testing Guidelines

### Unit Tests

```typescript
// tests/components/WeatherCard.test.tsx
import { render, screen } from '@testing-library/react';
import { WeatherCard } from '@/components/WeatherCard';

describe('WeatherCard', () => {
  it('renders weather data correctly', () => {
    const mockData = {
      temperature: 25,
      humidity: 60,
      windSpeed: 10
    };

    render(<WeatherCard data={mockData} />);
    
    expect(screen.getByText('25°C')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
  });
});
```

### Integration Tests

```typescript
// tests/integration/weatherApi.test.ts
import { WeatherApiClient } from '@/lib/weatherApi';

describe('WeatherApiClient', () => {
  it('fetches weather data successfully', async () => {
    const client = new WeatherApiClient();
    const data = await client.getWeatherData('Istanbul');
    
    expect(data).toBeDefined();
    expect(data.temperature).toBeGreaterThan(-100);
  });
});
```

### E2E Tests

```typescript
// tests/e2e/weather-analysis.spec.ts
import { test, expect } from '@playwright/test';

test('weather analysis flow', async ({ page }) => {
  await page.goto('/');
  
  await page.fill('[data-testid="location-input"]', 'Istanbul');
  await page.click('[data-testid="analyze-button"]');
  
  await expect(page.locator('[data-testid="risk-chart"]')).toBeVisible();
});
```

### Test Coverage

- **Unit Tests**: Aim for 90%+ coverage
- **Integration Tests**: Cover critical user flows
- **E2E Tests**: Cover main user journeys
- **API Tests**: Test all API endpoints

## 📚 Documentation

### Code Documentation

```typescript
/**
 * Calculates weather risk based on temperature, humidity, and wind speed.
 * 
 * @param weatherData - The weather data object containing temperature, humidity, and wind speed
 * @param thresholds - Optional custom risk thresholds
 * @returns Risk analysis object with probability scores for each risk category
 * 
 * @example
 * ```typescript
 * const weatherData = { temperature: 35, humidity: 80, windSpeed: 15 };
 * const risk = calculateWeatherRisk(weatherData);
 * console.log(risk.categories); // [{ name: 'veryHot', probability: 85 }]
 * ```
 */
export function calculateWeatherRisk(
  weatherData: WeatherData,
  thresholds?: RiskThresholds
): RiskAnalysis {
  // Implementation
}
```

### README Updates

When adding new features:

1. Update the main README.md
2. Add screenshots if applicable
3. Update the features list
4. Add installation instructions if needed
5. Update the API documentation

### API Documentation

For API changes:

1. Update `API_DOCUMENTATION.md`
2. Add new endpoints
3. Update parameter descriptions
4. Add example requests/responses
5. Update error codes

## 🚀 Release Process

### Version Numbering

We use [Semantic Versioning](https://semver.org/):

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

### Release Steps

1. **Update version numbers**
   ```bash
   npm version patch  # or minor, major
   ```

2. **Update CHANGELOG.md**
   - Add new features
   - List bug fixes
   - Document breaking changes

3. **Create release PR**
   - Update documentation
   - Run full test suite
   - Get approval from maintainers

4. **Merge and tag**
   - Merge the release PR
   - Create a GitHub release
   - Deploy to production

## 🤔 Getting Help

### Questions and Support

- **GitHub Discussions**: For general questions and discussions
- **GitHub Issues**: For bug reports and feature requests
- **Discord**: For real-time chat and support
- **Email**: For private or sensitive matters

### Resources

- **Documentation**: Check the docs folder
- **Code Examples**: Look at existing code
- **API Reference**: See API_DOCUMENTATION.md
- **Video Tutorials**: Check our YouTube channel

## 🏆 Recognition

Contributors will be recognized in:

- **README.md**: Listed as contributors
- **Release Notes**: Mentioned in changelog
- **GitHub**: Shown in contributors section
- **Website**: Featured on our website

## 📋 Checklist for Contributors

Before submitting your contribution:

- [ ] Code follows the style guidelines
- [ ] Self-review completed
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No console.log statements
- [ ] No TODO comments
- [ ] TypeScript types defined
- [ ] Error handling implemented
- [ ] Performance considered
- [ ] Accessibility checked
- [ ] Mobile responsive
- [ ] Cross-browser tested

## 🙏 Thank You

Thank you for contributing to WeatherRisk AI! Your contributions help make weather risk analysis more accessible and accurate for everyone.

---

**Happy coding! 🚀**
