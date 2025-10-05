import { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, Html } from '@react-three/drei';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { MapPin, Thermometer, Wind, Droplets, AlertTriangle, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { DETAILED_TURKEY_MAP, CITY_POSITIONS } from '@/data/turkeyMapData';
import * as THREE from 'three';

interface LocationAnalysis {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
}

interface TurkeyMap3DProps {
  analyses: LocationAnalysis[];
  onCitySelect?: (city: City) => void;
}

// Şehir koordinatlarını HTML overlay pozisyona çevir (gerçek harita resmine göre)
const getCity3DPosition = (city: City): [number, number, number] => {
  const lat = city.coordinates.lat;
  const lon = city.coordinates.lon;
  
  // Gerçek harita resmine göre normalize et
  // Türkiye: 26-45 boylam, 36-42 enlem
  // Harita resmi boyutlarına göre ayarla (3.5 x 2.5)
  
  // Daha doğru koordinat hesaplaması
  // Boylam (x ekseni): 26-45 arası -> -1.75 ile +1.75 arası
  const x = (lon - 26) / 19 * 3.5 - 1.75;
  
  // Enlem (z ekseni): 36-42 arası -> -1.25 ile +1.25 arası (ters çevir)
  const z = -((lat - 36) / 6 * 2.5 - 1.25);
  
  console.log(`📍 ${city.name}: lat=${lat}, lon=${lon} -> x=${x.toFixed(2)}, z=${z.toFixed(2)}`);
  
  return [x, 0.1, z]; // Y pozisyonunu harita üstünde tut
};

// Türkiye harita resmi - Gerçek harita
const TurkeyMap = () => {
  const meshRef = useRef<any>(null);
  const [texture, setTexture] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load('/turkey-map.png', (loadedTexture) => {
      console.log('✅ Türkiye harita resmi yüklendi!');
      loadedTexture.flipY = false; // Resmi düz çevir
      setTexture(loadedTexture);
      setIsLoading(false);
    }, undefined, (error) => {
      console.error('❌ Harita resmi yüklenemedi:', error);
      setIsLoading(false);
    });
  }, []);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Hafif döndürme animasyonu
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  if (isLoading) {
    return (
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.5, 2.5]} />
        <meshStandardMaterial 
          color="#4a7c59"
          transparent 
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
    );
  }

  return (
    <mesh ref={meshRef} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.5, 2.5]} />
      <meshStandardMaterial 
        map={texture}
        transparent 
        opacity={1.0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

// 3D Şehir işaretleyicisi
const CityMarker = ({ 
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
  const meshRef = useRef<any>(null);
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
        meshRef.current.scale.setScalar(1.2);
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
    if (!analysis || analysis.categories.length === 0) return 0.3;
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    return 0.3 + (maxRisk / 100) * 0.7; // 0.3 to 1.0 scale
  };

  return (
    <group position={position}>
      {/* 3D Şehir Marker */}
      <mesh
        ref={meshRef} 
        onClick={onClick}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <sphereGeometry args={[getRiskSize(), 16, 16]} />
        <meshStandardMaterial 
          color={getRiskColor()} 
          emissive={getRiskColor()} 
          emissiveIntensity={0.3}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Seçili şehir için halka efekti */}
      {isSelected && (
        <mesh position={[0, 0, 0]}>
          <ringGeometry args={[getRiskSize() + 0.2, getRiskSize() + 0.3, 16]} />
          <meshBasicMaterial 
            color={getRiskColor()} 
            transparent 
            opacity={0.6}
          />
        </mesh>
      )}

      {/* Şehir adı */}
      <Text
        position={[0, getRiskSize() + 0.5, 0]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
        visible={hover || isSelected}
      >
        {city.name}
      </Text>

      {/* Risk bilgisi tooltip */}
      {(hover || isSelected) && analysis && (
        <Html position={[0, getRiskSize() + 1, 0]} center>
          <div className="bg-black/90 text-white p-3 rounded-lg text-xs min-w-[150px] backdrop-blur-sm border border-white/20">
            <div className="font-bold mb-2">{city.name}</div>
            <div className="space-y-1">
              {analysis.categories.slice(0, 3).map((category) => (
                <div key={category.name} className="flex items-center justify-between">
                  <span className="text-xs">{category.name.replace('very', '')}:</span>
                  <span className="text-xs font-bold">%{category.probability}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 text-xs text-gray-300">
              Güven: %{Math.round(confidence * 100)}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

// Ana 3D harita component'i
const TurkeyMap3D = ({ analyses, onCitySelect }: TurkeyMap3DProps) => {
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleCityClick = (city: City) => {
    setSelectedCity(city);
    onCitySelect?.(city);
  };

  // Şehir koordinatlarını 3D pozisyonlara çevir
  const getCityPosition = (city: City): [number, number, number] => {
    // Türkiye koordinatlarını 3D space'e map et
    const x = ((city.coordinates.lon - 30) / 15) * 4; // Longitude to X
    const z = ((city.coordinates.lat - 40) / 8) * 4; // Latitude to Z
    const y = 0.2; // Harita yüzeyinin üstünde
    return [x, y, z];
  };

  // 3D rotasyon animasyonu
  const startRotation = () => {
    setIsAnimating(true);
    const animate = () => {
      setRotation(prev => (prev + 1) % 360);
      if (isAnimating) {
        requestAnimationFrame(animate);
      }
    };
    animate();
  };

  const stopRotation = () => {
    setIsAnimating(false);
  };

  // Hata durumunda alternatif görünüm
  if (hasError) {
    return (
      <div className="w-full h-[600px] bg-gradient-to-b from-blue-900 to-blue-700 rounded-lg overflow-hidden relative flex items-center justify-center">
        <div className="text-center text-white">
          <AlertTriangle className="h-16 w-16 mx-auto mb-4 text-yellow-400" />
          <h3 className="text-xl font-bold mb-2">Türkiye Haritası Yüklenemedi</h3>
          <p className="text-sm text-gray-300 mb-4">
            Harita resmi yüklenirken bir hata oluştu. Lütfen tekrar deneyin.
          </p>
          <button
            onClick={() => {
              setHasError(false);
              setIsLoading(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[600px] bg-gradient-to-b from-blue-900 to-blue-700 rounded-lg overflow-hidden relative">
      {/* Kontroller */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={startRotation}
          disabled={isAnimating}
          className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          onClick={stopRotation}
          className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70"
        >
          <AlertTriangle className="h-4 w-4" />
        </button>
        <button
          onClick={() => setZoom(prev => Math.min(2, prev + 0.1))}
          className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          onClick={() => setZoom(prev => Math.max(0.5, prev - 0.1))}
          className="p-2 bg-black/50 text-white rounded-lg hover:bg-black/70"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
      </div>

      {/* Türkiye Harita Resmi - Ana Görsel */}
      <div className="relative w-full h-full flex items-center justify-center bg-white">
        <img 
          src="/turkey-map.png" 
          alt="Türkiye Haritası"
          className="w-full h-full object-contain transition-transform duration-300"
          style={{ 
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
            transformOrigin: 'center center'
          }}
          onLoad={(e) => {
            console.log('✅ Türkiye harita resmi yüklendi!');
            console.log('Resim boyutu:', e.currentTarget.naturalWidth, 'x', e.currentTarget.naturalHeight);
          }}
          onError={(e) => {
            console.error('❌ Harita resmi yüklenemedi!', e);
            console.log('Resim yolu:', '/turkey-map.png');
          }}
        />
        
        {/* Şehir işaretleyicileri - HTML overlay */}
        {analyses && analyses.length > 0 ? analyses.map((analysis) => {
          const lat = analysis.city.coordinates.lat;
          const lon = analysis.city.coordinates.lon;
          
          // Gerçek Türkiye haritasına göre pozisyon hesapla
          // Türkiye koordinatları: 26°-45° boylam, 36°-42° enlem
          const x = ((lon - 26) / 19) * 100; // 0-100% arası
          const y = ((lat - 36) / 6) * 100; // 0-100% arası
          
          const getRiskColor = () => {
            if (!analysis.analysis || analysis.analysis.categories.length === 0) return '#6b7280';
            const maxRisk = Math.max(...analysis.analysis.categories.map(c => c.probability));
            if (maxRisk > 80) return '#ef4444';
            if (maxRisk > 60) return '#f97316';
            if (maxRisk > 40) return '#eab308';
            if (maxRisk > 20) return '#22c55e';
            return '#3b82f6';
          };

          return (
            <div
              key={analysis.city.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                zIndex: 10
              }}
              onClick={() => handleCityClick(analysis.city)}
              onMouseEnter={() => setHoveredCity(analysis.city)}
              onMouseLeave={() => setHoveredCity(null)}
            >
              <div 
                className="w-8 h-8 rounded-full border-4 border-white shadow-2xl cursor-pointer hover:scale-125 transition-all duration-300 animate-pulse"
                style={{ 
                  backgroundColor: getRiskColor(),
                  boxShadow: `0 0 20px ${getRiskColor()}50`
                }}
              />
              <div className="absolute top-9 left-1/2 transform -translate-x-1/2 bg-black/95 text-white text-sm px-4 py-3 rounded-lg whitespace-nowrap shadow-xl border border-white/30 backdrop-blur-sm">
                <div className="font-bold text-base">{analysis.city.name}</div>
                <div className="text-xs opacity-90 mt-1">Güven: %{Math.round(analysis.confidence * 100)}</div>
                {analysis.analysis && analysis.analysis.categories.length > 0 && (
                  <div className="text-xs mt-1 text-yellow-300">
                    Risk: %{Math.round(Math.max(...analysis.analysis.categories.map(c => c.probability)))}
                  </div>
                )}
              </div>
            </div>
          );
        }) : null}
      </div>

      {/* Legend */}
      <div className="absolute top-4 right-4 bg-black/80 text-white p-4 rounded-lg backdrop-blur-sm">
        <h3 className="font-bold mb-2">Risk Seviyeleri</h3>
        <div className="space-y-1 text-xs">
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

      {/* Seçilen şehir bilgileri */}
      {selectedCity && (
        <div className="absolute bottom-4 left-4 bg-black/90 text-white p-4 rounded-lg max-w-sm backdrop-blur-sm border border-white/20">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="h-5 w-5 text-blue-400" />
            <h3 className="font-bold text-lg">{selectedCity.name}</h3>
          </div>
          <div className="text-sm space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-blue-300">Bölge:</span>
              <span>{selectedCity.region}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-300">Koordinat:</span>
              <span className="text-xs">{selectedCity.coordinates.lat.toFixed(2)}, {selectedCity.coordinates.lon.toFixed(2)}</span>
            </div>
            {analyses.find(a => a.city.id === selectedCity.id)?.analysis && (
              <div className="mt-3 p-2 bg-white/10 rounded">
                <div className="font-medium text-blue-300 mb-2">Risk Analizi:</div>
                {analyses.find(a => a.city.id === selectedCity.id)?.analysis.categories.map((category) => (
                  <div key={category.name} className="flex items-center justify-between text-xs mb-1">
                    <span className="capitalize">{category.name.replace('very', '').replace('Hot', 'Sıcaklık').replace('Cold', 'Soğuk').replace('Windy', 'Rüzgarlı').replace('Wet', 'Yağış').replace('Uncomfortable', 'Konfor')}:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-white/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-red-500 to-green-500 transition-all duration-500"
                          style={{ width: `${category.probability}%` }}
                        />
                      </div>
                      <span className="font-bold">%{category.probability}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Harita Kontrol Durumu */}
      <div className="absolute bottom-4 right-4 bg-black/80 text-white p-3 rounded-lg text-sm backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <AlertTriangle className={`h-4 w-4 ${isAnimating ? 'animate-spin' : ''}`} />
          <span>{isAnimating ? 'Harita Döndürülüyor' : 'Türkiye Haritası Hazır'}</span>
        </div>
        <div className="text-xs text-gray-300 mt-1">
          Zoom: {Math.round(zoom * 100)}% | Rotasyon: {Math.round(rotation)}°
        </div>
      </div>
    </div>
  );
};

export default TurkeyMap3D;
