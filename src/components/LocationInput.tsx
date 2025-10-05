import { MapPin, Search, Globe, Navigation, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/hooks/useLanguage';
import { getAllCities } from '@/data/turkeyRegions';

interface LocationInputProps {
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
}

export function LocationInput({ value, onChange, isLoading = false }: LocationInputProps) {
  const { t } = useLanguage();
  
  // Sadece Türkiye şehirlerini al
  const allCities = getAllCities();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
          <MapPin className="h-5 w-5 text-white" />
        </div>
        <Label htmlFor="location" className="text-lg font-bold text-gray-800 flex items-center gap-2">
          {t('location')}
          {isLoading && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
        </Label>
        <div className="flex items-center gap-1 ml-auto">
          <Globe className="h-4 w-4 text-blue-500" />
          <span className="text-xs font-semibold text-gray-600">Turkey</span>
        </div>
      </div>
      
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-600/20 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <Select value={value} onValueChange={onChange} disabled={isLoading}>
          <SelectTrigger className="relative w-full text-base sm:text-lg py-4 px-6 bg-white/80 backdrop-blur-sm border-2 border-blue-200 hover:border-blue-400 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group-hover:scale-105">
            <div className="flex items-center gap-3">
              {isLoading ? (
                <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
              ) : (
                <Search className="h-5 w-5 text-blue-500" />
              )}
              <SelectValue placeholder={t('locationPlaceholder')} />
            </div>
          </SelectTrigger>
          <SelectContent className="max-h-[400px] bg-white/95 backdrop-blur-xl border-0 shadow-2xl rounded-2xl">
            {/* Sadece Türkiye Şehirleri */}
            {allCities.map((city) => (
              <SelectItem 
                key={city.id} 
                value={`${city.name}, Turkey`}
                className="p-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 rounded-xl m-2 transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg">
                    <Navigation className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold text-gray-800">{city.name}</span>
                    <span className="text-sm text-gray-500 ml-2">({city.region})</span>
                  </div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
