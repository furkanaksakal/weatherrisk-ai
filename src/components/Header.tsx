import { useLanguage } from '@/hooks/useLanguage';
import { Cloud, Globe, Zap, Shield, BarChart3, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

interface HeaderProps {
  isDemoMode: boolean;
}

export function Header({ isDemoMode }: HeaderProps) {
  const { language, setLanguage, t, availableLanguages } = useLanguage();

  return (
    <header className="border-b border-white/30 bg-white/60 backdrop-blur-xl sticky top-0 z-50 shadow-2xl">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 via-cyan-50/30 to-emerald-50/50 pointer-events-none"></div>
      <div className="container mx-auto px-4 py-4 sm:py-6 relative">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative p-0 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-2xl group-hover:scale-110 transition-transform duration-300">
                {/* Yeni Logo PNG - Çok Büyük - Tıklanabilir */}
                <a 
                  href="/" 
                  className="block cursor-pointer"
                  title="Anasayfaya Git"
                >
                  <img 
                    src="/logo.png" 
                    alt="WeatherRisk Logo" 
                    className="h-16 w-16 sm:h-20 sm:w-20 animate-pulse object-cover rounded-2xl hover:opacity-90 transition-opacity duration-300"
                  />
                </a>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent animate-text-glow">
                  {t('appName')}
                </h1>
                <div className="flex items-center gap-1">
                  <Sparkles className="h-4 w-4 text-yellow-500 animate-bounce" />
                  <Zap className="h-4 w-4 text-orange-500 animate-pulse" />
                </div>
              </div>
              <p className="text-sm sm:text-base text-gray-600 font-semibold hidden sm:block">
                {t('tagline')}
              </p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Shield className="h-3 w-3 text-green-500" />
                <span>NASA POWER API</span>
                <BarChart3 className="h-3 w-3 text-blue-500" />
                <span>Real-time Analytics</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 sm:gap-6">
            {/* Demo Mode Badge */}
            {isDemoMode && (
              <Badge variant="secondary" className="animate-pulse bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 border-orange-200 px-4 py-2 rounded-xl shadow-lg font-semibold">
                <Zap className="h-3 w-3 mr-1" />
                {t('demoMode')}
              </Badge>
            )}

            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 sm:gap-3 px-4 sm:px-6 py-2 sm:py-3 bg-white/80 hover:bg-white border-2 border-blue-200 hover:border-blue-400 text-blue-700 hover:text-blue-800 font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                  <Globe className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="hidden sm:inline text-lg">
                    {availableLanguages.find(l => l.code === language)?.flag}
                  </span>
                  <span className="text-sm font-bold">Language</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 bg-white/95 backdrop-blur-xl border-0 shadow-2xl rounded-2xl max-h-[400px] overflow-y-auto">
                {availableLanguages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => {
                      console.log('🌍 Dil seçildi:', lang.code, lang.name);
                      setLanguage(lang.code as any);
                    }}
                    className={`p-4 rounded-xl m-2 transition-all duration-300 ${
                      language === lang.code 
                        ? 'bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-200 shadow-lg' 
                        : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50'
                    }`}
                  >
                    <span className="mr-3 text-2xl">{lang.flag}</span>
                    <span className="font-semibold text-gray-700">{lang.name}</span>
                    {language === lang.code && (
                      <div className="ml-auto">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      </div>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

      </div>
    </header>
  );
}
