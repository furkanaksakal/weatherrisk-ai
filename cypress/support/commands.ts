/// <reference types="cypress" />

// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Custom command for login
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.session([email, password], () => {
    cy.visit('/login');
    cy.get('[data-testid="email-input"]').type(email);
    cy.get('[data-testid="password-input"]').type(password);
    cy.get('[data-testid="login-button"]').click();
    cy.url().should('not.include', '/login');
  });
});

// Custom command for selecting a city
Cypress.Commands.add('selectCity', (cityName: string) => {
  cy.get('[data-testid="city-selector"]').click();
  cy.get(`[data-testid="city-option-${cityName}"]`).click();
});

// Custom command for setting date
Cypress.Commands.add('setDate', (date: string) => {
  cy.get('[data-testid="date-picker"]').click();
  cy.get(`[data-testid="date-${date}"]`).click();
});

// Custom command for running weather analysis
Cypress.Commands.add('runAnalysis', () => {
  cy.get('[data-testid="analyze-button"]').click();
  cy.get('[data-testid="loading-spinner"]').should('be.visible');
  cy.get('[data-testid="analysis-results"]', { timeout: 10000 }).should('be.visible');
});

// Custom command for testing risk cards
Cypress.Commands.add('shouldShowRiskCards', () => {
  cy.get('[data-testid="risk-cards"]').should('be.visible');
  cy.get('[data-testid="risk-card-veryHot"]').should('be.visible');
  cy.get('[data-testid="risk-card-veryCold"]').should('be.visible');
  cy.get('[data-testid="risk-card-veryWindy"]').should('be.visible');
  cy.get('[data-testid="risk-card-veryWet"]').should('be.visible');
  cy.get('[data-testid="risk-card-veryUncomfortable"]').should('be.visible');
});

// Custom command for testing charts
Cypress.Commands.add('shouldShowCharts', () => {
  cy.get('[data-testid="risk-chart"]').should('be.visible');
  cy.get('[data-testid="trend-chart"]').should('be.visible');
});

// Custom command for testing 3D map
Cypress.Commands.add('shouldShow3DMap', () => {
  cy.get('[data-testid="3d-map"]').should('be.visible');
  cy.get('[data-testid="canvas"]').should('be.visible');
});

// Custom command for testing responsive design
Cypress.Commands.add('testResponsive', () => {
  const viewports = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1280, height: 720 }
  ];

  viewports.forEach(({ name, width, height }) => {
    cy.viewport(width, height);
    cy.get('[data-testid="main-content"]').should('be.visible');
    cy.screenshot(`${name}-layout`);
  });
});

// Custom command for testing accessibility
Cypress.Commands.add('testAccessibility', () => {
  cy.injectAxe();
  cy.checkA11y();
});

// Custom command for testing performance
Cypress.Commands.add('testPerformance', () => {
  cy.window().then((win) => {
    const performance = win.performance;
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    expect(navigation.loadEventEnd - navigation.loadEventStart).to.be.lessThan(3000);
    expect(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart).to.be.lessThan(1000);
  });
});

// Custom command for testing animations
Cypress.Commands.add('testAnimations', () => {
  cy.get('[data-testid="animated-element"]').should('be.visible');
  cy.wait(1000); // Wait for animation to complete
  cy.get('[data-testid="animated-element"]').should('have.class', 'animation-complete');
});

declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      selectCity(cityName: string): Chainable<void>;
      setDate(date: string): Chainable<void>;
      runAnalysis(): Chainable<void>;
      shouldShowRiskCards(): Chainable<void>;
      shouldShowCharts(): Chainable<void>;
      shouldShow3DMap(): Chainable<void>;
      testResponsive(): Chainable<void>;
      testAccessibility(): Chainable<void>;
      testPerformance(): Chainable<void>;
      testAnimations(): Chainable<void>;
    }
  }
}
