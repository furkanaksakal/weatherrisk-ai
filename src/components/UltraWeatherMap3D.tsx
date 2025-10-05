import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  OrbitControls, 
  Environment, 
  Text, 
  Sphere, 
  Box,
  Line,
  useTexture,
  Html,
  useProgress
} from '@react-three/drei';
import { Vector3, Color, Group, Mesh } from 'three';
import { useWeatherStore } from '@/store/useWeatherStore';
import { useAnimationStore } from '@/store/useAnimationStore';
import { useGSAP } from '@/hooks/useGSAP';

// Loading component
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center space-y-4">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-white text-lg font-medium">
          Loading 3D Weather Map... {Math.round(progress)}%
        </p>
      </div>
    </Html>
  );
}

// Weather data point component
interface WeatherPointProps {
  position: [number, number, number];
  temperature: number;
  humidity: number;
  windSpeed: number;
  isSelected: boolean;
  onClick: () => void;
}

function WeatherPoint({ position, temperature, humidity, windSpeed, isSelected, onClick }: WeatherPointProps) {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { isAnimationsEnabled, hoverAnimations } = useAnimationStore();

  // Color based on temperature
  const getTemperatureColor = (temp: number) => {
    if (temp < 0) return new Color(0x4A90E2); // Blue
    if (temp < 10) return new Color(0x7ED321); // Green
    if (temp < 20) return new Color(0xF5A623); // Orange
    if (temp < 30) return new Color(0xE74C3C); // Red
    return new Color(0x9B59B6); // Purple
  };

  // Size based on humidity
  const size = 0.5 + (humidity / 100) * 0.5;

  useFrame((state) => {
    if (!meshRef.current || !isAnimationsEnabled) return;

    // Floating animation
    meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
    
    // Rotation
    meshRef.current.rotation.y += 0.01;
    
    // Hover scale
    if (hovered && hoverAnimations.scale) {
      meshRef.current.scale.setScalar(1.2);
    } else {
      meshRef.current.scale.setScalar(isSelected ? 1.1 : 1);
    }
  });

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[size, 32, 32]}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={getTemperatureColor(temperature)}
          transparent
          opacity={0.8}
          emissive={isSelected ? new Color(0x444444) : new Color(0x000000)}
        />
      </Sphere>
      
      {/* Wind vector */}
      <Line
        points={[
          [0, 0, 0],
          [0, windSpeed * 0.1, 0]
        ]}
        color="white"
        lineWidth={2}
        transparent
        opacity={0.6}
      />
      
      {/* Temperature label */}
      <Text
        position={[0, size + 0.5, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {Math.round(temperature)}°C
      </Text>
    </group>
  );
}

// Main 3D scene component
function WeatherScene() {
  const groupRef = useRef<Group>(null);
  const { camera } = useThree();
  const { weatherData, selectedLocation, is3DEnabled } = useWeatherStore();
  const { isAnimationsEnabled, globalAnimationConfig } = useAnimationStore();

  // Sample weather data for multiple locations
  const weatherPoints = [
    { position: [0, 0, 0] as [number, number, number], temperature: 22, humidity: 65, windSpeed: 12, location: 'Istanbul' },
    { position: [5, 0, 0] as [number, number, number], temperature: 18, humidity: 70, windSpeed: 8, location: 'Ankara' },
    { position: [-5, 0, 0] as [number, number, number], temperature: 25, humidity: 60, windSpeed: 15, location: 'Izmir' },
    { position: [0, 0, 5] as [number, number, number], temperature: 15, humidity: 80, windSpeed: 20, location: 'Trabzon' },
    { position: [0, 0, -5] as [number, number, number], temperature: 28, humidity: 45, windSpeed: 5, location: 'Antalya' },
  ];

  const [selectedPoint, setSelectedPoint] = useState<string | null>(null);

  useFrame((state) => {
    if (!groupRef.current || !isAnimationsEnabled) return;

    // Gentle rotation
    groupRef.current.rotation.y += 0.001;
  });

  // GSAP animations
  useGSAP(() => {
    if (!groupRef.current || !isAnimationsEnabled) return;

    // Initial entrance animation
    groupRef.current.scale.set(0, 0, 0);
    groupRef.current.rotation.set(0, Math.PI, 0);

    // Animate in
    const tl = gsap.timeline();
    tl.to(groupRef.current.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: globalAnimationConfig.duration,
      ease: globalAnimationConfig.ease,
    })
    .to(groupRef.current.rotation, {
      y: 0,
      duration: globalAnimationConfig.duration * 0.8,
      ease: "power2.out",
    }, "-=0.5");
  }, [isAnimationsEnabled, globalAnimationConfig]);

  return (
    <group ref={groupRef}>
      {/* Environment */}
      <Environment preset="sunset" />
      
      {/* Ground plane */}
      <Box args={[20, 0.1, 20]} position={[0, -2, 0]}>
        <meshStandardMaterial color="#1a1a1a" transparent opacity={0.3} />
      </Box>
      
      {/* Weather points */}
      {weatherPoints.map((point, index) => (
        <WeatherPoint
          key={point.location}
          position={point.position}
          temperature={point.temperature}
          humidity={point.humidity}
          windSpeed={point.windSpeed}
          isSelected={selectedPoint === point.location}
          onClick={() => setSelectedPoint(
            selectedPoint === point.location ? null : point.location
          )}
        />
      ))}
      
      {/* Central weather station */}
      <Box args={[1, 2, 1]} position={[0, -1, 0]}>
        <meshStandardMaterial color="#333333" />
      </Box>
      
      {/* Weather station label */}
      <Text
        position={[0, 1, 0]}
        fontSize={0.5}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Weather Station
      </Text>
    </group>
  );
}

// Main component
export default function UltraWeatherMap3D() {
  const { is3DEnabled, toggle3D } = useWeatherStore();
  const { isAnimationsEnabled } = useAnimationStore();

  if (!is3DEnabled) {
    return (
      <div className="w-full h-96 bg-gradient-to-br from-blue-900 to-purple-900 rounded-lg flex items-center justify-center">
        <button
          onClick={toggle3D}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Enable 3D Weather Map
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-96 relative">
      <Canvas
        camera={{ position: [10, 10, 10], fov: 60 }}
        className="rounded-lg"
      >
        <Suspense fallback={<Loader />}>
          <WeatherScene />
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            autoRotate={isAnimationsEnabled}
            autoRotateSpeed={0.5}
          />
        </Suspense>
      </Canvas>
      
      {/* Controls overlay */}
      <div className="absolute top-4 right-4 space-y-2">
        <button
          onClick={toggle3D}
          className="px-4 py-2 bg-black bg-opacity-50 text-white rounded-lg hover:bg-opacity-70 transition-colors"
        >
          Exit 3D
        </button>
      </div>
    </div>
  );
}
