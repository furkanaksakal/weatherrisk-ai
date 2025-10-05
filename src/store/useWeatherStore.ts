import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export interface WeatherData {
  location: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  description: string;
  timestamp: string;
}

export interface WeatherState {
  // Weather data
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  
  // UI state
  selectedLocation: string;
  isMapVisible: boolean;
  is3DEnabled: boolean;
  
  // Animation state
  isAnimating: boolean;
  animationSpeed: number;
  
  // Actions
  setWeatherData: (data: WeatherData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedLocation: (location: string) => void;
  toggleMapVisibility: () => void;
  toggle3D: () => void;
  setAnimating: (animating: boolean) => void;
  setAnimationSpeed: (speed: number) => void;
  reset: () => void;
}

const initialState = {
  weatherData: null,
  isLoading: false,
  error: null,
  selectedLocation: '',
  isMapVisible: true,
  is3DEnabled: true,
  isAnimating: false,
  animationSpeed: 1,
};

export const useWeatherStore = create<WeatherState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,
        
        setWeatherData: (data: WeatherData) => {
          set({ weatherData: data, error: null }, false, 'setWeatherData');
        },
        
        setLoading: (loading: boolean) => {
          set({ isLoading: loading }, false, 'setLoading');
        },
        
        setError: (error: string | null) => {
          set({ error, isLoading: false }, false, 'setError');
        },
        
        setSelectedLocation: (location: string) => {
          set({ selectedLocation: location }, false, 'setSelectedLocation');
        },
        
        toggleMapVisibility: () => {
          set((state) => ({ isMapVisible: !state.isMapVisible }), false, 'toggleMapVisibility');
        },
        
        toggle3D: () => {
          set((state) => ({ is3DEnabled: !state.is3DEnabled }), false, 'toggle3D');
        },
        
        setAnimating: (animating: boolean) => {
          set({ isAnimating: animating }, false, 'setAnimating');
        },
        
        setAnimationSpeed: (speed: number) => {
          set({ animationSpeed: Math.max(0.1, Math.min(3, speed)) }, false, 'setAnimationSpeed');
        },
        
        reset: () => {
          set(initialState, false, 'reset');
        },
      }),
      {
        name: 'weather-store',
        partialize: (state) => ({
          selectedLocation: state.selectedLocation,
          isMapVisible: state.isMapVisible,
          is3DEnabled: state.is3DEnabled,
          animationSpeed: state.animationSpeed,
        }),
      }
    ),
    {
      name: 'weather-store',
    }
  )
);

// Selectors
export const useWeatherData = () => useWeatherStore((state) => state.weatherData);
export const useIsLoading = () => useWeatherStore((state) => state.isLoading);
export const useError = () => useWeatherStore((state) => state.error);
export const useSelectedLocation = () => useWeatherStore((state) => state.selectedLocation);
export const useMapVisibility = () => useWeatherStore((state) => state.isMapVisible);
export const use3DEnabled = () => useWeatherStore((state) => state.is3DEnabled);
export const useAnimationState = () => useWeatherStore((state) => ({
  isAnimating: state.isAnimating,
  animationSpeed: state.animationSpeed,
}));
