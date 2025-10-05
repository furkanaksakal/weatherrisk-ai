import { useEffect, useRef, useState } from 'react';
import LocomotiveScroll from 'locomotive-scroll';

export interface LocomotiveScrollOptions {
  el?: HTMLElement | string;
  wrapper?: HTMLElement | string;
  smooth?: boolean;
  direction?: 'horizontal' | 'vertical';
  gestureDirection?: 'vertical' | 'horizontal' | 'both';
  multiplier?: number;
  firefoxMultiplier?: number;
  touchMultiplier?: number;
  scrollbarContainer?: HTMLElement | string;
  dragClass?: string;
  scrollingClass?: string;
  smoothClass?: string;
  initClass?: string;
  getDirection?: boolean;
  getSpeed?: boolean;
  class?: string;
  scrollFromAnywhere?: boolean;
  reloadOnContextChange?: boolean;
  resetNativeScroll?: boolean;
  tablet?: {
    smooth?: boolean;
    direction?: 'horizontal' | 'vertical';
    gestureDirection?: 'vertical' | 'horizontal' | 'both';
    breakpoint?: number;
  };
  smartphone?: {
    smooth?: boolean;
    direction?: 'horizontal' | 'vertical';
    gestureDirection?: 'vertical' | 'horizontal' | 'both';
  };
  scrollbar?: {
    el?: HTMLElement | string;
    track?: HTMLElement | string;
    thumb?: HTMLElement | string;
    drag?: HTMLElement | string;
    hide?: boolean;
    color?: string;
    opacity?: number;
    class?: string;
    speed?: number;
  };
  lenis?: {
    duration?: number;
    easing?: (t: number) => number;
    direction?: 'vertical' | 'horizontal';
    gestureDirection?: 'vertical' | 'horizontal' | 'both';
    smooth?: boolean;
    mouseMultiplier?: number;
    smoothTouch?: boolean;
    touchMultiplier?: number;
    infinite?: boolean;
  };
}

export const useLocomotiveScroll = (options: LocomotiveScrollOptions = {}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const locomotiveScrollRef = useRef<LocomotiveScroll | null>(null);
  const [isReady, setIsReady] = useState(false);

  const defaultOptions: LocomotiveScrollOptions = {
    el: scrollRef.current,
    smooth: true,
    direction: 'vertical',
    gestureDirection: 'vertical',
    multiplier: 1,
    firefoxMultiplier: 50,
    touchMultiplier: 2,
    scrollbarContainer: false,
    dragClass: 'is-dragging',
    scrollingClass: 'is-scrolling',
    smoothClass: 'is-smooth',
    initClass: 'has-scroll-init',
    getDirection: true,
    getSpeed: true,
    class: 'has-scroll-smooth',
    scrollFromAnywhere: false,
    reloadOnContextChange: true,
    resetNativeScroll: true,
    tablet: {
      smooth: true,
      direction: 'vertical',
      gestureDirection: 'vertical',
      breakpoint: 1024
    },
    smartphone: {
      smooth: true,
      direction: 'vertical',
      gestureDirection: 'vertical'
    },
    scrollbar: {
      hide: false,
      color: '#0a0a0a',
      opacity: 0.5,
      speed: 1
    },
    ...options
  };

  useEffect(() => {
    if (!scrollRef.current) return;

    // Initialize Locomotive Scroll
    locomotiveScrollRef.current = new LocomotiveScroll({
      ...defaultOptions,
      el: scrollRef.current
    });

    // Wait for scroll to be ready
    locomotiveScrollRef.current.on('ready', () => {
      setIsReady(true);
    });

    // Cleanup
    return () => {
      if (locomotiveScrollRef.current) {
        locomotiveScrollRef.current.destroy();
        locomotiveScrollRef.current = null;
      }
    };
  }, []);

  // Scroll to element
  const scrollTo = (target: string | HTMLElement | number, options: any = {}) => {
    if (!locomotiveScrollRef.current) return;
    
    const scrollOptions = {
      offset: 0,
      duration: 1000,
      easing: [0.25, 0.0, 0.35, 1.0],
      ...options
    };

    locomotiveScrollRef.current.scrollTo(target, scrollOptions);
  };

  // Scroll to top
  const scrollToTop = (options: any = {}) => {
    scrollTo(0, options);
  };

  // Scroll to bottom
  const scrollToBottom = (options: any = {}) => {
    if (!locomotiveScrollRef.current) return;
    const maxScroll = locomotiveScrollRef.current.limit.max.y;
    scrollTo(maxScroll, options);
  };

  // Update scroll
  const update = () => {
    if (!locomotiveScrollRef.current) return;
    locomotiveScrollRef.current.update();
  };

  // Start scroll
  const start = () => {
    if (!locomotiveScrollRef.current) return;
    locomotiveScrollRef.current.start();
  };

  // Stop scroll
  const stop = () => {
    if (!locomotiveScrollRef.current) return;
    locomotiveScrollRef.current.stop();
  };

  // Get scroll position
  const getScrollPosition = () => {
    if (!locomotiveScrollRef.current) return { x: 0, y: 0 };
    return locomotiveScrollRef.current.scroll;
  };

  // Set scroll position
  const setScrollPosition = (x: number, y: number) => {
    if (!locomotiveScrollRef.current) return;
    locomotiveScrollRef.current.scrollTo(x, y);
  };

  // Add event listener
  const on = (event: string, callback: Function) => {
    if (!locomotiveScrollRef.current) return;
    locomotiveScrollRef.current.on(event, callback);
  };

  // Remove event listener
  const off = (event: string, callback: Function) => {
    if (!locomotiveScrollRef.current) return;
    locomotiveScrollRef.current.off(event, callback);
  };

  // Refresh scroll
  const refresh = () => {
    if (!locomotiveScrollRef.current) return;
    locomotiveScrollRef.current.update();
  };

  return {
    scrollRef,
    locomotiveScroll: locomotiveScrollRef.current,
    isReady,
    scrollTo,
    scrollToTop,
    scrollToBottom,
    update,
    start,
    stop,
    getScrollPosition,
    setScrollPosition,
    on,
    off,
    refresh
  };
};
