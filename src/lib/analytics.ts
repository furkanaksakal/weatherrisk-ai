// Performance monitoring and analytics
export interface PerformanceMetrics {
  loadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  timeToInteractive: number;
}

export interface UserAnalytics {
  sessionId: string;
  userId?: string;
  pageViews: number;
  interactions: number;
  errors: number;
  startTime: number;
  endTime?: number;
}

class Analytics {
  private metrics: PerformanceMetrics | null = null;
  private userAnalytics: UserAnalytics;
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.userAnalytics = {
      sessionId: this.generateSessionId(),
      pageViews: 0,
      interactions: 0,
      errors: 0,
      startTime: Date.now(),
    };

    this.initializePerformanceMonitoring();
    this.initializeErrorTracking();
    this.initializeUserInteractionTracking();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializePerformanceMonitoring(): void {
    // Core Web Vitals monitoring
    if ('PerformanceObserver' in window) {
      // LCP - Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (this.metrics) {
          this.metrics.largestContentfulPaint = lastEntry.startTime;
        }
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(lcpObserver);

      // FID - First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (this.metrics) {
            this.metrics.firstInputDelay = entry.processingStart - entry.startTime;
          }
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.push(fidObserver);

      // CLS - Cumulative Layout Shift
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
            if (this.metrics) {
              this.metrics.cumulativeLayoutShift = clsValue;
            }
          }
        });
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);
    }

    // Navigation timing
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      this.metrics = {
        loadTime: navigation.loadEventEnd - navigation.loadEventStart,
        firstContentfulPaint: 0,
        largestContentfulPaint: 0,
        firstInputDelay: 0,
        cumulativeLayoutShift: 0,
        timeToInteractive: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      };

      // FCP - First Contentful Paint
      const paintEntries = performance.getEntriesByType('paint');
      const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
      if (fcpEntry && this.metrics) {
        this.metrics.firstContentfulPaint = fcpEntry.startTime;
      }

      // Send metrics after a delay to ensure all metrics are collected
      setTimeout(() => {
        this.sendPerformanceMetrics();
      }, 2000);
    });
  }

  private initializeErrorTracking(): void {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.userAnalytics.errors++;
      this.logError('JavaScript Error', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error?.stack,
      });
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.userAnalytics.errors++;
      this.logError('Unhandled Promise Rejection', {
        reason: event.reason,
        promise: event.promise,
      });
    });

    // React Error Boundary errors
    window.addEventListener('react-error', (event: any) => {
      this.userAnalytics.errors++;
      this.logError('React Error Boundary', {
        error: event.detail.error,
        errorInfo: event.detail.errorInfo,
      });
    });
  }

  private initializeUserInteractionTracking(): void {
    // Track clicks
    document.addEventListener('click', (event) => {
      this.userAnalytics.interactions++;
      this.logEvent('click', {
        target: (event.target as HTMLElement)?.tagName,
        className: (event.target as HTMLElement)?.className,
        id: (event.target as HTMLElement)?.id,
      });
    });

    // Track form submissions
    document.addEventListener('submit', (event) => {
      this.logEvent('form_submit', {
        formId: (event.target as HTMLFormElement)?.id,
        formClass: (event.target as HTMLFormElement)?.className,
      });
    });

    // Track page visibility changes
    document.addEventListener('visibilitychange', () => {
      this.logEvent('visibility_change', {
        hidden: document.hidden,
      });
    });
  }

  private logError(type: string, details: any): void {
    console.error(`[Analytics] ${type}:`, details);
    
    // Send to external service (e.g., Sentry, LogRocket, etc.)
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'exception', {
        description: type,
        fatal: false,
        custom_map: details,
      });
    }
  }

  private logEvent(eventName: string, parameters: any): void {
    console.log(`[Analytics] Event: ${eventName}`, parameters);
    
    // Send to external service (e.g., Google Analytics, Mixpanel, etc.)
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', eventName, parameters);
    }
  }

  private sendPerformanceMetrics(): void {
    if (!this.metrics) return;

    console.log('[Analytics] Performance Metrics:', this.metrics);
    
    // Send to external service
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'performance_metrics', {
        custom_map: this.metrics,
      });
    }

    // Check performance thresholds
    this.checkPerformanceThresholds();
  }

  private checkPerformanceThresholds(): void {
    if (!this.metrics) return;

    const thresholds = {
      lcp: 2500, // 2.5s
      fid: 100,  // 100ms
      cls: 0.1,  // 0.1
      fcp: 1800, // 1.8s
    };

    const issues: string[] = [];

    if (this.metrics.largestContentfulPaint > thresholds.lcp) {
      issues.push(`LCP is ${this.metrics.largestContentfulPaint}ms (threshold: ${thresholds.lcp}ms)`);
    }

    if (this.metrics.firstInputDelay > thresholds.fid) {
      issues.push(`FID is ${this.metrics.firstInputDelay}ms (threshold: ${thresholds.fid}ms)`);
    }

    if (this.metrics.cumulativeLayoutShift > thresholds.cls) {
      issues.push(`CLS is ${this.metrics.cumulativeLayoutShift} (threshold: ${thresholds.cls})`);
    }

    if (this.metrics.firstContentfulPaint > thresholds.fcp) {
      issues.push(`FCP is ${this.metrics.firstContentfulPaint}ms (threshold: ${thresholds.fcp}ms)`);
    }

    if (issues.length > 0) {
      console.warn('[Analytics] Performance Issues:', issues);
      this.logEvent('performance_issues', { issues });
    }
  }

  // Public methods
  public trackPageView(pageName: string): void {
    this.userAnalytics.pageViews++;
    this.logEvent('page_view', { page: pageName });
  }

  public trackCustomEvent(eventName: string, parameters: any): void {
    this.logEvent(eventName, parameters);
  }

  public trackWeatherAnalysis(city: string, analysisType: string, duration: number): void {
    this.logEvent('weather_analysis', {
      city,
      analysisType,
      duration,
    });
  }

  public track3DInteraction(interactionType: string, parameters: any): void {
    this.logEvent('3d_interaction', {
      type: interactionType,
      ...parameters,
    });
  }

  public trackError(error: Error, context: any): void {
    this.userAnalytics.errors++;
    this.logError('Custom Error', {
      message: error.message,
      stack: error.stack,
      context,
    });
  }

  public getMetrics(): PerformanceMetrics | null {
    return this.metrics;
  }

  public getUserAnalytics(): UserAnalytics {
    return { ...this.userAnalytics };
  }

  public cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.userAnalytics.endTime = Date.now();
  }
}

