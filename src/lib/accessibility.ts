// Accessibility utilities and helpers
export interface AccessibilityConfig {
  enableHighContrast: boolean;
  enableReducedMotion: boolean;
  enableScreenReader: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  colorScheme: 'light' | 'dark' | 'auto';
}

class AccessibilityManager {
  private config: AccessibilityConfig = {
    enableHighContrast: false,
    enableReducedMotion: false,
    enableScreenReader: false,
    fontSize: 'medium',
    colorScheme: 'auto',
  };

  private mediaQueries: {
    highContrast: MediaQueryList;
    reducedMotion: MediaQueryList;
    screenReader: MediaQueryList;
  };

  constructor() {
    this.mediaQueries = {
      highContrast: window.matchMedia('(prefers-contrast: high)'),
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)'),
      screenReader: window.matchMedia('(prefers-reduced-data: reduce)'),
    };

    this.initializeAccessibility();
    this.setupEventListeners();
  }

  private initializeAccessibility(): void {
    // Check system preferences
    this.config.enableHighContrast = this.mediaQueries.highContrast.matches;
    this.config.enableReducedMotion = this.mediaQueries.reducedMotion.matches;
    this.config.enableScreenReader = this.mediaQueries.screenReader.matches;

    // Apply initial settings
    this.applyAccessibilitySettings();
  }

  private setupEventListeners(): void {
    // Listen for system preference changes
    this.mediaQueries.highContrast.addEventListener('change', (e) => {
      this.config.enableHighContrast = e.matches;
      this.applyAccessibilitySettings();
    });

    this.mediaQueries.reducedMotion.addEventListener('change', (e) => {
      this.config.enableReducedMotion = e.matches;
      this.applyAccessibilitySettings();
    });

    this.mediaQueries.screenReader.addEventListener('change', (e) => {
      this.config.enableScreenReader = e.matches;
      this.applyAccessibilitySettings();
    });

    // Keyboard navigation
    document.addEventListener('keydown', this.handleKeyboardNavigation.bind(this));

    // Focus management
    document.addEventListener('focusin', this.handleFocusIn.bind(this));
    document.addEventListener('focusout', this.handleFocusOut.bind(this));
  }

  private applyAccessibilitySettings(): void {
    const root = document.documentElement;

    // High contrast mode
    if (this.config.enableHighContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Reduced motion
    if (this.config.enableReducedMotion) {
      root.classList.add('reduced-motion');
      // Disable GSAP animations
      if (typeof window !== 'undefined' && (window as any).gsap) {
        (window as any).gsap.globalTimeline.timeScale(0);
      }
    } else {
      root.classList.remove('reduced-motion');
      // Re-enable GSAP animations
      if (typeof window !== 'undefined' && (window as any).gsap) {
        (window as any).gsap.globalTimeline.timeScale(1);
      }
    }

    // Font size
    root.setAttribute('data-font-size', this.config.fontSize);

    // Color scheme
    root.setAttribute('data-color-scheme', this.config.colorScheme);
  }

  private handleKeyboardNavigation(event: KeyboardEvent): void {
    // Skip to main content
    if (event.key === 'Tab' && event.shiftKey && event.altKey) {
      event.preventDefault();
      this.skipToMainContent();
    }

    // Escape key handling
    if (event.key === 'Escape') {
      this.handleEscapeKey();
    }

    // Arrow key navigation for custom components
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      this.handleArrowKeyNavigation(event);
    }
  }

  private handleFocusIn(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    
    // Add focus indicator
    target.classList.add('focus-visible');
    
    // Announce focus changes to screen readers
    if (this.config.enableScreenReader) {
      this.announceToScreenReader(target);
    }
  }

  private handleFocusOut(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    target.classList.remove('focus-visible');
  }

  private skipToMainContent(): void {
    const mainContent = document.querySelector('main, [role="main"]');
    if (mainContent) {
      (mainContent as HTMLElement).focus();
      (mainContent as HTMLElement).scrollIntoView();
    }
  }

  private handleEscapeKey(): void {
    // Close any open modals, dropdowns, etc.
    const openElements = document.querySelectorAll('[aria-expanded="true"], [data-state="open"]');
    openElements.forEach(element => {
      const closeButton = element.querySelector('[aria-label*="close"], [aria-label*="Close"]');
      if (closeButton) {
        (closeButton as HTMLElement).click();
      }
    });
  }

  private handleArrowKeyNavigation(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    const container = target.closest('[role="menu"], [role="listbox"], [role="grid"]');
    
    if (!container) return;

    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const currentIndex = Array.from(focusableElements).indexOf(target);
    let nextIndex = currentIndex;

    switch (event.key) {
      case 'ArrowDown':
        nextIndex = Math.min(currentIndex + 1, focusableElements.length - 1);
        break;
      case 'ArrowUp':
        nextIndex = Math.max(currentIndex - 1, 0);
        break;
      case 'ArrowRight':
        nextIndex = Math.min(currentIndex + 1, focusableElements.length - 1);
        break;
      case 'ArrowLeft':
        nextIndex = Math.max(currentIndex - 1, 0);
        break;
    }

    if (nextIndex !== currentIndex) {
      event.preventDefault();
      (focusableElements[nextIndex] as HTMLElement).focus();
    }
  }

  private announceToScreenReader(element: HTMLElement): void {
    const announcement = element.getAttribute('aria-label') || 
                        element.textContent || 
                        element.getAttribute('title');
    
    if (announcement) {
      this.createScreenReaderAnnouncement(announcement);
    }
  }

  private createScreenReaderAnnouncement(message: string): void {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  // Public methods
  public updateConfig(newConfig: Partial<AccessibilityConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.applyAccessibilitySettings();
  }

  public getConfig(): AccessibilityConfig {
    return { ...this.config };
  }

  public isHighContrastEnabled(): boolean {
    return this.config.enableHighContrast;
  }

  public isReducedMotionEnabled(): boolean {
    return this.config.enableReducedMotion;
  }

  public isScreenReaderEnabled(): boolean {
    return this.config.enableScreenReader;
  }

  public setFontSize(size: AccessibilityConfig['fontSize']): void {
    this.config.fontSize = size;
    this.applyAccessibilitySettings();
  }

  public setColorScheme(scheme: AccessibilityConfig['colorScheme']): void {
    this.config.colorScheme = scheme;
    this.applyAccessibilitySettings();
  }

  public announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    this.createScreenReaderAnnouncement(message);
  }

  public focusElement(selector: string): boolean {
    const element = document.querySelector(selector) as HTMLElement;
    if (element) {
      element.focus();
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return true;
    }
    return false;
  }

  public trapFocus(container: HTMLElement): () => void {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);
    firstElement.focus();

    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  }
}

