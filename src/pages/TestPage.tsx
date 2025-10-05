import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';

const TestPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-6xl font-bold mb-8">
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            WEATHRİS
          </span>
        </h1>
        <p className="text-2xl mb-8">Ultra Profesyonel Hava Durumu Risk Analizi</p>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 max-w-md mx-auto">
          <h2 className="text-xl font-semibold mb-4">Test Başarılı! ✅</h2>
          <p className="text-white/80">
            Proje çalışıyor! Şimdi tüm özellikler aktifleştirilecek.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TestPage;
