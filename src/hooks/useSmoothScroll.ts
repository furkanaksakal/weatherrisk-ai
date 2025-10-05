import { useEffect, useRef } from 'react';

export interface SmoothScrollOptions {
  damping?: number;
  thumbMinSize?: number;
  renderByPixels?: boolean;
  alwaysShowTracks?: boolean;
  continuousScrolling?: boolean;
  delegateTo?: Document | HTMLElement | null;
  wheelEventTarget?: HTMLElement | null;
  plugins?: {
    [key: string]: any;
  };
}

export const useSmoothScroll = (options: SmoothScrollOptions = {}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const defaultOptions: SmoothScrollOptions = {
    damping: 0.1,
    thumbMinSize: 20,
    renderByPixels: true,
    alwaysShowTracks: false,
    continuousScrolling: true,
    ...options,
  };

  useEffect(() => {
    if (!scrollContainerRef.current) return;

    // Apply smooth scrolling CSS
    scrollContainerRef.current.style.scrollBehavior = 'smooth';
    scrollContainerRef.current.style.overflow = 'auto';

    // Add smooth scroll class for additional styling
    scrollContainerRef.current.classList.add('smooth-scroll');
  }, []);

  // Scroll to element
  const scrollToElement = (element: HTMLElement | string, offset: number = 0) => {
    const targetElement = typeof element === 'string' 
      ? document.querySelector(element) as HTMLElement
      : element;

    if (!targetElement || !scrollContainerRef.current) return;

    const containerRect = scrollContainerRef.current.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();
    const scrollTop = scrollContainerRef.current.scrollTop + targetRect.top - containerRect.top - offset;
    
    scrollContainerRef.current.scrollTo({
      top: scrollTop,
      behavior: 'smooth'
    });
  };

  // Scroll to top
  const scrollToTop = (duration: number = 1000) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Scroll to bottom
  const scrollToBottom = (duration: number = 1000) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: 'smooth'
    });
  };

  // Get scroll position
  const getScrollPosition = () => {
    if (!scrollContainerRef.current) return { x: 0, y: 0 };
    return {
      x: scrollContainerRef.current.scrollLeft,
      y: scrollContainerRef.current.scrollTop
    };
  };

  // Set scroll position
  const setScrollPosition = (x: number, y: number, duration: number = 0) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTo({
      left: x,
      top: y,
      behavior: duration > 0 ? 'smooth' : 'auto'
    });
  };

  // Scroll event listener
  const addScrollListener = (callback: (event: Event) => void) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.addEventListener('scroll', callback);
  };

  // Remove scroll listener
  const removeScrollListener = (callback: (event: Event) => void) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.removeEventListener('scroll', callback);
  };

  return {
    scrollContainerRef,
    scrollToElement,
    scrollToTop,
    scrollToBottom,
    getScrollPosition,
    setScrollPosition,
    addScrollListener,
    removeScrollListener,
  };
};