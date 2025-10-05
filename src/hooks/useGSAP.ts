import { useLayoutEffect, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface GSAPAnimationOptions {
  duration?: number;
  delay?: number;
  ease?: string;
  stagger?: number;
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  scrollTrigger?: ScrollTrigger.StaticVars;
}

export const useGSAP = (callback: () => void, dependencies: React.DependencyList = []) => {
  useLayoutEffect(() => {
    callback();
    return () => {
      // Clean up GSAP animations and ScrollTriggers on unmount
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      gsap.globalTimeline.clear();
    };
  }, dependencies);
};

// Enhanced GSAP hooks for common animations
export const useGSAPAnimation = () => {
  const elementRef = useRef<HTMLElement>(null);

  const fadeIn = (options: GSAPAnimationOptions = {}) => {
    if (!elementRef.current) return;
    
    const {
      duration = 1,
      delay = 0,
      ease = "power2.out",
      from = { opacity: 0, y: 30 },
      to = { opacity: 1, y: 0 },
      scrollTrigger
    } = options;

    const animation = gsap.fromTo(elementRef.current, from, {
      ...to,
      duration,
      delay,
      ease,
      scrollTrigger: scrollTrigger ? {
        trigger: elementRef.current,
        ...scrollTrigger
      } : undefined
    });

    return animation;
  };

  const slideIn = (direction: 'left' | 'right' | 'up' | 'down' = 'up', options: GSAPAnimationOptions = {}) => {
    if (!elementRef.current) return;

    const directionMap = {
      left: { x: -100, y: 0 },
      right: { x: 100, y: 0 },
      up: { x: 0, y: -100 },
      down: { x: 0, y: 100 }
    };

    const {
      duration = 1,
      delay = 0,
      ease = "power2.out",
      stagger = 0.1,
      scrollTrigger
    } = options;

    const from = { ...directionMap[direction], opacity: 0 };
    const to = { x: 0, y: 0, opacity: 1 };

    const animation = gsap.fromTo(elementRef.current, from, {
      ...to,
      duration,
      delay,
      ease,
      stagger,
      scrollTrigger: scrollTrigger ? {
        trigger: elementRef.current,
        ...scrollTrigger
      } : undefined
    });

    return animation;
  };

  const scaleIn = (options: GSAPAnimationOptions = {}) => {
    if (!elementRef.current) return;

    const {
      duration = 0.8,
      delay = 0,
      ease = "back.out(1.7)",
      from = { scale: 0, opacity: 0 },
      to = { scale: 1, opacity: 1 },
      scrollTrigger
    } = options;

    const animation = gsap.fromTo(elementRef.current, from, {
      ...to,
      duration,
      delay,
      ease,
      scrollTrigger: scrollTrigger ? {
        trigger: elementRef.current,
        ...scrollTrigger
      } : undefined
    });

    return animation;
  };

  const parallax = (speed: number = 0.5, options: GSAPAnimationOptions = {}) => {
    if (!elementRef.current) return;

    const {
      scrollTrigger = {
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    } = options;

    const animation = gsap.to(elementRef.current, {
      y: -100 * speed,
      ease: "none",
      scrollTrigger: {
        trigger: elementRef.current,
        ...scrollTrigger
      }
    });

    return animation;
  };

  const staggerChildren = (options: GSAPAnimationOptions = {}) => {
    if (!elementRef.current) return;

    const {
      duration = 0.6,
      delay = 0,
      ease = "power2.out",
      stagger = 0.1,
      from = { opacity: 0, y: 30 },
      to = { opacity: 1, y: 0 },
      scrollTrigger
    } = options;

    const children = elementRef.current.children;
    const animation = gsap.fromTo(children, from, {
      ...to,
      duration,
      delay,
      ease,
      stagger,
      scrollTrigger: scrollTrigger ? {
        trigger: elementRef.current,
        ...scrollTrigger
      } : undefined
    });

    return animation;
  };

  const hoverAnimation = (hoverScale: number = 1.05, options: GSAPAnimationOptions = {}) => {
    if (!elementRef.current) return;

    const {
      duration = 0.3,
      ease = "power2.out"
    } = options;

    const hoverIn = gsap.to(elementRef.current, {
      scale: hoverScale,
      duration,
      ease
    });

    const hoverOut = gsap.to(elementRef.current, {
      scale: 1,
      duration,
      ease
    });

    return { hoverIn, hoverOut };
  };

  const timeline = () => {
    return gsap.timeline();
  };

  const kill = () => {
    if (elementRef.current) {
      gsap.killTweensOf(elementRef.current);
    }
  };

  return {
    elementRef,
    fadeIn,
    slideIn,
    scaleIn,
    parallax,
    staggerChildren,
    hoverAnimation,
    timeline,
    kill
  };
};

// ScrollTrigger utilities
export const useScrollTrigger = () => {
  const createScrollTrigger = (config: ScrollTrigger.StaticVars) => {
    return ScrollTrigger.create(config);
  };

  const refreshScrollTrigger = () => {
    ScrollTrigger.refresh();
  };

  const killScrollTrigger = (id?: string) => {
    if (id) {
      ScrollTrigger.getById(id)?.kill();
    } else {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    }
  };

  const scrollTo = (target: string | number, options: gsap.TweenVars = {}) => {
    return gsap.to(window, {
      duration: 1,
      scrollTo: { y: target, autoKill: false },
      ease: "power2.inOut",
      ...options
    });
  };

  return {
    createScrollTrigger,
    refreshScrollTrigger,
    killScrollTrigger,
    scrollTo
  };
};