// Singleton instance
export const analytics = new Analytics();

// React hook for analytics
export const useAnalytics = () => {
  return {
    trackPageView: analytics.trackPageView.bind(analytics),
    trackCustomEvent: analytics.trackCustomEvent.bind(analytics),
    trackWeatherAnalysis: analytics.trackWeatherAnalysis.bind(analytics),
    track3DInteraction: analytics.track3DInteraction.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
    getMetrics: analytics.getMetrics.bind(analytics),
    getUserAnalytics: analytics.getUserAnalytics.bind(analytics),
  };
};

// Performance monitoring utilities
export const measurePerformance = async <T>(
  name: string,
  fn: () => Promise<T>
): Promise<T> => {
  const start = performance.now();
  try {
    const result = await fn();
    const duration = performance.now() - start;
    analytics.trackCustomEvent('performance_measurement', {
      name,
      duration,
      success: true,
    });
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    analytics.trackCustomEvent('performance_measurement', {
      name,
      duration,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
};

// Memory usage monitoring
export const getMemoryUsage = (): any => {
  if ('memory' in performance) {
    return (performance as any).memory;
  }
  return null;
};

// Network monitoring
export const getNetworkInfo = (): any => {
  if ('connection' in navigator) {
    return (navigator as any).connection;
  }
  return null;
};
