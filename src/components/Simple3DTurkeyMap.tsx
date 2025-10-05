import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Environment, 
  Text, 
  Html,
  useTexture,
  useProgress,
  Sphere
} from '@react-three/drei';
import { Vector3, Color, Group, Mesh } from 'three';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { MapPin, AlertTriangle, Play, Pause, ZoomIn, ZoomOut } from 'lucide-react';
import * as THREE from 'three';

interface LocationAnalysis {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
}

interface Simple3DTurkeyMapProps {
  analyses: LocationAnalysis[];
  onCitySelect?: (city: City) => void;
}

// Loading component
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center space-y-4">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-white text-lg font-medium">
          Loading 3D Turkey Map... {Math.round(progress)}%
        </p>
      </div>
    </Html>
  );
}

// Basit 3D Türkiye harita
const SimpleTurkeyMap = () => {
  const meshRef = useRef<Mesh>(null);
  const [texture, setTexture] = useState<any>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load('/turkey-map.png', (loadedTexture) => {
      loadedTexture.flipY = false;
      setTexture(loadedTexture);
    });
  }, []);

  return (
    <mesh ref={meshRef} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4, 3]} />
      <meshStandardMaterial 
        map={texture}
        color="#4a7c59"
        transparent 
        opacity={0.9}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

// 3D şehir işaretleyicisi
const CityMarker = ({ 
  position, 
  city, 
  analysis, 
  confidence, 
  onClick, 
  isSelected 
}: {
  position: [number, number, number];
  city: City;
  analysis: RiskAnalysis | null;
  confidence: number;
  onClick: () => void;
  isSelected: boolean;
}) => {
  const meshRef = useRef<Mesh>(null);

  const getRiskColor = () => {
    if (!analysis || analysis.categories.length === 0) return '#6b7280';
    
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    if (maxRisk > 80) return '#ef4444';
    if (maxRisk > 60) return '#f97316';
    if (maxRisk > 40) return '#eab308';
    if (maxRisk > 20) return '#22c55e';
    return '#3b82f6';
  };

  const getRiskSize = () => {
    if (!analysis || analysis.categories.length === 0) return 0.15;
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    return 0.15 + (maxRisk / 100) * 0.25;
  };

  return (
    <group position={position}>
      <mesh
        ref={meshRef} 
        onClick={onClick}
      >
        <sphereGeometry args={[getRiskSize(), 16, 16]} />
        <meshStandardMaterial 
          color={getRiskColor()} 
          emissive={getRiskColor()} 
          emissiveIntensity={0.3}
          transparent
          opacity={0.8}
        />
      </mesh>

      {isSelected && (
        <Text
          position={[0, getRiskSize() + 0.3, 0]}
          fontSize={0.15}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {city.name}
        </Text>
      )}
    </group>
  );
};

// Ana sahne
function TurkeyMapScene({ analyses, onCitySelect }: Simple3DTurkeyMapProps) {
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const getCityPosition = (city: City): [number, number, number] => {
    const x = ((city.coordinates.lon - 30) / 15) * 3.5;
    const z = ((city.coordinates.lat - 40) / 8) * 3.5;
    const y = 0.2;
    return [x, y, z];
  };

  const handleCityClick = (city: City) => {
    setSelectedCity(city);
    onCitySelect?.(city);
  };

  return (
    <group>
      <SimpleTurkeyMap />
      
      {analyses && analyses.length > 0 && analyses.map((analysis) => (
        <CityMarker
          key={analysis.city.id}
          position={getCityPosition(analysis.city)}
          city={analysis.city}
          analysis={analysis.analysis}
          confidence={analysis.confidence}
          onClick={() => handleCityClick(analysis.city)}
          isSelected={selectedCity?.id === analysis.city.id}
        />
      ))}
    </group>
  );
}

// Ana bileşen
export default function Simple3DTurkeyMap({ analyses, onCitySelect }: Simple3DTurkeyMapProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  return (
    <div className="w-full h-[600px] bg-gradient-to-b from-blue-900 to-purple-900 rounded-xl overflow-hidden relative">
      {/* Kontroller */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={() => setIsAnimating(!isAnimating)}
          className="p-3 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors"
        >
          {isAnimating ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button
          onClick={() => {}}
          className="p-3 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors"
        >
          <ZoomIn className="h-5 w-5" />
        </button>
        <button
          onClick={() => {}}
          className="p-3 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors"
        >
          <ZoomOut className="h-5 w-5" />
        </button>
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [8, 8, 8], fov: 60 }}
        className="rounded-xl"
      >
        <Suspense fallback={<Loader />}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          
          <TurkeyMapScene analyses={analyses} onCitySelect={onCitySelect} />
          
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            autoRotate={isAnimating}
            autoRotateSpeed={0.2}
            minDistance={5}
            maxDistance={20}
            enableDamping={true}
            dampingFactor={0.1}
          />
        </Suspense>
      </Canvas>

      {/* Legend */}
      <div className="absolute top-4 right-4 bg-black/80 text-white p-4 rounded-lg backdrop-blur-sm">
        <h3 className="font-bold mb-2">Risk Seviyeleri</h3>
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Yüksek Risk (80%+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Orta-Yüksek (60-80%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span>Orta (40-60%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Düşük (20-40%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span>Çok Düşük (0-20%)</span>
          </div>
        </div>
      </div>

      {/* Durum */}
      <div className="absolute bottom-4 right-4 bg-black/80 text-white p-3 rounded-lg text-sm">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          <span>{isAnimating ? '3D Harita Döndürülüyor' : '3D Türkiye Haritası Hazır'}</span>
        </div>
      </div>
    </div>
  );
}
