import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Text, 
  Sphere, 
  Box, 
  Line,
  useTexture,
  Environment,
  Stars,
  Sky,
  Cloud
} from '@react-three/drei';
import { Vector3, Color, Group, Mesh } from 'three';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { City } from '@/data/turkeyRegions';
import * as THREE from 'three';

interface WeatherDataPoint {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  position: Vector3;
}

interface AdvancedWeatherMap3DProps {
  analyses: Array<{
    city: City;
    analysis: RiskAnalysis;
    confidence: number;
  }>;
  onCitySelect?: (city: City) => void;
  selectedCity?: City | null;
  showRiskLevels?: boolean;
  showWeatherEffects?: boolean;
  showTemperatureGradient?: boolean;
  showWindVectors?: boolean;
  showPrecipitation?: boolean;
  animationSpeed?: number;
  cameraPosition?: [number, number, number];
  enableOrbitControls?: boolean;
  enableZoom?: boolean;
  enablePan?: boolean;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
}

// Risk seviyesine göre renk hesaplama
const getRiskColor = (riskLevel: number): Color => {
  if (riskLevel >= 80) return new Color(0xff0000); // Kırmızı - Yüksek risk
  if (riskLevel >= 60) return new Color(0xff8800); // Turuncu - Orta-yüksek risk
  if (riskLevel >= 40) return new Color(0xffff00); // Sarı - Orta risk
  if (riskLevel >= 20) return new Color(0x88ff00); // Açık yeşil - Düşük risk
  return new Color(0x00ff00); // Yeşil - Çok düşük risk
};

// Sıcaklık gradyanı için renk
const getTemperatureColor = (temperature: number): Color => {
  const normalizedTemp = Math.max(0, Math.min(1, (temperature + 20) / 60)); // -20°C to 40°C
  return new Color().setHSL(0.7 - normalizedTemp * 0.7, 1, 0.5);
};

// Rüzgar vektörü bileşeni
const WindVector: React.FC<{
  position: Vector3;
  windSpeed: number;
  windDirection: number;
  scale?: number;
}> = ({ position, windSpeed, windDirection, scale = 1 }) => {
  const meshRef = useRef<Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = windDirection * Math.PI / 180;
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.1);
    }
  });

  const length = windSpeed * 0.1 * scale;
  const points = [
    new Vector3(0, 0, 0),
    new Vector3(length, 0, 0),
    new Vector3(length * 0.8, length * 0.1, 0),
    new Vector3(length, 0, 0),
    new Vector3(length * 0.8, -length * 0.1, 0)
  ];

  return (
    <group ref={meshRef} position={position}>
      <Line points={points} color="white" lineWidth={2} />
      <Sphere args={[0.02 * scale]} position={[0, 0, 0]}>
        <meshBasicMaterial color="white" />
      </Sphere>
    </group>
  );
};

// Yağış efekti bileşeni
const PrecipitationEffect: React.FC<{
  position: Vector3;
  intensity: number;
  type: 'rain' | 'snow';
}> = ({ position, intensity, type }) => {
  const particlesRef = useRef<Group>(null);
  const particleCount = Math.floor(intensity * 100);

  const particles = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      position: [
        (Math.random() - 0.5) * 2,
        Math.random() * 2,
        (Math.random() - 0.5) * 2
      ] as [number, number, number],
      velocity: type === 'rain' ? -0.1 : -0.05,
      size: type === 'rain' ? 0.01 : 0.005,
    }));
  }, [particleCount, type]);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.children.forEach((particle, i) => {
        const p = particles[i];
        particle.position.y += p.velocity;
        if (particle.position.y < -1) {
          particle.position.y = 1;
        }
      });
    }
  });

  return (
    <group ref={particlesRef} position={position}>
      {particles.map((particle, i) => (
        <Sphere key={i} args={[particle.size]} position={particle.position}>
          <meshBasicMaterial 
            color={type === 'rain' ? '#4A90E2' : 'white'} 
            transparent 
            opacity={0.7} 
          />
        </Sphere>
      ))}
    </group>
  );
};

