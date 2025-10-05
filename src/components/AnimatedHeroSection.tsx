import React, { useRef, useEffect } from 'react';
import { useGSAP } from '@/hooks/useGSAP';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { motion } from 'framer-motion';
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
  Cpu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface AnimatedHeroSectionProps {
  onGetStarted?: () => void;
  onWatchDemo?: () => void;
  className?: string;
}

const AnimatedHeroSection: React.FC<AnimatedHeroSectionProps> = ({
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

  const { 
    fadeIn, 
    slideIn, 
    scaleIn, 
    staggerIn, 
    parallax,
    hoverAnimation 
  } = useGSAP();

  const { scrollToElement } = useSmoothScroll();

  // Animasyonları başlat
  useEffect(() => {
    if (!heroRef.current) return;

    // Ana başlık animasyonu
    if (titleRef.current) {
      gsap.fromTo(titleRef.current, 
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
          duration: 1.2,
          ease: "power3.out",
          delay: 0.2
        }
      );
    }

    // Alt başlık animasyonu
    if (subtitleRef.current) {
      gsap.fromTo(subtitleRef.current,
        { opacity: 0, y: 50, x: -50 },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: 1,
          ease: "power2.out",
          delay: 0.6
        }
      );
    }

    // CTA butonları animasyonu
    if (ctaRef.current) {
      gsap.fromTo(ctaRef.current.children,
        { opacity: 0, y: 30, scale: 0.9 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          ease: "back.out(1.7)",
          stagger: 0.2,
          delay: 1
        }
      );
    }

    // İstatistikler animasyonu
    if (statsRef.current) {
      gsap.fromTo(statsRef.current.children,
        { opacity: 0, y: 20, scale: 0.8 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.1,
          delay: 1.4
        }
      );
    }

    // Parçacık animasyonları
    if (particlesRef.current) {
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
    }

    // Hover animasyonları
    if (ctaRef.current) {
      const buttons = ctaRef.current.querySelectorAll('button');
      buttons.forEach(button => {
        hoverAnimation(1.05, 0.3);
      });
    }

  }, []);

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
      {/* Animated Background Particles */}
      <div ref={particlesRef} className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 50 }).map((_, i) => (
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
        {Array.from({ length: 20 }).map((_, i) => (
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
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 left-20 text-blue-400 opacity-20"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 10, 0]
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
            rotate: [0, -10, 0]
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
            rotate: [0, 5, 0]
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
            rotate: [0, -5, 0]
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
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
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
          className="text-5xl sm:text-6xl lg:text-8xl font-black mb-6 leading-tight"
        >
          <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            Advanced Weather
          </span>
          <br />
          <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Risk Analysis
          </span>
        </h1>

        {/* Subtitle */}
        <p 
          ref={subtitleRef}
          className="text-xl sm:text-2xl lg:text-3xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed"
        >
          Real-time meteorological data analysis powered by{' '}
          <span className="text-cyan-400 font-semibold">NASA POWER API</span>
          <br />
          <span className="text-lg text-gray-400">
            Predict, analyze, and visualize weather risks with AI-driven insights
          </span>
        </p>

        {/* CTA Buttons */}
        <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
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
        <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-cyan-400 mb-2">98%</div>
            <div className="text-sm text-gray-400">Accuracy Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-emerald-400 mb-2">24/7</div>
            <div className="text-sm text-gray-400">Real-time Data</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-blue-400 mb-2">81</div>
            <div className="text-sm text-gray-400">Cities Covered</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-purple-400 mb-2">5</div>
            <div className="text-sm text-gray-400">Risk Categories</div>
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

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-slate-900/50 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 via-transparent to-cyan-900/20 pointer-events-none" />
    </section>
  );
};

export default AnimatedHeroSection;
