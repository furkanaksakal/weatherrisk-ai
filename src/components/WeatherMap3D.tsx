import { useRef, useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { City } from '@/data/turkeyRegions';
import { RiskAnalysis } from '@/lib/riskCalculator';
import { DETAILED_TURKEY_MAP, REGION_BOUNDARIES, CITY_POSITIONS } from '@/data/turkeyMapData';
import { MapPin, Thermometer, Wind, Droplets, AlertTriangle, Activity, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

interface LocationAnalysis {
  city: City;
  analysis: RiskAnalysis;
  confidence: number;
  isLoading: boolean;
  error?: string;
}

interface WeatherMap3DProps {
  analyses: LocationAnalysis[];
  onCitySelect?: (city: City) => void;
}


const TurkeyMap3D = ({ analyses, onCitySelect }: WeatherMap3DProps) => {
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);
  const animationRef = useRef<number>();

  const handleCityClick = (city: City) => {
    setSelectedCity(city);
    onCitySelect?.(city);
  };

  // Convert city coordinates to 2D positions for SVG
  const getCityPosition = (city: City) => {
    // Use predefined positions or calculate from coordinates
    const predefined = CITY_POSITIONS[city.id as keyof typeof CITY_POSITIONS];
    if (predefined) {
      return predefined;
    }
    
    // Fallback to coordinate calculation
    const x = ((city.coordinates.lon - 25) / 15) * 800;
    const y = ((42 - city.coordinates.lat) / 8) * 600;
    return { x: Math.max(0, Math.min(800, x)), y: Math.max(0, Math.min(600, y)) };
  };

  // 3D rotation animation
  const startRotation = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    const animate = () => {
      setRotation(prev => prev + 1);
      if (rotation < 360) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setRotation(0);
        setIsAnimating(false);
      }
    };
    animate();
  };

  // Stop rotation
  const stopRotation = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsAnimating(false);
  };

  const getRiskColor = (analysis: RiskAnalysis | null) => {
    if (!analysis || analysis.categories.length === 0) return '#6b7280';
    
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    if (maxRisk > 80) return '#ef4444'; // Red - High risk
    if (maxRisk > 60) return '#f97316'; // Orange - Medium-high risk
    if (maxRisk > 40) return '#eab308'; // Yellow - Medium risk
    if (maxRisk > 20) return '#22c55e'; // Green - Low risk
    return '#3b82f6'; // Blue - Very low risk
  };

  const getRiskSize = (analysis: RiskAnalysis | null) => {
    if (!analysis || analysis.categories.length === 0) return 8;
    const maxRisk = Math.max(...analysis.categories.map(c => c.probability));
    return 8 + (maxRisk / 100) * 16; // 8 to 24 scale
  };

  return (
    <div className="w-full h-[600px] bg-gradient-to-b from-blue-900 to-blue-700 rounded-lg overflow-hidden relative">
      {/* 3D Controls */}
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
          <Activity className="h-4 w-4" />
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

      {/* SVG Map with 3D Transform */}
      <svg 
        width="100%" 
        height="100%" 
        viewBox="0 0 800 600" 
        className="absolute inset-0"
        style={{
          transform: `perspective(1000px) rotateY(${rotation}deg) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: isAnimating ? 'none' : 'transform 0.3s ease'
        }}
      >
        {/* Background Grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#3b82f6" strokeWidth="0.5" opacity="0.3"/>
          </pattern>
          <linearGradient id="turkeyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e40af" stopOpacity="0.8"/>
            <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.6"/>
            <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.4"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Region Boundaries */}
        {Object.entries(REGION_BOUNDARIES).map(([regionId, region]) => (
          <path
            key={regionId}
            d={region.path}
            fill={region.color}
            fillOpacity="0.2"
            stroke={region.color}
            strokeWidth="1"
            className="hover:fill-opacity-40 transition-all duration-300"
          />
        ))}
        
        {/* Turkey Outline (Detailed) */}
        <path
          d={DETAILED_TURKEY_MAP}
          fill="url(#turkeyGradient)"
          stroke="#3b82f6"
          strokeWidth="3"
          className="drop-shadow-lg"
        />

        {/* City Markers with 3D Animation */}
        {analyses.map((analysis) => {
          const position = getCityPosition(analysis.city);
          const color = getRiskColor(analysis.analysis);
          const size = getRiskSize(analysis.analysis);
          const isSelected = selectedCity?.id === analysis.city.id;
          const isHovered = hoveredCity?.id === analysis.city.id;
          
          return (
            <g key={analysis.city.id}>
              {/* 3D City Marker with Animation */}
              <circle
                cx={position.x}
                cy={position.y}
                r={isSelected ? size + 6 : isHovered ? size + 2 : size}
                fill={color}
                stroke="white"
                strokeWidth={isSelected ? 4 : isHovered ? 3 : 2}
                className="cursor-pointer hover:opacity-90 transition-all duration-300"
                onClick={() => handleCityClick(analysis.city)}
                onMouseEnter={() => setHoveredCity(analysis.city)}
                onMouseLeave={() => setHoveredCity(null)}
                style={{
                  filter: `drop-shadow(0 0 ${isSelected ? '15px' : '8px'} ${color})`,
                  animation: isSelected ? 'pulse 2s infinite' : 'none'
                }}
              />
              
              {/* Pulsing Ring for Selected City */}
              {isSelected && (
                <circle
                  cx={position.x}
                  cy={position.y}
                  r={size + 10}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  opacity="0.6"
                  className="animate-ping"
                />
              )}
              
              {/* Risk Indicator Bar */}
              {analysis.analysis && analysis.analysis.categories.length > 0 && (
                <g>
                  <rect
                    x={position.x - 20}
                    y={position.y - size - 25}
                    width="40"
                    height="4"
                    fill="rgba(255,255,255,0.3)"
                    rx="2"
                  />
                  <rect
                    x={position.x - 20}
                    y={position.y - size - 25}
                    width={Math.max(...analysis.analysis.categories.map(c => c.probability)) * 0.4}
                    height="4"
                    fill={color}
                    rx="2"
                  />
                </g>
              )}
              
              {/* City Name with 3D Effect */}
              <text
                x={position.x}
                y={position.y - size - 35}
                textAnchor="middle"
                fill="white"
                fontSize={isSelected ? 14 : 12}
                fontWeight="bold"
                className="pointer-events-none drop-shadow-lg"
                style={{
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                  transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                  transition: 'all 0.3s ease'
                }}
              >
                {analysis.city.name}
              </text>
              
              {/* Risk Percentage */}
              {analysis.analysis && analysis.analysis.categories.length > 0 && (
                <text
                  x={position.x}
                  y={position.y + size + 15}
                  textAnchor="middle"
                  fill="white"
                  fontSize={10}
                  fontWeight="bold"
                  className="pointer-events-none drop-shadow-lg"
                  style={{
                    textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                  }}
                >
                  %{Math.round(Math.max(...analysis.analysis.categories.map(c => c.probability)))}
                </text>
              )}
              
              {/* Risk Category Icons */}
              {analysis.analysis && analysis.analysis.categories.length > 0 && (
                <g>
                  {analysis.analysis.categories.slice(0, 3).map((category, index) => {
                    const iconX = position.x - 15 + (index * 10);
                    const iconY = position.y + size + 25;
                    return (
                      <circle
                        key={category.name}
                        cx={iconX}
                        cy={iconY}
                        r="3"
                        fill={color}
                        opacity="0.8"
                      />
                    );
                  })}
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute top-4 right-4 bg-black/80 text-white p-4 rounded-lg">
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

      {/* Stats */}
      <div className="absolute bottom-4 left-4 bg-black/80 text-white p-4 rounded-lg">
        <div className="text-sm">
          <div className="font-bold mb-2">Analiz Özeti</div>
          <div className="space-y-1">
            <div>Toplam Şehir: {analyses.length}</div>
            <div>Başarılı: {analyses.filter(a => !a.error).length}</div>
            <div>Hata: {analyses.filter(a => a.error).length}</div>
            <div>
              Ort. Güven: %{Math.round(
                analyses.reduce((sum, a) => sum + a.confidence, 0) / analyses.length * 100
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Selected City Info with 3D Animation */}
      {selectedCity && (
        <div className="absolute top-4 left-4 bg-black/90 text-white p-4 rounded-lg max-w-sm backdrop-blur-sm border border-white/20 shadow-2xl">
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
                    <span className="capitalize">{category.name.replace('very', '')}:</span>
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

      {/* Hovered City Tooltip */}
      {hoveredCity && hoveredCity.id !== selectedCity?.id && (
        <div className="absolute bg-black/90 text-white p-3 rounded-lg text-sm backdrop-blur-sm border border-white/20 shadow-lg pointer-events-none">
          <div className="font-bold">{hoveredCity.name}</div>
          <div className="text-xs text-gray-300">{hoveredCity.region}</div>
        </div>
      )}

      {/* 3D Animation Status */}
      <div className="absolute bottom-4 right-4 bg-black/80 text-white p-3 rounded-lg text-sm">
        <div className="flex items-center gap-2">
          <Activity className={`h-4 w-4 ${isAnimating ? 'animate-spin' : ''}`} />
          <span>{isAnimating ? '3D Animasyon Aktif' : '3D Harita Hazır'}</span>
        </div>
        <div className="text-xs text-gray-300 mt-1">
          Zoom: {Math.round(zoom * 100)}% | Rotasyon: {Math.round(rotation)}°
        </div>
      </div>
    </div>
  );
};

export default TurkeyMap3D;
