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
  Sphere,
  Box
} from '@react-three/drei';
import { Vector3, Color, Group, Mesh, BufferGeometry, Material, Shape, ExtrudeGeometry } from 'three';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { MapPin, Thermometer, Wind, Droplets, AlertTriangle, RotateCcw, ZoomIn, ZoomOut, Play, Pause } from 'lucide-react';
import * as THREE from 'three';

interface LocationAnalysis {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
}

interface Advanced3DTurkeyMapProps {
  analyses: LocationAnalysis[];
  onCitySelect?: (city: City) => void;
}

// Loading component
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center space-y-4">
        <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-white text-xl font-medium">
          Loading Advanced 3D Turkey Map... {Math.round(progress)}%
        </p>
      </div>
    </Html>
  );
}

// Basitleştirilmiş 3D Türkiye harita geometrisi
const AdvancedTurkeyMapGeometry = () => {
  const meshRef = useRef<Mesh>(null);
  const [texture, setTexture] = useState<any>(null);

  useEffect(() => {
    // Türkiye harita resmini yükle
    const loader = new THREE.TextureLoader();
    loader.load('/turkey-map.png', (loadedTexture) => {
      loadedTexture.flipY = false;
      loadedTexture.wrapS = THREE.ClampToEdgeWrapping;
      loadedTexture.wrapT = THREE.ClampToEdgeWrapping;
      setTexture(loadedTexture);
    });
  }, []);

  return (
    <group>
      {/* Ana harita - Basit plane geometry */}
      <mesh ref={meshRef} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 3]} />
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
      
      {/* Harita altı gölge */}
      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 3.2]} />
        <meshBasicMaterial 
          color="#000000" 
          transparent 
          opacity={0.2}
        />
      </mesh>
    </group>
  );
};

