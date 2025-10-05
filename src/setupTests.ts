import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

// Polyfills for Node.js environment
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as any;

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock scrollTo
Object.defineProperty(window, 'scrollTo', {
  writable: true,
  value: jest.fn(),
});

// Mock getBoundingClientRect
Element.prototype.getBoundingClientRect = jest.fn(() => ({
  width: 120,
  height: 120,
  top: 0,
  left: 0,
  bottom: 0,
  right: 0,
  x: 0,
  y: 0,
  toJSON: jest.fn(),
}));

// Mock GSAP
jest.mock('gsap', () => ({
  gsap: {
    fromTo: jest.fn(),
    to: jest.fn(),
    from: jest.fn(),
    set: jest.fn(),
    timeline: jest.fn(() => ({
      to: jest.fn(),
      from: jest.fn(),
      fromTo: jest.fn(),
      set: jest.fn(),
      add: jest.fn(),
      play: jest.fn(),
      pause: jest.fn(),
      reverse: jest.fn(),
      restart: jest.fn(),
      kill: jest.fn(),
    })),
    registerPlugin: jest.fn(),
    ScrollTrigger: {
      create: jest.fn(),
      refresh: jest.fn(),
      getAll: jest.fn(() => []),
      killAll: jest.fn(),
    },
  },
  ScrollTrigger: {
    create: jest.fn(),
    refresh: jest.fn(),
    getAll: jest.fn(() => []),
    killAll: jest.fn(),
  },
}));

// Mock Three.js
jest.mock('three', () => ({
  Vector3: jest.fn(() => ({ x: 0, y: 0, z: 0 })),
  Color: jest.fn(() => ({ r: 0, g: 0, b: 0 })),
  Group: jest.fn(),
  Mesh: jest.fn(),
  Scene: jest.fn(),
  Camera: jest.fn(),
  WebGLRenderer: jest.fn(() => ({
    setSize: jest.fn(),
    render: jest.fn(),
    domElement: document.createElement('canvas'),
  })),
  PerspectiveCamera: jest.fn(),
  OrbitControls: jest.fn(),
}));

// Mock @react-three/fiber
jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => <div data-testid="canvas">{children}</div>,
  useFrame: jest.fn(),
  useThree: jest.fn(() => ({
    camera: {},
    scene: {},
    gl: { domElement: document.createElement('canvas') },
  })),
}));

// Mock @react-three/drei
jest.mock('@react-three/drei', () => ({
  OrbitControls: ({ children }: { children: React.ReactNode }) => <div data-testid="orbit-controls">{children}</div>,
  Text: ({ children }: { children: React.ReactNode }) => <div data-testid="text">{children}</div>,
  Sphere: ({ children }: { children: React.ReactNode }) => <div data-testid="sphere">{children}</div>,
  Box: ({ children }: { children: React.ReactNode }) => <div data-testid="box">{children}</div>,
  Line: ({ children }: { children: React.ReactNode }) => <div data-testid="line">{children}</div>,
  useTexture: jest.fn(),
  Environment: ({ children }: { children: React.ReactNode }) => <div data-testid="environment">{children}</div>,
  Stars: ({ children }: { children: React.ReactNode }) => <div data-testid="stars">{children}</div>,
  Sky: ({ children }: { children: React.ReactNode }) => <div data-testid="sky">{children}</div>,
  Cloud: ({ children }: { children: React.ReactNode }) => <div data-testid="cloud">{children}</div>,
}));

// Mock smooth-scrollbar
jest.mock('smooth-scrollbar', () => ({
  default: {
    init: jest.fn(() => ({
      destroy: jest.fn(),
      scrollTo: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      offset: { x: 0, y: 0 },
      limit: { max: { x: 0, y: 1000 } },
    })),
  },
}));

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
    h1: ({ children, ...props }: any) => <h1 {...props}>{children}</h1>,
    p: ({ children, ...props }: any) => <p {...props}>{children}</p>,
  },
}));

// Suppress console warnings in tests
const originalWarn = console.warn;
const originalError = console.error;

beforeAll(() => {
  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };

  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning:') || args[0].includes('Error: Not implemented'))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.warn = originalWarn;
  console.error = originalError;
});
