// ***********************************************************
// This example support/e2e.ts is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands';

// Alternatively you can use CommonJS syntax:
// require('./commands')

// Hide fetch/XHR requests from command log
Cypress.on('window:before:load', (win) => {
  // Mock fetch for API calls
  cy.stub(win, 'fetch').callsFake((url) => {
    if (url.includes('power.larc.nasa.gov')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [32.8597, 39.9334, 0]
          },
          properties: {
            parameter: {
              T2M: {
                '2024010100': 15.5,
                '2024010101': 15.2,
                '2024010102': 14.8
              },
              RH2M: {
                '2024010100': 65,
                '2024010101': 67,
                '2024010102': 69
              },
              WS2M: {
                '2024010100': 3.2,
                '2024010101': 3.5,
                '2024010102': 3.8
              },
              PRECTOTCORR: {
                '2024010100': 0,
                '2024010101': 0,
                '2024010102': 0
              }
            }
          }
        })
      });
    }
    return Promise.reject(new Error('Unhandled fetch request'));
  });
});

// Global error handling
Cypress.on('uncaught:exception', (err, runnable) => {
  // Prevent Cypress from failing the test on uncaught exceptions
  // that are not related to the application under test
  if (err.message.includes('ResizeObserver loop limit exceeded')) {
    return false;
  }
  if (err.message.includes('Non-Error promise rejection')) {
    return false;
  }
  return true;
});

// Custom viewport sizes
Cypress.Commands.add('setViewport', (size: 'mobile' | 'tablet' | 'desktop') => {
  const sizes = {
    mobile: { width: 375, height: 667 },
    tablet: { width: 768, height: 1024 },
    desktop: { width: 1280, height: 720 }
  };
  
  cy.viewport(sizes[size].width, sizes[size].height);
});

// Wait for animations to complete
Cypress.Commands.add('waitForAnimations', () => {
  cy.get('body').should('be.visible');
  cy.wait(1000); // Wait for GSAP animations
});

// Mock geolocation
Cypress.Commands.add('mockGeolocation', (latitude: number, longitude: number) => {
  cy.window().then((win) => {
    cy.stub(win.navigator.geolocation, 'getCurrentPosition').callsFake((success) => {
      success({
        coords: {
          latitude,
          longitude,
          accuracy: 20,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null
        },
        timestamp: Date.now()
      });
    });
  });
});

// Custom assertion for weather data
Cypress.Commands.add('shouldHaveWeatherData', () => {
  cy.get('[data-testid="weather-data"]').should('be.visible');
  cy.get('[data-testid="temperature"]').should('contain.text', '°C');
  cy.get('[data-testid="humidity"]').should('contain.text', '%');
  cy.get('[data-testid="wind-speed"]').should('contain.text', 'km/h');
});

// Custom command for testing 3D interactions
Cypress.Commands.add('interactWith3DMap', () => {
  cy.get('[data-testid="canvas"]').should('be.visible');
  cy.get('[data-testid="canvas"]').trigger('mousedown', { which: 1 });
  cy.get('[data-testid="canvas"]').trigger('mousemove', { clientX: 100, clientY: 100 });
  cy.get('[data-testid="canvas"]').trigger('mouseup');
});

declare global {
  namespace Cypress {
    interface Chainable {
      setViewport(size: 'mobile' | 'tablet' | 'desktop'): Chainable<void>;
      waitForAnimations(): Chainable<void>;
      mockGeolocation(latitude: number, longitude: number): Chainable<void>;
      shouldHaveWeatherData(): Chainable<void>;
      interactWith3DMap(): Chainable<void>;
    }
  }
}
