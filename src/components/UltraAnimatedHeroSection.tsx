import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGSAP, useGSAPAnimation } from '@/hooks/useGSAP';
import { useLocomotiveScroll } from '@/hooks/useLocomotiveScroll';
import { useWeatherStore } from '@/store/useWeatherStore';
import { useAnimationStore } from '@/store/useAnimationStore';
import { gsap } from 'gsap';
import { 
  Cloud, 
  Zap, 
  Shield, 
  BarChart3, 
  Globe, 
  Sparkles,
  ArrowDown,
  Play,
  Database,
  Cpu,
  Wind,
  Droplets,
  Thermometer,
  Gauge
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface UltraAnimatedHeroSectionProps {
  onGetStarted?: () => void;
  onWatchDemo?: () => void;
  className?: string;
}

const UltraAnimatedHeroSection: React.FC<UltraAnimatedHeroSectionProps> = ({
  onGetStarted,
  onWatchDemo,
  className = ''
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);
  const weatherCardRef = useRef<HTMLDivElement>(null);

  const { 
    elementRef: gsapRef,
    fadeIn, 
    slideIn, 
    scaleIn, 
    staggerChildren, 
    parallax,
    hoverAnimation,
    timeline
  } = useGSAPAnimation();

  const { scrollToElement } = useLocomotiveScroll();
  const { weatherData, selectedLocation } = useWeatherStore();
  const { isAnimationsEnabled, globalAnimationConfig, scrollAnimations } = useAnimationStore();

  // Enhanced animations with GSAP
  useGSAP(() => {
    if (!heroRef.current || !isAnimationsEnabled) return;

    const tl = timeline();

    // Main title animation
    if (titleRef.current) {
      tl.fromTo(titleRef.current, 
        { 
          opacity: 0, 
          y: 100, 
          scale: 0.8,
          rotationX: 45
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotationX: 0,
          duration: globalAnimationConfig.duration,
          ease: globalAnimationConfig.ease,
          delay: globalAnimationConfig.delay
        }
      );
    }

    // Subtitle animation
    if (subtitleRef.current) {
      tl.fromTo(subtitleRef.current,
        { opacity: 0, y: 50, x: -50 },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: globalAnimationConfig.duration * 0.8,
          ease: "power2.out"
        },
        "-=0.5"
      );
    }

    // CTA buttons animation
    if (ctaRef.current) {
      tl.fromTo(ctaRef.current.children,
        { opacity: 0, y: 30, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: globalAnimationConfig.duration * 0.6,
          ease: "back.out(1.7)",
          stagger: globalAnimationConfig.stagger
        },
        "-=0.3"
      );
    }

    // Stats animation
    if (statsRef.current) {
      tl.fromTo(statsRef.current.children,
        { opacity: 0, y: 20, scale: 0.8 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: globalAnimationConfig.duration * 0.5,
          ease: "power2.out",
          stagger: globalAnimationConfig.stagger * 0.5
        },
        "-=0.2"
      );
    }

    // Weather card animation
    if (weatherCardRef.current) {
      tl.fromTo(weatherCardRef.current,
        { opacity: 0, x: 100, scale: 0.9 },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: globalAnimationConfig.duration * 0.8,
          ease: "power2.out"
        },
        "-=0.4"
      );
    }

    // Parallax effects
    if (scrollAnimations.parallax) {
      if (particlesRef.current) {
        parallax(0.3, {
          scrollTrigger: {
            trigger: particlesRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
      }
    }

  }, [isAnimationsEnabled, globalAnimationConfig, scrollAnimations]);

  // Particle animations
  useEffect(() => {
    if (!particlesRef.current || !isAnimationsEnabled) return;

    const particles = particlesRef.current.children;
    Array.from(particles).forEach((particle, index) => {
      gsap.to(particle, {
        y: `random(-20, 20)`,
        x: `random(-20, 20)`,
        rotation: `random(-180, 180)`,
        duration: `random(3, 6)`,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: `random(0, 2)`
      });
    });
  }, [isAnimationsEnabled]);

  // Scroll to next section
  const handleScrollDown = () => {
    const nextSection = document.querySelector('#features-section');
    if (nextSection) {
      scrollToElement(nextSection as HTMLElement, 100);
    }
  };

  return (
    <section 
      ref={heroRef}
      className={`relative min-h-screen flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background: `
          radial-gradient(ellipse at top, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
          radial-gradient(ellipse at bottom, rgba(16, 185, 129, 0.1) 0%, transparent 50%),
          linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)
        `
      }}
    >
      {/* Enhanced Animated Background Particles */}
      <div ref={particlesRef} className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 80 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-blue-400 rounded-full opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={`large-${i}`}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`
            }}
          />
        ))}
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={`glow-${i}`}
            className="absolute w-3 h-3 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full opacity-10 blur-sm"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`
            }}
          />
        ))}
      </div>

      {/* Enhanced Floating Icons */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 left-20 text-blue-400 opacity-20"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Cloud size={48} />
        </motion.div>
        
        <motion.div
          className="absolute top-32 right-32 text-cyan-400 opacity-20"
          animate={{
            y: [0, 15, 0],
            rotate: [0, -10, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        >
          <Zap size={40} />
        </motion.div>

        <motion.div
          className="absolute bottom-32 left-32 text-emerald-400 opacity-20"
          animate={{
            y: [0, -10, 0],
            rotate: [0, 5, 0],
            scale: [1, 1.08, 1]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        >
          <Shield size={36} />
        </motion.div>

        <motion.div
          className="absolute bottom-20 right-20 text-purple-400 opacity-20"
          animate={{
            y: [0, 20, 0],
            rotate: [0, -5, 0],
            scale: [1, 1.12, 1]
          }}
          transition={{
            duration: 4.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
        >
          <BarChart3 size={44} />
        </motion.div>

        <motion.div
          className="absolute top-1/2 left-10 text-yellow-400 opacity-15"
          animate={{
            y: [0, -15, 0],
            rotate: [0, 15, 0],
            scale: [1, 1.06, 1]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5
          }}
        >
          <Wind size={32} />
        </motion.div>

        <motion.div
          className="absolute top-1/3 right-10 text-blue-300 opacity-15"
          animate={{
            y: [0, 12, 0],
            rotate: [0, -8, 0],
            scale: [1, 1.04, 1]
          }}
          transition={{
            duration: 5.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2.5
          }}
        >
          <Droplets size={28} />
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            {/* Status Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-8"
            >
              <Badge 
                variant="secondary" 
                className="px-6 py-3 text-sm font-semibold bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 text-blue-100 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span>Live Data Available</span>
                  <Database className="w-4 h-4" />
                </div>
              </Badge>
            </motion.div>

            {/* Main Title */}
            <h1 
              ref={titleRef}
              className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 leading-tight"
            >
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                Ultra Professional
              </span>
              <br />
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Weather Analysis
              </span>
            </h1>

            {/* Subtitle */}
            <p 
              ref={subtitleRef}
              className="text-xl sm:text-2xl text-gray-300 mb-8 leading-relaxed"
            >
              Real-time meteorological data analysis powered by{' '}
              <span className="text-cyan-400 font-semibold">NASA POWER API</span>
              <br />
              <span className="text-lg text-gray-400">
                Predict, analyze, and visualize weather risks with AI-driven insights
              </span>
            </p>

            {/* CTA Buttons */}
            <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center mb-12">
              <Button
                onClick={onGetStarted}
                size="lg"
                className="px-8 py-4 text-lg font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 hover:from-blue-700 hover:via-cyan-700 hover:to-emerald-700 text-white rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 border-0"
              >
                <Play className="w-6 h-6 mr-2" />
                Get Started
              </Button>
              
              <Button
                onClick={onWatchDemo}
                variant="outline"
                size="lg"
                className="px-8 py-4 text-lg font-bold bg-white/10 hover:bg-white/20 border-2 border-white/30 hover:border-white/50 text-white rounded-2xl backdrop-blur-sm transition-all duration-300"
              >
                <Globe className="w-6 h-6 mr-2" />
                Watch Demo
              </Button>
            </div>

            {/* Stats */}
            <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center lg:text-left">
                <div className="text-3xl sm:text-4xl font-bold text-cyan-400 mb-2">98%</div>
                <div className="text-sm text-gray-400">Accuracy Rate</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl sm:text-4xl font-bold text-emerald-400 mb-2">24/7</div>
                <div className="text-sm text-gray-400">Real-time Data</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl sm:text-4xl font-bold text-blue-400 mb-2">81</div>
                <div className="text-sm text-gray-400">Cities Covered</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl sm:text-4xl font-bold text-purple-400 mb-2">5</div>
                <div className="text-sm text-gray-400">Risk Categories</div>
              </div>
            </div>
          </div>

          {/* Right Content - Weather Card */}
          <div ref={weatherCardRef} className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 p-6">
              <div className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <Cloud className="w-12 h-12 text-cyan-400 mr-3" />
                  <div>
                    <h3 className="text-2xl font-bold text-white">{t('weatherDetails')}</h3>
                    <p className="text-gray-300">{selectedLocation || 'Istanbul'}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center">
                    <Thermometer className="w-8 h-8 text-red-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">22°C</div>
                    <div className="text-sm text-gray-400">{t('temperature')}</div>
                  </div>
                  <div className="text-center">
                    <Droplets className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">65%</div>
                    <div className="text-sm text-gray-400">{t('humidity')}</div>
                  </div>
                  <div className="text-center">
                    <Wind className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">12</div>
                    <div className="text-sm text-gray-400">{t('wind')} {t('kmh')}</div>
                  </div>
                  <div className="text-center">
                    <Gauge className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-white">1013</div>
                    <div className="text-sm text-gray-400">{t('pressure')}</div>
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-lg text-gray-300 mb-2">Partly Cloudy</div>
                  <div className="text-sm text-gray-400">Last updated: 2 min ago</div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 cursor-pointer"
          onClick={handleScrollDown}
          animate={{
            y: [0, 10, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <div className="flex flex-col items-center text-white/60 hover:text-white transition-colors duration-300">
            <span className="text-sm mb-2">Scroll to explore</span>
            <ArrowDown className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Enhanced Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-slate-900/50 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 via-transparent to-cyan-900/20 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-purple-900/10 to-transparent pointer-events-none" />
    </section>
  );
};

export default UltraAnimatedHeroSection;