// Gelişmiş 3D şehir işaretleyicisi
const AdvancedCityMarker3D = ({ 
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
      meshRef.current.rotation.y += 0.008;
      
      // Yüzen animasyon
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.15;
      
      // Seçili şehir için pulse efekti
      if (isSelected) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
        meshRef.current.scale.setScalar(scale);
      } else if (isHovered || hover) {
        meshRef.current.scale.setScalar(1.4);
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
    if (!analysis || analysis.categories.length === 0) return 0.2;
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    return 0.2 + (maxRisk / 100) * 0.4; // 0.2 to 0.6 scale
  };

  return (
    <group position={position}>
      {/* 3D Şehir Marker - Gelişmiş piramit */}
      <mesh
        ref={meshRef} 
        onClick={onClick}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <coneGeometry args={[getRiskSize(), getRiskSize() * 2.5, 12]} />
        <meshStandardMaterial 
          color={getRiskColor()} 
          emissive={getRiskColor()} 
          emissiveIntensity={0.5}
          transparent
          opacity={0.95}
          metalness={0.4}
          roughness={0.3}
        />
      </mesh>

      {/* Alt platform - daha büyük */}
      <mesh position={[0, -getRiskSize() * 0.6, 0]}>
        <cylinderGeometry args={[getRiskSize() * 1.5, getRiskSize() * 1.5, 0.08, 12]} />
        <meshStandardMaterial 
          color={getRiskColor()} 
          transparent
          opacity={0.7}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Işık halkası */}
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[getRiskSize() + 0.2, getRiskSize() + 0.4, 16]} />
        <meshBasicMaterial 
          color={getRiskColor()} 
          transparent 
          opacity={0.6}
        />
      </mesh>

      {/* Seçili şehir için özel efekt */}
      {isSelected && (
        <>
          <mesh position={[0, 0, 0]}>
            <ringGeometry args={[getRiskSize() + 0.5, getRiskSize() + 0.7, 24]} />
            <meshBasicMaterial 
              color={getRiskColor()} 
              transparent 
              opacity={0.9}
            />
          </mesh>
          {/* Işık çizgisi */}
          <Line
            points={[
              [0, getRiskSize() * 2.5, 0],
              [0, getRiskSize() * 4, 0]
            ]}
            color={getRiskColor()}
            lineWidth={3}
            transparent
            opacity={0.8}
          />
        </>
      )}

      {/* Şehir adı */}
      <Text
        position={[0, getRiskSize() * 2.5 + 0.4, 0]}
        fontSize={0.18}
        color="white"
        anchorX="center"
        anchorY="middle"
        visible={hover || isSelected}
        font="/fonts/inter-bold.woff"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {city.name}
      </Text>

      {/* Risk bilgisi tooltip */}
      {(hover || isSelected) && analysis && (
        <Html position={[0, getRiskSize() * 2.5 + 1, 0]} center>
          <div className="bg-black/95 text-white p-5 rounded-2xl text-sm min-w-[200px] backdrop-blur-sm border border-white/30 shadow-2xl">
            <div className="font-bold mb-3 text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-400" />
              {city.name}
            </div>
            <div className="space-y-3">
              {analysis.categories.slice(0, 4).map((category) => (
                <div key={category.name} className="flex items-center justify-between">
                  <span className="text-sm">{category.name.replace('very', '').replace('Hot', 'Sıcaklık').replace('Cold', 'Soğuk').replace('Windy', 'Rüzgarlı').replace('Wet', 'Yağış').replace('Uncomfortable', 'Konfor')}:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-white/20 rounded-full overflow-hidden">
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
            <div className="mt-4 text-sm text-gray-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Güven: %{Math.round(confidence * 100)}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

// Ana 3D sahne
function AdvancedTurkeyMapScene({ analyses, onCitySelect }: Advanced3DTurkeyMapProps) {
  const groupRef = useRef<Group>(null);
  const { camera } = useThree();
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);

  // Şehir koordinatlarını 3D pozisyonlara çevir
  const getCityPosition = (city: City): [number, number, number] => {
    // Türkiye koordinatlarını 3D space'e map et
    const x = ((city.coordinates.lon - 30) / 15) * 3.5; // Longitude to X
    const z = ((city.coordinates.lat - 40) / 8) * 3.5; // Latitude to Z
    const y = 0.3; // Harita yüzeyinin üstünde
    return [x, y, z];
  };

  const handleCityClick = (city: City) => {
    setSelectedCity(city);
    onCitySelect?.(city);
  };

  // Animasyon kaldırıldı - harita sabit kalacak

  return (
    <group ref={groupRef}>
      {/* 3D Türkiye haritası */}
      <AdvancedTurkeyMapGeometry />
      
      {/* Şehir işaretleyicileri */}
      {analyses && analyses.length > 0 && analyses.map((analysis) => (
        <AdvancedCityMarker3D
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
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.8, 12]} />
        <meshStandardMaterial color="#ff6b6b" emissive="#ff6b6b" emissiveIntensity={0.4} metalness={0.3} roughness={0.4} />
      </mesh>
      
      <Text
        position={[0, 1.2, 0]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        Türkiye
      </Text>
    </group>
  );
}

// Ana bileşen
export default function Advanced3DTurkeyMap({ analyses, onCitySelect }: Advanced3DTurkeyMapProps) {
  const [isAnimating, setIsAnimating] = useState(false); // Varsayılan olarak kapalı
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="w-full h-[800px] bg-gradient-to-b from-blue-900 via-purple-900 to-indigo-900 rounded-2xl overflow-hidden relative shadow-2xl">
      {/* Kontroller */}
      <div className="absolute top-6 left-6 z-10 flex gap-3">
        <button
          onClick={() => setIsAnimating(!isAnimating)}
          className="p-4 bg-black/70 text-white rounded-xl hover:bg-black/90 transition-all duration-300 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          {isAnimating ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
        </button>
        <button
          onClick={() => setZoom(prev => Math.min(2.5, prev + 0.1))}
          className="p-4 bg-black/70 text-white rounded-xl hover:bg-black/90 transition-all duration-300 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          <ZoomIn className="h-6 w-6" />
        </button>
        <button
          onClick={() => setZoom(prev => Math.max(0.5, prev - 0.1))}
          className="p-4 bg-black/70 text-white rounded-xl hover:bg-black/90 transition-all duration-300 backdrop-blur-sm border border-white/20 shadow-lg"
        >
          <ZoomOut className="h-6 w-6" />
        </button>
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [10, 10, 10], fov: 60 }}
        className="rounded-2xl"
      >
        <Suspense fallback={<Loader />}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[10, 10, 5]} intensity={1.2} />
          <pointLight position={[-10, -10, -10]} intensity={0.6} />
          <spotLight position={[0, 20, 0]} intensity={0.8} angle={0.3} penumbra={0.5} />
          
          <Environment preset="sunset" />
          
          <AdvancedTurkeyMapScene analyses={analyses} onCitySelect={onCitySelect} />
          
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            autoRotate={isAnimating} // Sadece kullanıcı isterse dönsün
            autoRotateSpeed={0.3} // Çok yavaş döndürme
            minDistance={6}
            maxDistance={25}
            enableDamping={true}
            dampingFactor={0.2} // Daha yumuşak hareket
          />
        </Suspense>
      </Canvas>

      {/* Gelişmiş Legend */}
      <div className="absolute top-6 right-6 bg-black/90 text-white p-6 rounded-2xl backdrop-blur-sm border border-white/30 shadow-2xl">
        <h3 className="font-bold mb-4 text-xl">Risk Seviyeleri</h3>
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-red-500 shadow-lg animate-pulse" />
            <span className="font-medium">Yüksek Risk (80%+)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-orange-500 shadow-lg" />
            <span className="font-medium">Orta-Yüksek (60-80%)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-yellow-500 shadow-lg" />
            <span className="font-medium">Orta (40-60%)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-green-500 shadow-lg" />
            <span className="font-medium">Düşük (20-40%)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-blue-500 shadow-lg" />
            <span className="font-medium">Çok Düşük (0-20%)</span>
          </div>
        </div>
      </div>

      {/* Durum göstergesi */}
      <div className="absolute bottom-6 right-6 bg-black/90 text-white p-4 rounded-xl text-sm backdrop-blur-sm border border-white/30 shadow-2xl">
        <div className="flex items-center gap-3">
          <AlertTriangle className={`h-5 w-5 ${isAnimating ? 'animate-spin' : ''}`} />
          <span className="font-medium">{isAnimating ? '3D Harita Döndürülüyor' : '3D Türkiye Haritası Hazır - Sabit'}</span>
        </div>
        <div className="text-xs text-gray-300 mt-2">
          Zoom: {Math.round(zoom * 100)}% | Rotasyon: {Math.round(rotation)}°
        </div>
      </div>
    </div>
  );
}
