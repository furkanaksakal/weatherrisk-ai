import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Html, useTexture } from '@react-three/drei';
import { useScrollAnimations } from '../hooks/useScrollAnimations';
import { useLanguage } from '../hooks/useLanguage';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { MapPin, TrendingUp, AlertTriangle, Zap, Globe, BarChart3 } from 'lucide-react';
import * as THREE from 'three';

// 3D Türkiye haritası komponenti
const TurkeyMap3D: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture('/turkey-map.png');

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <planeGeometry args={[8, 6]} />
      <meshStandardMaterial map={texture} transparent />
    </mesh>
  );
};

// Şehir işaretçisi komponenti
const CityMarker: React.FC<{ 
  position: [number, number, number]; 
  name: string; 
  risk: number;
  onClick: () => void;
}> = ({ position, name, risk, onClick }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.scale.setScalar(hovered ? 1.5 : 1);
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  const getRiskColor = (risk: number) => {
    if (risk < 0.3) return '#00ff88';
    if (risk < 0.6) return '#ffb800';
    return '#ff3366';
  };

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial 
          color={getRiskColor(risk)} 
          emissive={getRiskColor(risk)}
          emissiveIntensity={0.3}
        />
      </mesh>
      {hovered && (
        <Html distanceFactor={10}>
          <div className="bg-black/90 text-white px-3 py-2 rounded-lg text-sm font-medium backdrop-blur-sm">
            {name}
          </div>
        </Html>
      )}
    </group>
  );
};

// Ana 3D sahne
const Scene3D: React.FC<{ onCityClick: (city: string) => void }> = ({ onCityClick }) => {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 0, 10);
  }, [camera]);

  const cities = [
    { name: 'İstanbul', position: [-2, 1, 0.1] as [number, number, number], risk: 0.7 },
    { name: 'Ankara', position: [-1, 0.5, 0.1] as [number, number, number], risk: 0.4 },
    { name: 'İzmir', position: [-2.5, -0.5, 0.1] as [number, number, number], risk: 0.6 },
    { name: 'Antalya', position: [-2, -1.5, 0.1] as [number, number, number], risk: 0.3 },
    { name: 'Trabzon', position: [0.5, 1.5, 0.1] as [number, number, number], risk: 0.8 },
  ];

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <TurkeyMap3D />
      {cities.map((city, index) => (
        <CityMarker
          key={city.name}
          position={city.position}
          name={city.name}
          risk={city.risk}
          onClick={() => onCityClick(city.name)}
        />
      ))}
      <OrbitControls enableZoom={true} enablePan={true} enableRotate={true} />
    </>
  );
};

const UltraMapSection: React.FC = () => {
  const { t } = useLanguage();
  const sectionRef = useScrollAnimations();
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleCityClick = (city: string) => {
    setSelectedCity(city);
  };

  return (
    <section 
      ref={sectionRef}
      className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-20"
    >
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <motion.div 
          className="text-center mb-16 fade-in"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          viewport={{ once: true }}
        >
          <Badge className="mb-4 px-4 py-2 bg-white/10 backdrop-blur-sm border-white/20 text-white">
            <Globe className="w-4 h-4 mr-2" />
            {t('interactiveMap')}
          </Badge>
          <h2 className="text-5xl md:text-7xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {t('turkeyMap')}
            </span>
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            {t('mapDescription')}
          </p>
        </motion.div>

        {/* 3D Map Container */}
        <motion.div 
          className={`relative bg-black/20 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/10 ${
            isFullscreen ? 'fixed inset-4 z-50' : 'h-[600px]'
          }`}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
          viewport={{ once: true }}
        >
          <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
            <Scene3D onCityClick={handleCityClick} />
          </Canvas>

          {/* Map Controls */}
          <div className="absolute top-6 left-6 flex gap-3">
            <Button
              variant="outline"
              size="sm"
              className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              {isFullscreen ? 'Küçült' : 'Tam Ekran'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Veri
            </Button>
          </div>

          {/* Map Info */}
          <div className="absolute bottom-6 left-6 right-6">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-4">
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5" />
                  <span className="font-medium">
                    {selectedCity || t('selectCity')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm text-white/70">{t('liveData')}</span>
                </div>
              </div>
            </Card>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 stagger-in"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          viewport={{ once: true }}
        >
          <Card className="bg-white/5 backdrop-blur-sm border-white/10 p-6 hover:bg-white/10 transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/20 rounded-xl group-hover:bg-blue-500/30 transition-colors">
                <TrendingUp className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white counter">81</div>
                <div className="text-white/70 text-sm">{t('cities')}</div>
              </div>
            </div>
          </Card>

          <Card className="bg-white/5 backdrop-blur-sm border-white/10 p-6 hover:bg-white/10 transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/20 rounded-xl group-hover:bg-green-500/30 transition-colors">
                <Zap className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white counter">99.9%</div>
                <div className="text-white/70 text-sm">{t('accuracy')}</div>
              </div>
            </div>
          </Card>

          <Card className="bg-white/5 backdrop-blur-sm border-white/10 p-6 hover:bg-white/10 transition-all duration-300 group">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500/20 rounded-xl group-hover:bg-orange-500/30 transition-colors">
                <AlertTriangle className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white counter">24/7</div>
                <div className="text-white/70 text-sm">{t('monitoring')}</div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
};

export default UltraMapSection;
