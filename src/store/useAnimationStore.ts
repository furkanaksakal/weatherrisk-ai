import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface AnimationConfig {
  duration: number;
  delay: number;
  ease: string;
  stagger: number;
}

export interface AnimationState {
  // Animation settings
  globalAnimationConfig: AnimationConfig;
  isAnimationsEnabled: boolean;
  reducedMotion: boolean;
  
  // Scroll animations
  scrollAnimations: {
    fadeIn: boolean;
    slideIn: boolean;
    parallax: boolean;
    stagger: boolean;
  };
  
  // Hover animations
  hoverAnimations: {
    scale: boolean;
    glow: boolean;
    rotate: boolean;
  };
  
  // Page transitions
  pageTransitions: {
    enabled: boolean;
    duration: number;
    type: 'fade' | 'slide' | 'scale';
  };
  
  // Actions
  setGlobalConfig: (config: Partial<AnimationConfig>) => void;
  toggleAnimations: () => void;
  setReducedMotion: (reduced: boolean) => void;
  updateScrollAnimations: (animations: Partial<AnimationState['scrollAnimations']>) => void;
  updateHoverAnimations: (animations: Partial<AnimationState['hoverAnimations']>) => void;
  updatePageTransitions: (transitions: Partial<AnimationState['pageTransitions']>) => void;
  reset: () => void;
}

const initialState: AnimationState = {
  globalAnimationConfig: {
    duration: 1,
    delay: 0,
    ease: 'power2.out',
    stagger: 0.1,
  },
  isAnimationsEnabled: true,
  reducedMotion: false,
  scrollAnimations: {
    fadeIn: true,
    slideIn: true,
    parallax: true,
    stagger: true,
  },
  hoverAnimations: {
    scale: true,
    glow: true,
    rotate: false,
  },
  pageTransitions: {
    enabled: true,
    duration: 0.5,
    type: 'fade',
  },
};

export const useAnimationStore = create<AnimationState>()(
  devtools(
    (set, get) => ({
      ...initialState,
      
      setGlobalConfig: (config: Partial<AnimationConfig>) => {
        set((state) => ({
          globalAnimationConfig: { ...state.globalAnimationConfig, ...config }
        }), false, 'setGlobalConfig');
      },
      
      toggleAnimations: () => {
        set((state) => ({ isAnimationsEnabled: !state.isAnimationsEnabled }), false, 'toggleAnimations');
      },
      
      setReducedMotion: (reduced: boolean) => {
        set({ reducedMotion: reduced }, false, 'setReducedMotion');
      },
      
      updateScrollAnimations: (animations: Partial<AnimationState['scrollAnimations']>) => {
        set((state) => ({
          scrollAnimations: { ...state.scrollAnimations, ...animations }
        }), false, 'updateScrollAnimations');
      },
      
      updateHoverAnimations: (animations: Partial<AnimationState['hoverAnimations']>) => {
        set((state) => ({
          hoverAnimations: { ...state.hoverAnimations, ...animations }
        }), false, 'updateHoverAnimations');
      },
      
      updatePageTransitions: (transitions: Partial<AnimationState['pageTransitions']>) => {
        set((state) => ({
          pageTransitions: { ...state.pageTransitions, ...transitions }
        }), false, 'updatePageTransitions');
      },
      
      reset: () => {
        set(initialState, false, 'reset');
      },
    }),
    {
      name: 'animation-store',
    }
  )
);

// Selectors
export const useGlobalAnimationConfig = () => useAnimationStore((state) => state.globalAnimationConfig);
export const useIsAnimationsEnabled = () => useAnimationStore((state) => state.isAnimationsEnabled);
export const useReducedMotion = () => useAnimationStore((state) => state.reducedMotion);
export const useScrollAnimations = () => useAnimationStore((state) => state.scrollAnimations);
export const useHoverAnimations = () => useAnimationStore((state) => state.hoverAnimations);
export const usePageTransitions = () => useAnimationStore((state) => state.pageTransitions);
