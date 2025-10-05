import { useState } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { TURKEY_REGIONS, City, Region, District } from '@/data/turkeyRegions';
import { useLanguage } from '@/hooks/useLanguage';

interface LocationItem {
  id: string;
  name: string;
  type: 'city' | 'district';
  coordinates: { lat: number; lon: number };
  region: string;
  parentCity?: string;
}

interface RegionCitySelectorProps {
  selectedCities: City[];
  onCitiesChange: (cities: City[]) => void;
  onAnalyzeAll: () => void;
  isAnalyzing: boolean;
}

export const RegionCitySelector = ({ 
  selectedCities, 
  onCitiesChange, 
  onAnalyzeAll, 
  isAnalyzing 
}: RegionCitySelectorProps) => {
  const { t } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [showDistricts, setShowDistricts] = useState<boolean>(false);

  const handleRegionSelect = (regionId: string) => {
    setSelectedRegion(regionId);
    setSelectedCity(''); // Reset city selection when region changes
    setSelectedDistrict(''); // Reset district selection
    setShowDistricts(false);
  };

  const handleCitySelect = (cityId: string) => {
    setSelectedCity(cityId);
    setSelectedDistrict(''); // Reset district selection when city changes
    setShowDistricts(false);
  };

  const handleDistrictSelect = (districtId: string) => {
    setSelectedDistrict(districtId);
  };

  const addLocation = () => {
    if (selectedDistrict) {
      // İlçe seçildiyse
      const city = TURKEY_REGIONS
        .flatMap(region => region.cities)
        .find(c => c.id === selectedCity);
      
      if (city?.districts) {
        const district = city.districts.find(d => d.id === selectedDistrict);
        if (district) {
          // İlçeyi şehir olarak ekle (analiz için)
          const districtAsCity: City = {
            id: district.id,
            name: `${district.name} (${city.name})`,
            region: city.region,
            coordinates: district.coordinates
          };
          
          if (!selectedCities.find(c => c.id === districtAsCity.id)) {
            onCitiesChange([...selectedCities, districtAsCity]);
          }
        }
      }
    } else if (selectedCity) {
      // Şehir seçildiyse
      const city = TURKEY_REGIONS
        .flatMap(region => region.cities)
        .find(c => c.id === selectedCity);
      
      if (city && !selectedCities.find(c => c.id === city.id)) {
        onCitiesChange([...selectedCities, city]);
      }
    }
  };

  const removeCity = (cityId: string) => {
    onCitiesChange(selectedCities.filter(city => city.id !== cityId));
  };

  const addAllCitiesInRegion = () => {
    if (selectedRegion) {
      const region = TURKEY_REGIONS.find(r => r.id === selectedRegion);
      if (region) {
        const newCities = region.cities.filter(
          city => !selectedCities.find(c => c.id === city.id)
        );
        onCitiesChange([...selectedCities, ...newCities]);
      }
    }
  };

  const clearAll = () => {
    onCitiesChange([]);
  };

  const getSelectedRegionCities = (): City[] => {
    if (!selectedRegion) return [];
    const region = TURKEY_REGIONS.find(r => r.id === selectedRegion);
    return region ? region.cities : [];
  };

  return (
    <Card className="w-full">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">{t('selectRegion')} ve {t('selectCity')}</h3>
        </div>

        {/* Region Selection */}
        <div className="space-y-2">
          <Label>{t('selectRegion')}</Label>
          <Select value={selectedRegion} onValueChange={handleRegionSelect}>
            <SelectTrigger>
              <SelectValue placeholder={t('selectRegion') + '...'} />
            </SelectTrigger>
            <SelectContent>
              {TURKEY_REGIONS.map((region) => (
                <SelectItem key={region.id} value={region.id}>
                  {region.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* City Selection */}
        {selectedRegion && (
          <div className="space-y-2">
            <Label>Şehir Seçin</Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Select value={selectedCity} onValueChange={handleCitySelect}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Şehir seçin..." />
                  </SelectTrigger>
                  <SelectContent>
                    {getSelectedRegionCities().map((city) => (
                      <SelectItem key={city.id} value={city.id}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button 
                  onClick={addLocation} 
                  disabled={!selectedCity}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Şehir Ekle
                </Button>
              </div>
              
              {selectedCity && (
                <div className="flex gap-2">
                  <Button 
                    onClick={() => setShowDistricts(!showDistricts)} 
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    {showDistricts ? '🔼 İlçeleri Gizle' : '🔽 İlçeleri Göster'}
                  </Button>
                </div>
              )}
            </div>

            {/* District Selection */}
            {showDistricts && (
              <div className="space-y-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <Label className="text-blue-800 font-medium">İlçe Seçin (Opsiyonel)</Label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Select value={selectedDistrict} onValueChange={handleDistrictSelect}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="İlçe seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {(() => {
                          const cities = getSelectedRegionCities();
                          const selectedCityData = cities.find(city => city.id === selectedCity);
                          console.log('🔍 Debug ilçe seçimi:', {
                            selectedCity,
                            cities: cities.map(c => c.name),
                            selectedCityData: selectedCityData?.name,
                            districts: selectedCityData?.districts?.map(d => d.name)
                          });
                          return selectedCityData?.districts?.map((district) => (
                            <SelectItem key={district.id} value={district.id}>
                              {district.name}
                            </SelectItem>
                          ));
                        })()}
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={() => setSelectedDistrict('')} 
                      variant="outline"
                      size="sm"
                    >
                      Temizle
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={addLocation} 
                      disabled={!selectedDistrict}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 flex-1"
                    >
                      İlçe Ekle
                    </Button>
                  </div>
                  
                  <p className="text-xs text-blue-600">
                    💡 İlçe seçmezseniz şehir merkezi analiz edilir.
                  </p>
                </div>
              </div>
            )}

            <Button 
              onClick={addAllCitiesInRegion} 
              variant="secondary" 
              size="sm"
              className="w-full"
            >
              Tüm Bölgeyi Ekle
            </Button>
          </div>
        )}

        {/* Selected Cities */}
        {selectedCities.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Seçilen Şehirler ({selectedCities.length})</Label>
              <Button 
                onClick={clearAll} 
                variant="ghost" 
                size="sm"
                className="text-destructive hover:text-destructive"
              >
                Temizle
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedCities.map((city) => (
                <Badge 
                  key={city.id} 
                  variant="secondary" 
                  className="flex items-center gap-1 pr-1"
                >
                  {city.name}
                  <button
                    onClick={() => removeCity(city.id)}
                    className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Analyze All Button */}
        {selectedCities.length > 0 && (
          <div className="space-y-3">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-100 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-1 bg-blue-100 rounded">
                  <MapPin className="h-4 w-4 text-blue-600" />
                </div>
                <span className="font-semibold text-blue-800">
                  🚀 NASA POWER API ile Analiz
                </span>
              </div>
              <p className="text-sm text-blue-600 mb-3">
                Seçilen {selectedCities.length} şehir için NASA'nın güçlü hava durumu verileriyle risk analizi yapılacak
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs text-blue-700">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Gerçek zamanlı</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>7 günlük geçmiş</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Trend analizi</span>
                </div>
              </div>
            </div>
            
            <Button 
              onClick={onAnalyzeAll} 
              disabled={isAnalyzing}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3"
              size="lg"
            >
              {isAnalyzing ? (
                <>
                  <ChevronDown className="h-4 w-4 animate-spin mr-2" />
                  NASA Verileri Çekiliyor...
                </>
              ) : (
                <>
                  <MapPin className="h-4 w-4 mr-2" />
                  🚀 NASA ile Analiz Et ({selectedCities.length} şehir)
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