// Singleton instance
export const accessibility = new AccessibilityManager();

// React hook for accessibility
export const useAccessibility = () => {
  return {
    updateConfig: accessibility.updateConfig.bind(accessibility),
    getConfig: accessibility.getConfig.bind(accessibility),
    isHighContrastEnabled: accessibility.isHighContrastEnabled.bind(accessibility),
    isReducedMotionEnabled: accessibility.isReducedMotionEnabled.bind(accessibility),
    isScreenReaderEnabled: accessibility.isScreenReaderEnabled.bind(accessibility),
    setFontSize: accessibility.setFontSize.bind(accessibility),
    setColorScheme: accessibility.setColorScheme.bind(accessibility),
    announce: accessibility.announce.bind(accessibility),
    focusElement: accessibility.focusElement.bind(accessibility),
    trapFocus: accessibility.trapFocus.bind(accessibility),
  };
};

// Utility functions
export const generateAriaId = (prefix: string = 'aria'): string => {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
};

export const createAriaLabel = (element: HTMLElement): string => {
  const label = element.getAttribute('aria-label');
  const labelledBy = element.getAttribute('aria-labelledby');
  const title = element.getAttribute('title');
  const textContent = element.textContent?.trim();

  return label || 
         (labelledBy ? document.getElementById(labelledBy)?.textContent : null) ||
         title ||
         textContent ||
         '';
};

export const isElementVisible = (element: HTMLElement): boolean => {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  
  return rect.width > 0 && 
         rect.height > 0 && 
         style.visibility !== 'hidden' && 
         style.display !== 'none' &&
         style.opacity !== '0';
};

export const getNextFocusableElement = (currentElement: HTMLElement): HTMLElement | null => {
  const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  const focusableElements = Array.from(document.querySelectorAll(focusableSelector)) as HTMLElement[];
  const currentIndex = focusableElements.indexOf(currentElement);
  
  return focusableElements[currentIndex + 1] || focusableElements[0] || null;
};

export const getPreviousFocusableElement = (currentElement: HTMLElement): HTMLElement | null => {
  const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  const focusableElements = Array.from(document.querySelectorAll(focusableSelector)) as HTMLElement[];
  const currentIndex = focusableElements.indexOf(currentElement);
  
  return focusableElements[currentIndex - 1] || focusableElements[focusableElements.length - 1] || null;
};
