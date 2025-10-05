describe('Weather Risk Analysis Application', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.waitForAnimations();
  });

  describe('Homepage', () => {
    it('should display the main hero section', () => {
      cy.get('[data-testid="hero-section"]').should('be.visible');
      cy.get('h1').should('contain.text', 'Advanced Weather Risk Analysis');
      cy.get('[data-testid="get-started-button"]').should('be.visible');
    });

    it('should have working navigation', () => {
      cy.get('[data-testid="navigation"]').should('be.visible');
      cy.get('[data-testid="nav-single-location"]').click();
      cy.url().should('include', '#single');
    });

    it('should be responsive', () => {
      cy.testResponsive();
    });

    it('should be accessible', () => {
      cy.testAccessibility();
    });

    it('should load within performance budget', () => {
      cy.testPerformance();
    });
  });

  describe('Single Location Analysis', () => {
    beforeEach(() => {
      cy.get('[data-testid="nav-single-location"]').click();
    });

    it('should allow city selection', () => {
      cy.selectCity('Ankara');
      cy.get('[data-testid="selected-city"]').should('contain.text', 'Ankara');
    });

    it('should allow date selection', () => {
      cy.setDate('2024-01-15');
      cy.get('[data-testid="selected-date"]').should('contain.text', '2024-01-15');
    });

    it('should run weather analysis', () => {
      cy.selectCity('Ankara');
      cy.setDate('2024-01-15');
      cy.runAnalysis();
      cy.shouldHaveWeatherData();
      cy.shouldShowRiskCards();
      cy.shouldShowCharts();
    });

    it('should display risk analysis results', () => {
      cy.selectCity('Ankara');
      cy.runAnalysis();
      
      cy.get('[data-testid="risk-analysis"]').should('be.visible');
      cy.get('[data-testid="risk-explanation"]').should('be.visible');
      cy.get('[data-testid="confidence-score"]').should('be.visible');
    });

    it('should show loading states during analysis', () => {
      cy.selectCity('Ankara');
      cy.get('[data-testid="analyze-button"]').click();
      cy.get('[data-testid="loading-spinner"]').should('be.visible');
    });
  });

  describe('Multi-Location Analysis', () => {
    beforeEach(() => {
      cy.get('[data-testid="nav-multi-location"]').click();
    });

    it('should allow multiple city selection', () => {
      cy.get('[data-testid="city-selector"]').click();
      cy.get('[data-testid="city-option-Ankara"]').click();
      cy.get('[data-testid="city-option-Istanbul"]').click();
      cy.get('[data-testid="city-option-Izmir"]').click();
      
      cy.get('[data-testid="selected-cities"]').should('contain.text', 'Ankara');
      cy.get('[data-testid="selected-cities"]').should('contain.text', 'Istanbul');
      cy.get('[data-testid="selected-cities"]').should('contain.text', 'Izmir');
    });

    it('should run multi-location analysis', () => {
      cy.get('[data-testid="city-selector"]').click();
      cy.get('[data-testid="city-option-Ankara"]').click();
      cy.get('[data-testid="city-option-Istanbul"]').click();
      cy.get('[data-testid="analyze-all-button"]').click();
      
      cy.get('[data-testid="multi-location-results"]', { timeout: 15000 }).should('be.visible');
    });
  });

  describe('3D Map Visualization', () => {
    beforeEach(() => {
      cy.get('[data-testid="nav-3d-map"]').click();
    });

    it('should display 3D map', () => {
      cy.shouldShow3DMap();
    });

    it('should allow 3D map interaction', () => {
      cy.interactWith3DMap();
    });

    it('should show city data points on map', () => {
      cy.get('[data-testid="city-data-points"]').should('be.visible');
    });

    it('should allow city selection from map', () => {
      cy.get('[data-testid="city-data-point"]').first().click();
      cy.get('[data-testid="selected-city-info"]').should('be.visible');
    });
  });

  describe('Region Comparison', () => {
    beforeEach(() => {
      cy.get('[data-testid="nav-region-comparison"]').click();
    });

    it('should display comparison charts', () => {
      cy.shouldShowCharts();
    });

    it('should allow region selection', () => {
      cy.get('[data-testid="region-selector"]').click();
      cy.get('[data-testid="region-option-Marmara"]').click();
      cy.get('[data-testid="selected-region"]').should('contain.text', 'Marmara');
    });
  });

  describe('Real-time Dashboard', () => {
    beforeEach(() => {
      cy.get('[data-testid="nav-dashboard"]').click();
    });

    it('should display live data dashboard', () => {
      cy.get('[data-testid="dashboard"]').should('be.visible');
      cy.get('[data-testid="live-indicator"]').should('be.visible');
    });

    it('should show real-time updates', () => {
      cy.get('[data-testid="last-updated"]').should('be.visible');
      cy.wait(5000); // Wait for potential updates
      cy.get('[data-testid="last-updated"]').should('not.have.text', '');
    });
  });

  describe('NASA API Integration', () => {
    beforeEach(() => {
      cy.get('[data-testid="nav-nasa-test"]').click();
    });

    it('should test NASA API connection', () => {
      cy.get('[data-testid="nasa-test-button"]').click();
      cy.get('[data-testid="nasa-test-result"]', { timeout: 10000 }).should('be.visible');
      cy.get('[data-testid="nasa-test-status"]').should('contain.text', 'Success');
    });

    it('should display NASA data parameters', () => {
      cy.get('[data-testid="nasa-parameters"]').should('be.visible');
      cy.get('[data-testid="parameter-T2M"]').should('be.visible');
      cy.get('[data-testid="parameter-RH2M"]').should('be.visible');
      cy.get('[data-testid="parameter-WS2M"]').should('be.visible');
    });
  });

  describe('Language Support', () => {
    it('should switch between languages', () => {
      cy.get('[data-testid="language-selector"]').click();
      cy.get('[data-testid="language-option-tr"]').click();
      cy.get('h1').should('contain.text', 'Gelişmiş Hava Durumu');
      
      cy.get('[data-testid="language-selector"]').click();
      cy.get('[data-testid="language-option-en"]').click();
      cy.get('h1').should('contain.text', 'Advanced Weather');
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', () => {
      // Mock API error
      cy.intercept('GET', '**/power.larc.nasa.gov/**', { statusCode: 500 }).as('apiError');
      
      cy.selectCity('Ankara');
      cy.runAnalysis();
      
      cy.wait('@apiError');
      cy.get('[data-testid="error-message"]').should('be.visible');
      cy.get('[data-testid="fallback-data-notice"]').should('be.visible');
    });

    it('should handle network connectivity issues', () => {
      cy.intercept('GET', '**/power.larc.nasa.gov/**', { forceNetworkError: true }).as('networkError');
      
      cy.selectCity('Ankara');
      cy.runAnalysis();
      
      cy.wait('@networkError');
      cy.get('[data-testid="offline-message"]').should('be.visible');
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard navigable', () => {
      cy.get('body').tab();
      cy.focused().should('be.visible');
      
      cy.focused().tab();
      cy.focused().should('be.visible');
    });

    it('should have proper ARIA labels', () => {
      cy.get('[aria-label]').should('have.length.greaterThan', 0);
      cy.get('[role="button"]').should('have.attr', 'aria-label');
    });

    it('should support screen readers', () => {
      cy.get('[data-testid="screen-reader-text"]').should('be.visible');
    });
  });

  describe('Performance', () => {
    it('should load within 3 seconds', () => {
      cy.visit('/');
      cy.get('[data-testid="main-content"]', { timeout: 3000 }).should('be.visible');
    });

    it('should have good Lighthouse scores', () => {
      cy.lighthouse({
        performance: 90,
        accessibility: 95,
        'best-practices': 90,
        seo: 85
      });
    });
  });
});
