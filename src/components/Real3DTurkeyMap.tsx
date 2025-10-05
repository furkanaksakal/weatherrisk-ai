import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Environment, 
  Text, 
  Html,
  useTexture,
  useProgress,
  Line,
  Sphere
} from '@react-three/drei';
import { Vector3, Color, Group, Mesh, BufferGeometry, Material } from 'three';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { MapPin, Thermometer, Wind, Droplets, AlertTriangle, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import * as THREE from 'three';

interface LocationAnalysis {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
}

interface Real3DTurkeyMapProps {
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

// 3D Türkiye harita geometrisi oluşturucu
const TurkeyMapGeometry = () => {
  const meshRef = useRef<Mesh>(null);
  const [geometry, setGeometry] = useState<BufferGeometry | null>(null);
  const [texture, setTexture] = useState<any>(null);

  useEffect(() => {
    // Türkiye harita resmini yükle
    const loader = new THREE.TextureLoader();
    loader.load('/turkey-map.png', (loadedTexture) => {
      loadedTexture.flipY = false;
      setTexture(loadedTexture);
    });

    // Basit Türkiye şekli oluştur (gerçek harita verisi yerine)
    const shape = new THREE.Shape();
    
    // Türkiye'nin ana hatlarını çiz (basitleştirilmiş)
    shape.moveTo(-1.5, -0.8);
    shape.lineTo(-1.2, -0.6);
    shape.lineTo(-0.8, -0.4);
    shape.lineTo(-0.4, -0.2);
    shape.lineTo(0, 0);
    shape.lineTo(0.4, 0.2);
    shape.lineTo(0.8, 0.4);
    shape.lineTo(1.2, 0.6);
    shape.lineTo(1.5, 0.8);
    shape.lineTo(1.4, 1.0);
    shape.lineTo(1.0, 1.2);
    shape.lineTo(0.6, 1.0);
    shape.lineTo(0.2, 0.8);
    shape.lineTo(-0.2, 0.6);
    shape.lineTo(-0.6, 0.4);
    shape.lineTo(-1.0, 0.2);
    shape.lineTo(-1.4, 0);
    shape.lineTo(-1.6, -0.2);
    shape.lineTo(-1.5, -0.8);
    shape.closePath();

    const extrudeSettings = {
      depth: 0.1,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 2,
      bevelSize: 0.02,
      bevelThickness: 0.02
    };

    const extrudeGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    setGeometry(extrudeGeometry);
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      // Hafif döndürme animasyonu
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.02;
    }
  });

  if (!geometry) {
    return null;
  }

  return (
    <mesh ref={meshRef} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <primitive object={geometry} />
      <meshStandardMaterial 
        map={texture}
        color="#4a7c59"
        transparent 
        opacity={0.9}
        side={THREE.DoubleSide}
        metalness={0.1}
        roughness={0.8}
      />
    </mesh>
  );
};

// 3D Şehir işaretleyicisi
const CityMarker3D = ({ 
  position, 
  city, 
  analysis, 
  confidence, 
  onClick, 
  isSelected, 
  isHovered 
}: {
  position: [number, number, number];
  city: City;
  analysis: RiskAnalysis | null;
  confidence: number;
  onClick: () => void;
  isSelected: boolean;
  isHovered: boolean;
}) => {
  const meshRef = useRef<Mesh>(null);
  const [hover, setHover] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Yavaş döndürme animasyonu
      meshRef.current.rotation.y += 0.01;
      
      // Yüzen animasyon
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
      
      // Seçili şehir için pulse efekti
      if (isSelected) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
        meshRef.current.scale.setScalar(scale);
      } else if (isHovered || hover) {
        meshRef.current.scale.setScalar(1.3);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  const getRiskColor = () => {
    if (!analysis || analysis.categories.length === 0) return '#6b7280';
    
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    if (maxRisk > 80) return '#ef4444'; // Red - High risk
    if (maxRisk > 60) return '#f97316'; // Orange - Medium-high risk
    if (maxRisk > 40) return '#eab308'; // Yellow - Medium risk
    if (maxRisk > 20) return '#22c55e'; // Green - Low risk
    return '#3b82f6'; // Blue - Very low risk
  };

  const getRiskSize = () => {
    if (!analysis || analysis.categories.length === 0) return 0.15;
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    return 0.15 + (maxRisk / 100) * 0.35; // 0.15 to 0.5 scale
  };

  return (
    <group position={position}>
      {/* 3D Şehir Marker - Piramit şekli */}
      <mesh
        ref={meshRef} 
        onClick={onClick}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <coneGeometry args={[getRiskSize(), getRiskSize() * 2, 8]} />
        <meshStandardMaterial 
          color={getRiskColor()} 
          emissive={getRiskColor()} 
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Alt platform */}
      <mesh position={[0, -getRiskSize() * 0.5, 0]}>
        <cylinderGeometry args={[getRiskSize() * 1.2, getRiskSize() * 1.2, 0.05, 8]} />
        <meshStandardMaterial 
          color={getRiskColor()} 
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* Seçili şehir için halka efekti */}
      {isSelected && (
        <mesh position={[0, 0, 0]}>
          <ringGeometry args={[getRiskSize() + 0.3, getRiskSize() + 0.5, 16]} />
          <meshBasicMaterial 
            color={getRiskColor()} 
            transparent 
            opacity={0.8}
          />
        </mesh>
      )}

      {/* Şehir adı */}
      <Text
        position={[0, getRiskSize() * 2 + 0.3, 0]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="middle"
        visible={hover || isSelected}
        font="/fonts/inter-bold.woff"
      >
        {city.name}
      </Text>

      {/* Risk bilgisi tooltip */}
      {(hover || isSelected) && analysis && (
        <Html position={[0, getRiskSize() * 2 + 0.8, 0]} center>
          <div className="bg-black/95 text-white p-4 rounded-xl text-sm min-w-[180px] backdrop-blur-sm border border-white/30 shadow-2xl">
            <div className="font-bold mb-3 text-lg">{city.name}</div>
            <div className="space-y-2">
              {analysis.categories.slice(0, 3).map((category) => (
                <div key={category.name} className="flex items-center justify-between">
                  <span className="text-sm">{category.name.replace('very', '').replace('Hot', 'Sıcaklık').replace('Cold', 'Soğuk').replace('Windy', 'Rüzgarlı').replace('Wet', 'Yağış').replace('Uncomfortable', 'Konfor')}:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-2 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-red-500 to-green-500 transition-all duration-500"
                        style={{ width: `${category.probability}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold">%{category.probability}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 text-sm text-gray-300">
              Güven: %{Math.round(confidence * 100)}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

// Ana 3D sahne
function TurkeyMapScene({ analyses, onCitySelect }: Real3DTurkeyMapProps) {
  const groupRef = useRef<Group>(null);
  const { camera } = useThree();
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);

  // Şehir koordinatlarını 3D pozisyonlara çevir
  const getCityPosition = (city: City): [number, number, number] => {
    // Türkiye koordinatlarını 3D space'e map et
    const x = ((city.coordinates.lon - 30) / 15) * 3; // Longitude to X
    const z = ((city.coordinates.lat - 40) / 8) * 3; // Latitude to Z
    const y = 0.2; // Harita yüzeyinin üstünde
    return [x, y, z];
  };

  const handleCityClick = (city: City) => {
    setSelectedCity(city);
    onCitySelect?.(city);
  };

  useFrame((state) => {
    if (groupRef.current) {
      // Hafif döndürme animasyonu
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.02) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 3D Türkiye haritası */}
      <TurkeyMapGeometry />
      
      {/* Şehir işaretleyicileri */}
      {analyses && analyses.length > 0 && analyses.map((analysis) => (
        <CityMarker3D
          key={analysis.city.id}
          position={getCityPosition(analysis.city)}
          city={analysis.city}
          analysis={analysis.analysis}
          confidence={analysis.confidence}
          onClick={() => handleCityClick(analysis.city)}
          isSelected={selectedCity?.id === analysis.city.id}
          isHovered={hoveredCity?.id === analysis.city.id}
        />
      ))}

      {/* Merkez işaretleyici */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.6, 8]} />
        <meshStandardMaterial color="#ff6b6b" emissive="#ff6b6b" emissiveIntensity={0.3} />
      </mesh>
      
      <Text
        position={[0, 0.8, 0]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Türkiye
      </Text>
    </group>
  );
}

// Ana bileşen
export default function Real3DTurkeyMap({ analyses, onCitySelect }: Real3DTurkeyMapProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  return (
    <div className="w-full h-[700px] bg-gradient-to-b from-blue-900 to-purple-900 rounded-xl overflow-hidden relative">
      {/* Kontroller */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={() => setIsAnimating(!isAnimating)}
          className="p-3 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors backdrop-blur-sm"
        >
          <RotateCcw className="h-5 w-5" />
        </button>
        <button
          onClick={() => setZoom(prev => Math.min(2, prev + 0.1))}
          className="p-3 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors backdrop-blur-sm"
        >
          <ZoomIn className="h-5 w-5" />
        </button>
        <button
          onClick={() => setZoom(prev => Math.max(0.5, prev - 0.1))}
          className="p-3 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors backdrop-blur-sm"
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
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          <Environment preset="sunset" />
          
          <TurkeyMapScene analyses={analyses} onCitySelect={onCitySelect} />
          
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            autoRotate={false} // Varsayılan olarak kapalı
            autoRotateSpeed={0.3} // Daha yavaş döndürme
            minDistance={5}
            maxDistance={20}
            enableDamping={true}
            dampingFactor={0.1}
          />
        </Suspense>
      </Canvas>

      {/* Legend */}
      <div className="absolute top-4 right-4 bg-black/80 text-white p-4 rounded-xl backdrop-blur-sm border border-white/20">
        <h3 className="font-bold mb-3 text-lg">Risk Seviyeleri</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-red-500 shadow-lg" />
            <span>Yüksek Risk (80%+)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-orange-500 shadow-lg" />
            <span>Orta-Yüksek (60-80%)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-yellow-500 shadow-lg" />
            <span>Orta (40-60%)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-green-500 shadow-lg" />
            <span>Düşük (20-40%)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-blue-500 shadow-lg" />
            <span>Çok Düşük (0-20%)</span>
          </div>
        </div>
      </div>

      {/* Durum göstergesi */}
      <div className="absolute bottom-4 right-4 bg-black/80 text-white p-3 rounded-lg text-sm backdrop-blur-sm border border-white/20">
        <div className="flex items-center gap-2">
          <AlertTriangle className={`h-4 w-4 ${isAnimating ? 'animate-spin' : ''}`} />
          <span>{isAnimating ? '3D Harita Döndürülüyor' : '3D Türkiye Haritası Hazır'}</span>
        </div>
        <div className="text-xs text-gray-300 mt-1">
          Zoom: {Math.round(zoom * 100)}% | Rotasyon: {Math.round(rotation)}°
        </div>
      </div>
    </div>
  );
}