// Şehir veri noktası bileşeni
const CityDataPoint: React.FC<{
  data: WeatherDataPoint;
  onClick: () => void;
  isSelected: boolean;
  showRiskLevels: boolean;
  showTemperatureGradient: boolean;
  showWindVectors: boolean;
  showPrecipitation: boolean;
  animationSpeed: number;
}> = ({
  data,
  onClick,
  isSelected,
  showRiskLevels,
  showTemperatureGradient,
  showWindVectors,
  showPrecipitation,
  animationSpeed
}) => {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Risk seviyesini hesapla
  const riskLevel = data.analysis.categories.reduce((max, category) => 
    Math.max(max, category.probability), 0
  );

  // Renk hesaplama
  const color = useMemo(() => {
    if (showRiskLevels) return getRiskColor(riskLevel);
    if (showTemperatureGradient) {
      const temp = data.analysis.weatherData.temperature;
      return getTemperatureColor(temp);
    }
    return new Color(0x4A90E2); // Varsayılan mavi
  }, [showRiskLevels, showTemperatureGradient, riskLevel, data.analysis.weatherData.temperature]);

  // Animasyon
  useFrame((state) => {
    if (meshRef.current) {
      const scale = isSelected ? 1.5 : hovered ? 1.2 : 1;
      const targetScale = scale + Math.sin(state.clock.elapsedTime * animationSpeed) * 0.1;
      meshRef.current.scale.lerp(new Vector3(targetScale, targetScale, targetScale), 0.1);
      
      if (isSelected) {
        meshRef.current.rotation.y += 0.01 * animationSpeed;
      }
    }
  });

  return (
    <group position={data.position}>
      {/* Ana şehir noktası */}
      <Sphere
        ref={meshRef}
        args={[0.1, 16, 16]}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial 
          color={color} 
          emissive={color.clone().multiplyScalar(0.2)}
          metalness={0.3}
          roughness={0.4}
        />
      </Sphere>

      {/* Seçili şehir için halka efekti */}
      {isSelected && (
        <Sphere args={[0.15, 16, 16]}>
          <meshBasicMaterial 
            color="white" 
            transparent 
            opacity={0.3} 
            wireframe 
          />
        </Sphere>
      )}

      {/* Şehir ismi */}
      <Text
        position={[0, 0.3, 0]}
        fontSize={0.1}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter-bold.woff"
      >
        {data.city.name}
      </Text>

      {/* Risk seviyesi göstergesi */}
      {showRiskLevels && (
        <Text
          position={[0, 0.2, 0]}
          fontSize={0.05}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {Math.round(riskLevel)}%
        </Text>
      )}

      {/* Rüzgar vektörü */}
      {showWindVectors && (
        <WindVector
          position={new Vector3(0, 0.1, 0)}
          windSpeed={data.analysis.weatherData.windSpeed}
          windDirection={0} // Wind direction data needed
          scale={0.5}
        />
      )}

      {/* Yağış efekti */}
      {showPrecipitation && data.analysis.weatherData.rainfall > 0 && (
        <PrecipitationEffect
          position={new Vector3(0, 0.5, 0)}
          intensity={data.analysis.weatherData.rainfall / 10}
          type="rain"
        />
      )}
    </group>
  );
};

// Ana 3D harita bileşeni
const WeatherMap3D: React.FC<AdvancedWeatherMap3DProps> = ({
  analyses,
  onCitySelect,
  selectedCity,
  showRiskLevels = true,
  showWeatherEffects = true,
  showTemperatureGradient = false,
  showWindVectors = false,
  showPrecipitation = false,
  animationSpeed = 1,
  cameraPosition = [0, 5, 10],
  enableOrbitControls = true,
  enableZoom = true,
  enablePan = true,
  autoRotate = false,
  autoRotateSpeed = 0.5
}) => {
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);

  // Veri noktalarını hazırla
  const dataPoints = useMemo(() => {
    return analyses.map((analysis, index) => {
      const angle = (index / analyses.length) * Math.PI * 2;
      const radius = 3 + Math.random() * 2;
      const height = (Math.random() - 0.5) * 2;
      
      return {
        city: analysis.city,
        analysis: analysis.analysis,
        confidence: analysis.confidence,
        position: new Vector3(
          Math.cos(angle) * radius,
          height,
          Math.sin(angle) * radius
        )
      };
    });
  }, [analyses]);

  return (
    <div className="w-full h-full relative">
      <Canvas
        camera={{ position: cameraPosition, fov: 60 }}
        style={{ background: 'linear-gradient(to bottom, #1e3a8a, #0f172a)' }}
      >
        {/* Işıklandırma */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[0, 10, 0]} intensity={0.5} />

        {/* Çevre */}
        <Environment preset="night" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} />
        
        {/* Gökyüzü */}
        <Sky
          distance={450000}
          sunPosition={[0, 1, 0]}
          inclination={0}
          azimuth={0.25}
        />

        {/* Bulutlar */}
        <Cloud
          position={[0, 10, 0]}
          speed={0.4}
          opacity={0.6}
          segments={20}
        />

        {/* Veri noktaları */}
        {dataPoints.map((data, index) => (
          <CityDataPoint
            key={data.city.id}
            data={data}
            onClick={() => onCitySelect?.(data.city)}
            isSelected={selectedCity?.id === data.city.id}
            showRiskLevels={showRiskLevels}
            showTemperatureGradient={showTemperatureGradient}
            showWindVectors={showWindVectors}
            showPrecipitation={showPrecipitation}
            animationSpeed={animationSpeed}
          />
        ))}

        {/* Orbit kontrolleri */}
        {enableOrbitControls && (
          <OrbitControls
            enableZoom={enableZoom}
            enablePan={enablePan}
            autoRotate={autoRotate}
            autoRotateSpeed={autoRotateSpeed}
            minDistance={3}
            maxDistance={20}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI - Math.PI / 6}
          />
        )}
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-4 left-4 space-y-2">
        <div className="bg-black/50 backdrop-blur-sm rounded-lg p-3 text-white">
          <h3 className="font-bold text-sm mb-2">Kontrol Paneli</h3>
          <div className="space-y-1 text-xs">
            <div>Risk Seviyeleri: {showRiskLevels ? 'Açık' : 'Kapalı'}</div>
            <div>Sıcaklık Gradyanı: {showTemperatureGradient ? 'Açık' : 'Kapalı'}</div>
            <div>Rüzgar Vektörleri: {showWindVectors ? 'Açık' : 'Kapalı'}</div>
            <div>Yağış Efektleri: {showPrecipitation ? 'Açık' : 'Kapalı'}</div>
          </div>
        </div>
      </div>

      {/* Hovered city bilgisi */}
      {hoveredCity && (
        <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-lg p-3 text-white max-w-xs">
          <h4 className="font-bold text-sm">{hoveredCity.name}</h4>
          <p className="text-xs text-gray-300">{hoveredCity.region}</p>
        </div>
      )}
    </div>
  );
};

export default WeatherMap3D;
