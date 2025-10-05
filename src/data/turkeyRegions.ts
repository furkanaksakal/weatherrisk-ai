export interface District {
  id: string;
  name: string;
  coordinates: {
    lat: number;
    lon: number;
  };
}

export interface City {
  id: string;
  name: string;
  region: string;
  coordinates: {
    lat: number;
    lon: number;
  };
  districts?: District[];
}

export interface Region {
  id: string;
  name: string;
  cities: City[];
}

export const TURKEY_REGIONS: Region[] = [
  {
    id: 'marmara',
    name: 'Marmara Bölgesi',
    cities: [
      { 
        id: 'istanbul', 
        name: 'İstanbul', 
        region: 'Marmara', 
        coordinates: { lat: 41.0082, lon: 28.9784 },
        districts: [
          { id: 'istanbul-fatih', name: 'Fatih', coordinates: { lat: 41.0082, lon: 28.9784 } },
          { id: 'istanbul-kadikoy', name: 'Kadıköy', coordinates: { lat: 40.9833, lon: 29.0333 } },
          { id: 'istanbul-besiktas', name: 'Beşiktaş', coordinates: { lat: 41.0433, lon: 29.0083 } },
          { id: 'istanbul-sisli', name: 'Şişli', coordinates: { lat: 41.0603, lon: 28.9878 } },
          { id: 'istanbul-beyoglu', name: 'Beyoğlu', coordinates: { lat: 41.0367, lon: 28.9850 } },
          { id: 'istanbul-uskudar', name: 'Üsküdar', coordinates: { lat: 41.0167, lon: 29.0167 } },
          { id: 'istanbul-maltepe', name: 'Maltepe', coordinates: { lat: 40.9333, lon: 29.1500 } },
          { id: 'istanbul-pendik', name: 'Pendik', coordinates: { lat: 40.8833, lon: 29.2333 } }
        ]
      },
      { 
        id: 'ankara', 
        name: 'Ankara', 
        region: 'Marmara', 
        coordinates: { lat: 39.9334, lon: 32.8597 },
        districts: [
          { id: 'ankara-merkez', name: 'Ankara Merkez', coordinates: { lat: 39.9334, lon: 32.8597 } },
          { id: 'ankara-cankaya', name: 'Çankaya', coordinates: { lat: 39.9167, lon: 32.8667 } },
          { id: 'ankara-kecioren', name: 'Keçiören', coordinates: { lat: 40.0167, lon: 32.8500 } },
          { id: 'ankara-mamak', name: 'Mamak', coordinates: { lat: 39.9500, lon: 32.9167 } },
          { id: 'ankara-sincan', name: 'Sincan', coordinates: { lat: 39.9833, lon: 32.5667 } },
          { id: 'ankara-etimesgut', name: 'Etimesgut', coordinates: { lat: 39.9500, lon: 32.6167 } },
          { id: 'ankara-golbasi', name: 'Gölbaşı', coordinates: { lat: 39.7833, lon: 32.8167 } },
          { id: 'ankara-pursaklar', name: 'Pursaklar', coordinates: { lat: 40.0333, lon: 32.8000 } }
        ]
      },
      { 
        id: 'bursa', 
        name: 'Bursa', 
        region: 'Marmara', 
        coordinates: { lat: 40.1826, lon: 29.0665 },
        districts: [
          { id: 'bursa-merkez', name: 'Bursa Merkez', coordinates: { lat: 40.1826, lon: 29.0665 } },
          { id: 'bursa-nilufer', name: 'Nilüfer', coordinates: { lat: 40.2167, lon: 29.0833 } },
          { id: 'bursa-iznik', name: 'İznik', coordinates: { lat: 40.4333, lon: 29.7167 } },
          { id: 'bursa-gemlik', name: 'Gemlik', coordinates: { lat: 40.4333, lon: 29.1500 } },
          { id: 'bursa-mudanya', name: 'Mudanya', coordinates: { lat: 40.3667, lon: 28.9000 } },
          { id: 'bursa-kestel', name: 'Kestel', coordinates: { lat: 40.2000, lon: 29.2167 } },
          { id: 'bursa-inegol', name: 'İnegöl', coordinates: { lat: 40.0833, lon: 29.5167 } },
          { id: 'bursa-yildirim', name: 'Yıldırım', coordinates: { lat: 40.1833, lon: 29.1000 } }
        ]
      },
      { 
        id: 'kocaeli', 
        name: 'Kocaeli', 
        region: 'Marmara', 
        coordinates: { lat: 40.8533, lon: 29.8815 },
        districts: [
          { id: 'kocaeli-merkez', name: 'Kocaeli Merkez', coordinates: { lat: 40.8533, lon: 29.8815 } },
          { id: 'kocaeli-izmit', name: 'İzmit', coordinates: { lat: 40.7667, lon: 29.9167 } },
          { id: 'kocaeli-gebze', name: 'Gebze', coordinates: { lat: 40.8000, lon: 29.4333 } },
          { id: 'kocaeli-derince', name: 'Derince', coordinates: { lat: 40.7667, lon: 29.8167 } },
          { id: 'kocaeli-karamursel', name: 'Karamürsel', coordinates: { lat: 40.6833, lon: 29.6167 } },
          { id: 'kocaeli-golcuk', name: 'Gölcük', coordinates: { lat: 40.7167, lon: 29.8167 } },
          { id: 'kocaeli-kandira', name: 'Kandıra', coordinates: { lat: 41.0667, lon: 30.1500 } },
          { id: 'kocaeli-basiskele', name: 'Başiskele', coordinates: { lat: 40.7000, lon: 29.9167 } }
        ]
      },
      { 
        id: 'sakarya', 
        name: 'Sakarya', 
        region: 'Marmara', 
        coordinates: { lat: 40.7889, lon: 30.4053 },
        districts: [
          { id: 'sakarya-merkez', name: 'Sakarya Merkez', coordinates: { lat: 40.7889, lon: 30.4053 } },
          { id: 'sakarya-adapazari', name: 'Adapazarı', coordinates: { lat: 40.7833, lon: 30.4000 } },
          { id: 'sakarya-akyazi', name: 'Akyazı', coordinates: { lat: 40.6833, lon: 30.6167 } },
          { id: 'sakarya-ferizli', name: 'Ferizli', coordinates: { lat: 40.8667, lon: 30.4833 } },
          { id: 'sakarya-geyve', name: 'Geyve', coordinates: { lat: 40.5167, lon: 30.2833 } },
          { id: 'sakarya-hendek', name: 'Hendek', coordinates: { lat: 40.8000, lon: 30.7500 } },
          { id: 'sakarya-karasu', name: 'Karasu', coordinates: { lat: 41.1000, lon: 30.6833 } },
          { id: 'sakarya-kaynarca', name: 'Kaynarca', coordinates: { lat: 41.0333, lon: 30.3000 } }
        ]
      },
      { 
        id: 'tekirdag', 
        name: 'Tekirdağ', 
        region: 'Marmara', 
        coordinates: { lat: 40.9833, lon: 27.5167 },
        districts: [
          { id: 'tekirdag-merkez', name: 'Tekirdağ Merkez', coordinates: { lat: 40.9833, lon: 27.5167 } },
          { id: 'tekirdag-cerkezkoy', name: 'Çerkezköy', coordinates: { lat: 41.2833, lon: 27.9833 } },
          { id: 'tekirdag-corlu', name: 'Çorlu', coordinates: { lat: 41.1500, lon: 27.8000 } },
          { id: 'tekirdag-ergene', name: 'Ergene', coordinates: { lat: 41.2000, lon: 27.9000 } },
          { id: 'tekirdag-hayrabolu', name: 'Hayrabolu', coordinates: { lat: 41.2167, lon: 27.1000 } },
          { id: 'tekirdag-kapakli', name: 'Kapaklı', coordinates: { lat: 41.3333, lon: 28.0167 } },
          { id: 'tekirdag-malkara', name: 'Malkara', coordinates: { lat: 40.8833, lon: 26.9000 } },
          { id: 'tekirdag-marmaraereglisi', name: 'Marmaraereğlisi', coordinates: { lat: 40.9667, lon: 27.9500 } }
        ]
      },
      { 
        id: 'edirne', 
        name: 'Edirne', 
        region: 'Marmara', 
        coordinates: { lat: 41.6771, lon: 26.5557 },
        districts: [
          { id: 'edirne-merkez', name: 'Edirne Merkez', coordinates: { lat: 41.6771, lon: 26.5557 } },
          { id: 'edirne-enez', name: 'Enez', coordinates: { lat: 40.7167, lon: 26.0833 } },
          { id: 'edirne-havsa', name: 'Havsa', coordinates: { lat: 41.5500, lon: 26.8167 } },
          { id: 'edirne-ipsala', name: 'İpsala', coordinates: { lat: 40.9167, lon: 26.3833 } },
          { id: 'edirne-kesan', name: 'Keşan', coordinates: { lat: 40.8500, lon: 26.6333 } },
          { id: 'edirne-lalapasa', name: 'Lalapaşa', coordinates: { lat: 41.8333, lon: 26.7333 } },
          { id: 'edirne-meric', name: 'Meriç', coordinates: { lat: 41.1833, lon: 26.4167 } },
          { id: 'edirne-suleoglu', name: 'Süloğlu', coordinates: { lat: 41.7667, lon: 26.9167 } }
        ]
      },
      { 
        id: 'kirklareli', 
        name: 'Kırklareli', 
        region: 'Marmara', 
        coordinates: { lat: 41.7350, lon: 27.2256 },
        districts: [
          { id: 'kirklareli-merkez', name: 'Kırklareli Merkez', coordinates: { lat: 41.7350, lon: 27.2256 } },
          { id: 'kirklareli-babaeski', name: 'Babaeski', coordinates: { lat: 41.4333, lon: 27.0833 } },
          { id: 'kirklareli-demirkoy', name: 'Demirköy', coordinates: { lat: 41.8167, lon: 27.7667 } },
          { id: 'kirklareli-kofcaz', name: 'Kofçaz', coordinates: { lat: 41.8500, lon: 27.1500 } },
          { id: 'kirklareli-luleburgaz', name: 'Lüleburgaz', coordinates: { lat: 41.4000, lon: 27.3500 } },
          { id: 'kirklareli-pehlivankoy', name: 'Pehlivanköy', coordinates: { lat: 41.3500, lon: 26.9167 } },
          { id: 'kirklareli-pinarhisar', name: 'Pınarhisar', coordinates: { lat: 41.6167, lon: 27.5167 } },
          { id: 'kirklareli-vize', name: 'Vize', coordinates: { lat: 41.5667, lon: 27.7667 } }
        ]
      },
      { 
        id: 'balikesir', 
        name: 'Balıkesir', 
        region: 'Marmara', 
        coordinates: { lat: 39.6484, lon: 27.8826 },
        districts: [
          { id: 'balikesir-merkez', name: 'Balıkesir Merkez', coordinates: { lat: 39.6484, lon: 27.8826 } },
          { id: 'balikesir-ayvalik', name: 'Ayvalık', coordinates: { lat: 39.3167, lon: 26.7000 } },
          { id: 'balikesir-bandirma', name: 'Bandırma', coordinates: { lat: 40.3500, lon: 27.9667 } },
          { id: 'balikesir-bigadic', name: 'Bigadiç', coordinates: { lat: 39.3833, lon: 28.1333 } },
          { id: 'balikesir-burhaniye', name: 'Burhaniye', coordinates: { lat: 39.5000, lon: 26.9667 } },
          { id: 'balikesir-dursunbey', name: 'Dursunbey', coordinates: { lat: 39.5833, lon: 28.6167 } },
          { id: 'balikesir-edremit', name: 'Edremit', coordinates: { lat: 39.6000, lon: 27.0167 } },
          { id: 'balikesir-erdemli', name: 'Erdemli', coordinates: { lat: 39.7667, lon: 28.2167 } }
        ]
      },
      { 
        id: 'canakkale', 
        name: 'Çanakkale', 
        region: 'Marmara', 
        coordinates: { lat: 40.1553, lon: 26.4142 },
        districts: [
          { id: 'canakkale-merkez', name: 'Çanakkale Merkez', coordinates: { lat: 40.1553, lon: 26.4142 } },
          { id: 'canakkale-ayvacik', name: 'Ayvacık', coordinates: { lat: 39.6000, lon: 26.4000 } },
          { id: 'canakkale-bayramic', name: 'Bayramiç', coordinates: { lat: 39.8167, lon: 26.6167 } },
          { id: 'canakkale-biga', name: 'Biga', coordinates: { lat: 40.2333, lon: 27.2500 } },
          { id: 'canakkale-bozcaada', name: 'Bozcaada', coordinates: { lat: 39.8333, lon: 26.0333 } },
          { id: 'canakkale-ceme', name: 'Çeşme', coordinates: { lat: 38.3167, lon: 26.3167 } },
          { id: 'canakkale-eceabat', name: 'Eceabat', coordinates: { lat: 40.1833, lon: 26.3500 } },
          { id: 'canakkale-gelibolu', name: 'Gelibolu', coordinates: { lat: 40.4000, lon: 26.6667 } }
        ]
      }
    ]
  },
  {
    id: 'ege',
    name: 'Ege Bölgesi',
    cities: [
      { 
        id: 'izmir', 
        name: 'İzmir', 
        region: 'Ege', 
        coordinates: { lat: 38.4192, lon: 27.1287 },
        districts: [
          { id: 'izmir-merkez', name: 'İzmir Merkez', coordinates: { lat: 38.4192, lon: 27.1287 } },
          { id: 'izmir-konak', name: 'Konak', coordinates: { lat: 38.4167, lon: 27.1333 } },
          { id: 'izmir-bornova', name: 'Bornova', coordinates: { lat: 38.4667, lon: 27.2167 } },
          { id: 'izmir-karsiyaka', name: 'Karşıyaka', coordinates: { lat: 38.4500, lon: 27.1167 } },
          { id: 'izmir-bayrakli', name: 'Bayraklı', coordinates: { lat: 38.4333, lon: 27.1667 } },
          { id: 'izmir-buca', name: 'Buca', coordinates: { lat: 38.3833, lon: 27.1667 } },
          { id: 'izmir-gaziemir', name: 'Gaziemir', coordinates: { lat: 38.3167, lon: 27.1500 } },
          { id: 'izmir-cesme', name: 'Çeşme', coordinates: { lat: 38.3167, lon: 26.3167 } }
        ]
      },
      { 
        id: 'manisa', 
        name: 'Manisa', 
        region: 'Ege', 
        coordinates: { lat: 38.6191, lon: 27.4289 },
        districts: [
          { id: 'manisa-merkez', name: 'Manisa Merkez', coordinates: { lat: 38.6191, lon: 27.4289 } },
          { id: 'manisa-ahmetli', name: 'Ahmetli', coordinates: { lat: 38.5167, lon: 27.9333 } },
          { id: 'manisa-akhisar', name: 'Akhisar', coordinates: { lat: 38.9167, lon: 27.8333 } },
          { id: 'manisa-alasehir', name: 'Alaşehir', coordinates: { lat: 38.3500, lon: 28.5167 } },
          { id: 'manisa-demirci', name: 'Demirci', coordinates: { lat: 39.0500, lon: 28.6667 } },
          { id: 'manisa-golmarmara', name: 'Gölmarmara', coordinates: { lat: 38.7167, lon: 27.9167 } },
          { id: 'manisa-gordes', name: 'Gördes', coordinates: { lat: 38.9333, lon: 28.2833 } },
          { id: 'manisa-kirkagac', name: 'Kırkağaç', coordinates: { lat: 39.1000, lon: 27.6667 } }
        ]
      },
      { 
        id: 'aydin', 
        name: 'Aydın', 
        region: 'Ege', 
        coordinates: { lat: 37.8560, lon: 27.8416 },
        districts: [
          { id: 'aydin-merkez', name: 'Aydın Merkez', coordinates: { lat: 37.8560, lon: 27.8416 } },
          { id: 'aydin-bozdogan', name: 'Bozdoğan', coordinates: { lat: 37.6667, lon: 28.3167 } },
          { id: 'aydin-buharkent', name: 'Buharkent', coordinates: { lat: 37.9667, lon: 28.7500 } },
          { id: 'aydin-cine', name: 'Çine', coordinates: { lat: 37.6167, lon: 28.0667 } },
          { id: 'aydin-didim', name: 'Didim', coordinates: { lat: 37.3833, lon: 27.2667 } },
          { id: 'aydin-germencik', name: 'Germencik', coordinates: { lat: 37.8667, lon: 27.6000 } },
          { id: 'aydin-incirliova', name: 'İncirliova', coordinates: { lat: 37.8500, lon: 27.7167 } },
          { id: 'aydin-karpuzlu', name: 'Karpuzlu', coordinates: { lat: 37.5500, lon: 27.8333 } }
        ]
      },
      { 
        id: 'mugla', 
        name: 'Muğla', 
        region: 'Ege', 
        coordinates: { lat: 37.2153, lon: 28.3636 },
        districts: [
          { id: 'mugla-merkez', name: 'Muğla Merkez', coordinates: { lat: 37.2153, lon: 28.3636 } },
          { id: 'mugla-bodrum', name: 'Bodrum', coordinates: { lat: 37.0333, lon: 27.4333 } },
          { id: 'mugla-datca', name: 'Datça', coordinates: { lat: 36.7167, lon: 27.6833 } },
          { id: 'mugla-fethiye', name: 'Fethiye', coordinates: { lat: 36.6167, lon: 29.1167 } },
          { id: 'mugla-kavaklidere', name: 'Kavaklıdere', coordinates: { lat: 37.4333, lon: 28.3500 } },
          { id: 'mugla-koycegiz', name: 'Köyceğiz', coordinates: { lat: 36.9667, lon: 28.6833 } },
          { id: 'mugla-marmaris', name: 'Marmaris', coordinates: { lat: 36.8500, lon: 28.2667 } },
          { id: 'mugla-milas', name: 'Milas', coordinates: { lat: 37.3167, lon: 27.7833 } }
        ]
      },
      { 
        id: 'denizli', 
        name: 'Denizli', 
        region: 'Ege', 
        coordinates: { lat: 37.7765, lon: 29.0864 },
        districts: [
          { id: 'denizli-merkez', name: 'Denizli Merkez', coordinates: { lat: 37.7765, lon: 29.0864 } },
          { id: 'denizli-acipayam', name: 'Acıpayam', coordinates: { lat: 37.4167, lon: 29.3500 } },
          { id: 'denizli-babadas', name: 'Babadağ', coordinates: { lat: 37.8000, lon: 28.8500 } },
          { id: 'denizli-baklan', name: 'Baklan', coordinates: { lat: 37.9833, lon: 29.6167 } },
          { id: 'denizli-bekilli', name: 'Bekilli', coordinates: { lat: 38.2333, lon: 29.4167 } },
          { id: 'denizli-beyagac', name: 'Beyağaç', coordinates: { lat: 37.2167, lon: 28.8667 } },
          { id: 'denizli-bozkurt', name: 'Bozkurt', coordinates: { lat: 37.8167, lon: 29.6167 } },
          { id: 'denizli-buldan', name: 'Buldan', coordinates: { lat: 38.0500, lon: 28.8333 } }
        ]
      },
      { 
        id: 'usak', 
        name: 'Uşak', 
        region: 'Ege', 
        coordinates: { lat: 38.6735, lon: 29.4058 },
        districts: [
          { id: 'usak-merkez', name: 'Uşak Merkez', coordinates: { lat: 38.6735, lon: 29.4058 } },
          { id: 'usak-banaz', name: 'Banaz', coordinates: { lat: 38.7333, lon: 29.7500 } },
          { id: 'usak-esme', name: 'Eşme', coordinates: { lat: 38.4000, lon: 28.9667 } },
          { id: 'usak-karahalli', name: 'Karahallı', coordinates: { lat: 38.3167, lon: 29.4833 } },
          { id: 'usak-sivasli', name: 'Sivaslı', coordinates: { lat: 38.5000, lon: 29.6833 } },
          { id: 'usak-ulubey', name: 'Ulubey', coordinates: { lat: 38.4167, lon: 29.2833 } }
        ]
      },
      { 
        id: 'afyon', 
        name: 'Afyonkarahisar', 
        region: 'Ege', 
        coordinates: { lat: 38.7507, lon: 30.5567 },
        districts: [
          { id: 'afyon-merkez', name: 'Afyonkarahisar Merkez', coordinates: { lat: 38.7507, lon: 30.5567 } },
          { id: 'afyon-basmakci', name: 'Başmakçı', coordinates: { lat: 37.8833, lon: 30.0167 } },
          { id: 'afyon-bayat', name: 'Bayat', coordinates: { lat: 38.9833, lon: 30.9167 } },
          { id: 'afyon-bolvadin', name: 'Bolvadin', coordinates: { lat: 38.7167, lon: 31.0500 } },
          { id: 'afyon-cay', name: 'Çay', coordinates: { lat: 38.5833, lon: 31.0167 } },
          { id: 'afyon-cobanlar', name: 'Çobanlar', coordinates: { lat: 38.7000, lon: 30.7833 } },
          { id: 'afyon-dazkiri', name: 'Dazkırı', coordinates: { lat: 37.9167, lon: 29.8500 } },
          { id: 'afyon-dinar', name: 'Dinar', coordinates: { lat: 38.0667, lon: 30.1667 } }
        ]
      },
      { 
        id: 'kutahya', 
        name: 'Kütahya', 
        region: 'Ege', 
        coordinates: { lat: 39.4242, lon: 29.9833 },
        districts: [
          { id: 'kutahya-merkez', name: 'Kütahya Merkez', coordinates: { lat: 39.4242, lon: 29.9833 } },
          { id: 'kutahya-altintas', name: 'Altıntaş', coordinates: { lat: 39.0667, lon: 30.1167 } },
          { id: 'kutahya-aslanapa', name: 'Aslanapa', coordinates: { lat: 39.2167, lon: 29.8667 } },
          { id: 'kutahya-cavdarhisar', name: 'Çavdarhisar', coordinates: { lat: 39.2000, lon: 29.6167 } },
          { id: 'kutahya-domanic', name: 'Domaniç', coordinates: { lat: 39.8000, lon: 29.6167 } },
          { id: 'kutahya-dumlupinar', name: 'Dumlupınar', coordinates: { lat: 38.8500, lon: 30.1833 } },
          { id: 'kutahya-emet', name: 'Emet', coordinates: { lat: 39.3333, lon: 29.2500 } },
          { id: 'kutahya-gediz', name: 'Gediz', coordinates: { lat: 38.9167, lon: 29.4000 } }
        ]
      }
    ]
  },
  {
    id: 'akdeniz',
    name: 'Akdeniz Bölgesi',
    cities: [
      { 
        id: 'antalya', 
        name: 'Antalya', 
        region: 'Akdeniz', 
        coordinates: { lat: 36.8969, lon: 30.7133 },
        districts: [
          { id: 'antalya-merkez', name: 'Antalya Merkez', coordinates: { lat: 36.8969, lon: 30.7133 } },
          { id: 'antalya-akseki', name: 'Akseki', coordinates: { lat: 37.0500, lon: 31.7833 } },
          { id: 'antalya-alanya', name: 'Alanya', coordinates: { lat: 36.5500, lon: 32.0000 } },
          { id: 'antalya-demre', name: 'Demre', coordinates: { lat: 36.2333, lon: 29.9833 } },
          { id: 'antalya-elmalı', name: 'Elmalı', coordinates: { lat: 36.7333, lon: 29.9167 } },
          { id: 'antalya-finike', name: 'Finike', coordinates: { lat: 36.3000, lon: 30.1500 } },
          { id: 'antalya-gazipasa', name: 'Gazipaşa', coordinates: { lat: 36.2667, lon: 32.3167 } },
          { id: 'antalya-gundogmus', name: 'Gündoğmuş', coordinates: { lat: 36.8167, lon: 31.9833 } }
        ]
      },
      { 
        id: 'mersin', 
        name: 'Mersin', 
        region: 'Akdeniz', 
        coordinates: { lat: 36.8000, lon: 34.6333 },
        districts: [
          { id: 'mersin-merkez', name: 'Mersin Merkez', coordinates: { lat: 36.8000, lon: 34.6333 } },
          { id: 'mersin-akdeniz', name: 'Akdeniz', coordinates: { lat: 36.8000, lon: 34.6333 } },
          { id: 'mersin-anamur', name: 'Anamur', coordinates: { lat: 36.0833, lon: 32.8333 } },
          { id: 'mersin-aydincik', name: 'Aydıncık', coordinates: { lat: 36.1333, lon: 33.3167 } },
          { id: 'mersin-boztepe', name: 'Boztepe', coordinates: { lat: 36.8500, lon: 34.5000 } },
          { id: 'mersin-camliyayla', name: 'Çamlıyayla', coordinates: { lat: 37.1667, lon: 34.6000 } },
          { id: 'mersin-erdemli', name: 'Erdemli', coordinates: { lat: 36.6000, lon: 34.3000 } },
          { id: 'mersin-gulnar', name: 'Gülnar', coordinates: { lat: 36.3333, lon: 33.4000 } }
        ]
      },
      { 
        id: 'adana', 
        name: 'Adana', 
        region: 'Akdeniz', 
        coordinates: { lat: 37.0000, lon: 35.3213 },
        districts: [
          { id: 'adana-merkez', name: 'Adana Merkez', coordinates: { lat: 37.0000, lon: 35.3213 } },
          { id: 'adana-aladag', name: 'Aladağ', coordinates: { lat: 37.5500, lon: 35.7500 } },
          { id: 'adana-ceyhan', name: 'Ceyhan', coordinates: { lat: 37.0167, lon: 35.8167 } },
          { id: 'adana-cukurova', name: 'Çukurova', coordinates: { lat: 37.0000, lon: 35.3213 } },
          { id: 'adana-feke', name: 'Feke', coordinates: { lat: 37.8167, lon: 35.9167 } },
          { id: 'adana-imamoglu', name: 'İmamoğlu', coordinates: { lat: 37.2667, lon: 35.6667 } },
          { id: 'adana-karaisali', name: 'Karaisalı', coordinates: { lat: 37.2500, lon: 35.0833 } },
          { id: 'adana-karataş', name: 'Karataş', coordinates: { lat: 36.5667, lon: 35.3833 } }
        ]
      },
      { 
        id: 'hatay', 
        name: 'Hatay', 
        region: 'Akdeniz', 
        coordinates: { lat: 36.4018, lon: 36.3498 },
        districts: [
          { id: 'hatay-merkez', name: 'Hatay Merkez', coordinates: { lat: 36.4018, lon: 36.3498 } },
          { id: 'hatay-altinozu', name: 'Altınözü', coordinates: { lat: 36.1167, lon: 36.2500 } },
          { id: 'hatay-belen', name: 'Belen', coordinates: { lat: 36.4833, lon: 36.2000 } },
          { id: 'hatay-defne', name: 'Defne', coordinates: { lat: 36.3500, lon: 36.2000 } },
          { id: 'hatay-dortyol', name: 'Dörtyol', coordinates: { lat: 36.8500, lon: 36.2167 } },
          { id: 'hatay-erzin', name: 'Erzin', coordinates: { lat: 36.9500, lon: 36.2000 } },
          { id: 'hatay-hassa', name: 'Hassa', coordinates: { lat: 36.8000, lon: 36.5167 } },
          { id: 'hatay-iskenderun', name: 'İskenderun', coordinates: { lat: 36.5833, lon: 36.1667 } }
        ]
      },
      { 
        id: 'osmaniye', 
        name: 'Osmaniye', 
        region: 'Akdeniz', 
        coordinates: { lat: 37.0742, lon: 36.2478 },
        districts: [
          { id: 'osmaniye-merkez', name: 'Osmaniye Merkez', coordinates: { lat: 37.0742, lon: 36.2478 } },
          { id: 'osmaniye-bahce', name: 'Bahçe', coordinates: { lat: 37.2000, lon: 36.4333 } },
          { id: 'osmaniye-düziçi', name: 'Düziçi', coordinates: { lat: 37.2500, lon: 36.4667 } },
          { id: 'osmaniye-hasanbeyli', name: 'Hasanbeyli', coordinates: { lat: 37.1333, lon: 36.5500 } },
          { id: 'osmaniye-kadirli', name: 'Kadirli', coordinates: { lat: 37.3667, lon: 36.1000 } },
          { id: 'osmaniye-kumkale', name: 'Kumkale', coordinates: { lat: 36.9500, lon: 36.2000 } },
          { id: 'osmaniye-sumbas', name: 'Sumbas', coordinates: { lat: 37.4500, lon: 36.0167 } },
          { id: 'osmaniye-toprakkale', name: 'Toprakkale', coordinates: { lat: 36.8667, lon: 36.1333 } }
        ]
      },
      { 
        id: 'kahramanmaras', 
        name: 'Kahramanmaraş', 
        region: 'Akdeniz', 
        coordinates: { lat: 37.5858, lon: 36.9371 },
        districts: [
          { id: 'kahramanmaras-merkez', name: 'Kahramanmaraş Merkez', coordinates: { lat: 37.5858, lon: 36.9371 } },
          { id: 'kahramanmaras-afsin', name: 'Afşin', coordinates: { lat: 38.2500, lon: 36.9167 } },
          { id: 'kahramanmaras-andirin', name: 'Andırın', coordinates: { lat: 37.5667, lon: 36.3500 } },
          { id: 'kahramanmaras-caglayancerit', name: 'Çağlayancerit', coordinates: { lat: 37.7500, lon: 36.7500 } },
          { id: 'kahramanmaras-ekinözü', name: 'Ekinözü', coordinates: { lat: 38.0667, lon: 37.2000 } },
          { id: 'kahramanmaras-elbistan', name: 'Elbistan', coordinates: { lat: 38.2000, lon: 37.2000 } },
          { id: 'kahramanmaras-goksun', name: 'Göksun', coordinates: { lat: 38.0167, lon: 36.5000 } },
          { id: 'kahramanmaras-nurhak', name: 'Nurhak', coordinates: { lat: 37.9667, lon: 37.4500 } }
        ]
      },
      { 
        id: 'isparta', 
        name: 'Isparta', 
        region: 'Akdeniz', 
        coordinates: { lat: 37.7648, lon: 30.5566 },
        districts: [
          { id: 'isparta-merkez', name: 'Isparta Merkez', coordinates: { lat: 37.7648, lon: 30.5566 } },
          { id: 'isparta-aksu', name: 'Aksu', coordinates: { lat: 37.8000, lon: 30.5333 } },
          { id: 'isparta-atabey', name: 'Atabey', coordinates: { lat: 37.9500, lon: 30.6333 } },
          { id: 'isparta-egirdir', name: 'Eğirdir', coordinates: { lat: 37.8667, lon: 30.8500 } },
          { id: 'isparta-gelendost', name: 'Gelendost', coordinates: { lat: 38.1167, lon: 31.0167 } },
          { id: 'isparta-gonen', name: 'Gönen', coordinates: { lat: 37.9500, lon: 30.5000 } },
          { id: 'isparta-keçiborlu', name: 'Keçiborlu', coordinates: { lat: 37.9500, lon: 30.3000 } },
          { id: 'isparta-senirkent', name: 'Senirkent', coordinates: { lat: 38.1000, lon: 30.5500 } }
        ]
      },
      { 
        id: 'burdur', 
        name: 'Burdur', 
        region: 'Akdeniz', 
        coordinates: { lat: 37.7206, lon: 30.2906 },
        districts: [
          { id: 'burdur-merkez', name: 'Burdur Merkez', coordinates: { lat: 37.7206, lon: 30.2906 } },
          { id: 'burdur-aglasun', name: 'Ağlasun', coordinates: { lat: 37.6500, lon: 30.5333 } },
          { id: 'burdur-altinyayla', name: 'Altınyayla', coordinates: { lat: 37.0167, lon: 29.5500 } },
          { id: 'burdur-bucak', name: 'Bucak', coordinates: { lat: 37.4667, lon: 30.6000 } },
          { id: 'burdur-celtikci', name: 'Çeltikçi', coordinates: { lat: 37.5333, lon: 30.4833 } },
          { id: 'burdur-golhisar', name: 'Gölhisar', coordinates: { lat: 37.1167, lon: 29.5000 } },
          { id: 'burdur-karamanli', name: 'Karamanlı', coordinates: { lat: 37.3667, lon: 30.2667 } },
          { id: 'burdur-kemer', name: 'Kemer', coordinates: { lat: 37.3500, lon: 30.3500 } }
        ]
      }
    ]
  },
  {
    id: 'ic-anadolu',
    name: 'İç Anadolu Bölgesi',
    cities: [
      { 
        id: 'kayseri', 
        name: 'Kayseri', 
        region: 'İç Anadolu', 
        coordinates: { lat: 38.7312, lon: 35.4787 },
        districts: [
          { id: 'kayseri-merkez', name: 'Kayseri Merkez', coordinates: { lat: 38.7312, lon: 35.4787 } },
          { id: 'develi', name: 'Develi', coordinates: { lat: 38.3833, lon: 35.4833 } },
          { id: 'yahyali', name: 'Yahyalı', coordinates: { lat: 38.1000, lon: 35.3667 } },
          { id: 'bunyan', name: 'Bünyan', coordinates: { lat: 38.8500, lon: 35.8500 } },
          { id: 'incesu', name: 'İncesu', coordinates: { lat: 38.6167, lon: 35.1833 } },
          { id: 'hacilar', name: 'Hacılar', coordinates: { lat: 38.6500, lon: 35.4500 } },
          { id: 'kocasinan', name: 'Kocasinan', coordinates: { lat: 38.7500, lon: 35.5000 } },
          { id: 'melikgazi', name: 'Melikgazi', coordinates: { lat: 38.7167, lon: 35.4500 } }
        ]
      },
      { 
        id: 'konya', 
        name: 'Konya', 
        region: 'İç Anadolu', 
        coordinates: { lat: 37.8667, lon: 32.4833 },
        districts: [
          { id: 'konya-merkez', name: 'Konya Merkez', coordinates: { lat: 37.8667, lon: 32.4833 } },
          { id: 'eregli', name: 'Ereğli', coordinates: { lat: 37.5167, lon: 34.0500 } },
          { id: 'aksehir', name: 'Akşehir', coordinates: { lat: 38.3500, lon: 31.4167 } },
          { id: 'beysehir', name: 'Beyşehir', coordinates: { lat: 37.6833, lon: 31.7167 } },
          { id: 'cay', name: 'Çay', coordinates: { lat: 38.5833, lon: 31.0167 } },
          { id: 'celtik', name: 'Çeltik', coordinates: { lat: 39.0167, lon: 31.7833 } },
          { id: 'cumra', name: 'Çumra', coordinates: { lat: 37.5833, lon: 32.7667 } },
          { id: 'derbent', name: 'Derbent', coordinates: { lat: 38.0167, lon: 32.0167 } }
        ]
      },
      { 
        id: 'sivas', 
        name: 'Sivas', 
        region: 'İç Anadolu', 
        coordinates: { lat: 39.7477, lon: 37.0179 },
        districts: [
          { id: 'sivas-merkez', name: 'Sivas Merkez', coordinates: { lat: 39.7477, lon: 37.0179 } },
          { id: 'divrigi', name: 'Divriği', coordinates: { lat: 39.3667, lon: 38.1167 } },
          { id: 'gemerek', name: 'Gemerek', coordinates: { lat: 39.1833, lon: 36.0667 } },
          { id: 'golova', name: 'Gölova', coordinates: { lat: 40.0667, lon: 38.6000 } },
          { id: 'gurun', name: 'Gürün', coordinates: { lat: 38.7167, lon: 37.2667 } },
          { id: 'hafik', name: 'Hafik', coordinates: { lat: 40.0333, lon: 37.4000 } },
          { id: 'imranli', name: 'İmranlı', coordinates: { lat: 39.8667, lon: 38.1167 } },
          { id: 'kangal', name: 'Kangal', coordinates: { lat: 39.2333, lon: 37.3833 } }
        ]
      },
      { 
        id: 'yozgat', 
        name: 'Yozgat', 
        region: 'İç Anadolu', 
        coordinates: { lat: 39.8181, lon: 34.8147 },
        districts: [
          { id: 'yozgat-merkez', name: 'Yozgat Merkez', coordinates: { lat: 39.8181, lon: 34.8147 } },
          { id: 'akdagmadeni', name: 'Akdağmadeni', coordinates: { lat: 39.6667, lon: 35.8833 } },
          { id: 'aydincik', name: 'Aydıncık', coordinates: { lat: 40.1167, lon: 35.2833 } },
          { id: 'bogazliyan', name: 'Boğazlıyan', coordinates: { lat: 39.2000, lon: 35.2000 } },
          { id: 'candir', name: 'Çandır', coordinates: { lat: 39.2500, lon: 35.5167 } },
          { id: 'cayiralan', name: 'Çayıralan', coordinates: { lat: 39.3000, lon: 35.6500 } },
          { id: 'cayirhan', name: 'Çayırhan', coordinates: { lat: 40.0333, lon: 35.1833 } },
          { id: 'cekerek', name: 'Çekerek', coordinates: { lat: 40.0667, lon: 35.5167 } }
        ]
      },
      { 
        id: 'kirsehir', 
        name: 'Kırşehir', 
        region: 'İç Anadolu', 
        coordinates: { lat: 39.1425, lon: 34.1709 },
        districts: [
          { id: 'kirsehir-merkez', name: 'Kırşehir Merkez', coordinates: { lat: 39.1425, lon: 34.1709 } },
          { id: 'akcakent', name: 'Akçakent', coordinates: { lat: 39.6167, lon: 34.1000 } },
          { id: 'akpinar', name: 'Akpınar', coordinates: { lat: 39.4500, lon: 33.9833 } },
          { id: 'boztepe', name: 'Boztepe', coordinates: { lat: 39.2667, lon: 34.2500 } },
          { id: 'cicekdagi', name: 'Çiçekdağı', coordinates: { lat: 39.6000, lon: 34.4000 } },
          { id: 'kaman', name: 'Kaman', coordinates: { lat: 39.3500, lon: 33.7167 } },
          { id: 'mucur', name: 'Mucur', coordinates: { lat: 39.0667, lon: 34.3833 } },
          { id: 'sulakyurt', name: 'Sulakyurt', coordinates: { lat: 39.1833, lon: 33.7167 } }
        ]
      },
      { 
        id: 'nevsehir', 
        name: 'Nevşehir', 
        region: 'İç Anadolu', 
        coordinates: { lat: 38.6939, lon: 34.6857 },
        districts: [
          { id: 'nevsehir-merkez', name: 'Nevşehir Merkez', coordinates: { lat: 38.6939, lon: 34.6857 } },
          { id: 'acigol', name: 'Acıgöl', coordinates: { lat: 38.5500, lon: 34.5167 } },
          { id: 'avanos', name: 'Avanos', coordinates: { lat: 38.7167, lon: 34.8500 } },
          { id: 'derinkuyu', name: 'Derinkuyu', coordinates: { lat: 38.3667, lon: 34.7333 } },
          { id: 'gulsehir', name: 'Gülşehir', coordinates: { lat: 38.7500, lon: 34.6167 } },
          { id: 'hacibektas', name: 'Hacıbektaş', coordinates: { lat: 38.9333, lon: 34.5667 } },
          { id: 'kozakli', name: 'Kozaklı', coordinates: { lat: 39.2167, lon: 34.8500 } },
          { id: 'urgup', name: 'Ürgüp', coordinates: { lat: 38.6333, lon: 34.9167 } }
        ]
      },
      { 
        id: 'aksaray', 
        name: 'Aksaray', 
        region: 'İç Anadolu', 
        coordinates: { lat: 38.3687, lon: 34.0370 },
        districts: [
          { id: 'aksaray-merkez', name: 'Aksaray Merkez', coordinates: { lat: 38.3687, lon: 34.0370 } },
          { id: 'agacoren', name: 'Ağaçören', coordinates: { lat: 38.8667, lon: 33.9167 } },
          { id: 'eskil', name: 'Eskil', coordinates: { lat: 38.4000, lon: 33.4167 } },
          { id: 'gulaga', name: 'Gülağaç', coordinates: { lat: 38.4000, lon: 34.3500 } },
          { id: 'guzelyurt', name: 'Güzelyurt', coordinates: { lat: 38.2667, lon: 34.3667 } },
          { id: 'ortakoy', name: 'Ortaköy', coordinates: { lat: 38.7333, lon: 34.0333 } },
          { id: 'sariyahsi', name: 'Sarıyahşi', coordinates: { lat: 38.9833, lon: 33.8500 } },
          { id: 'sultanhani', name: 'Sultanhanı', coordinates: { lat: 38.2500, lon: 33.5500 } }
        ]
      },
      { 
        id: 'karaman', 
        name: 'Karaman', 
        region: 'İç Anadolu', 
        coordinates: { lat: 37.1759, lon: 33.2287 },
        districts: [
          { id: 'karaman-merkez', name: 'Karaman Merkez', coordinates: { lat: 37.1759, lon: 33.2287 } },
          { id: 'ayranci', name: 'Ayrancı', coordinates: { lat: 37.3667, lon: 33.7000 } },
          { id: 'basyayla', name: 'Başyayla', coordinates: { lat: 36.7500, lon: 32.6833 } },
          { id: 'ermenek', name: 'Ermenek', coordinates: { lat: 36.6500, lon: 32.9000 } },
          { id: 'kazimkarabekir', name: 'Kazımkarabekir', coordinates: { lat: 37.2000, lon: 33.2000 } },
          { id: 'sariveliler', name: 'Sarıveliler', coordinates: { lat: 36.7000, lon: 32.6000 } },
          { id: 'taskent', name: 'Taşkent', coordinates: { lat: 36.9167, lon: 32.5000 } },
          { id: 'yaylapinar', name: 'Yaylapınar', coordinates: { lat: 37.1000, lon: 33.1000 } }
        ]
      }
    ]
  },
  {
    id: 'karadeniz',
    name: 'Karadeniz Bölgesi',
    cities: [
      { 
        id: 'trabzon', 
        name: 'Trabzon', 
        region: 'Karadeniz', 
        coordinates: { lat: 41.0015, lon: 39.7178 },
        districts: [
          { id: 'trabzon-merkez', name: 'Trabzon Merkez', coordinates: { lat: 41.0015, lon: 39.7178 } },
          { id: 'trabzon-akcaabat', name: 'Akçaabat', coordinates: { lat: 41.0167, lon: 39.5667 } },
          { id: 'trabzon-arakli', name: 'Araklı', coordinates: { lat: 40.7333, lon: 40.0500 } },
          { id: 'trabzon-arsin', name: 'Arsin', coordinates: { lat: 40.9500, lon: 39.9333 } },
          { id: 'trabzon-besikduzu', name: 'Beşikdüzü', coordinates: { lat: 41.0500, lon: 39.2333 } },
          { id: 'trabzon-caykara', name: 'Çaykara', coordinates: { lat: 40.7500, lon: 40.2500 } },
          { id: 'trabzon-dernekpazari', name: 'Dernekpazarı', coordinates: { lat: 40.8000, lon: 40.2000 } },
          { id: 'trabzon-düzkoy', name: 'Düzköy', coordinates: { lat: 40.8667, lon: 39.4167 } }
        ]
      },
      { 
        id: 'samsun', 
        name: 'Samsun', 
        region: 'Karadeniz', 
        coordinates: { lat: 41.2928, lon: 36.3313 },
        districts: [
          { id: 'samsun-merkez', name: 'Samsun Merkez', coordinates: { lat: 41.2928, lon: 36.3313 } },
          { id: 'samsun-19mayis', name: '19 Mayıs', coordinates: { lat: 41.5000, lon: 36.0833 } },
          { id: 'samsun-alaçam', name: 'Alaçam', coordinates: { lat: 41.6167, lon: 35.6000 } },
          { id: 'samsun-asarcik', name: 'Asarcık', coordinates: { lat: 41.0333, lon: 36.2000 } },
          { id: 'samsun-atakum', name: 'Atakum', coordinates: { lat: 41.3000, lon: 36.3500 } },
          { id: 'samsun-ayvacik', name: 'Ayvacık', coordinates: { lat: 40.9833, lon: 36.6333 } },
          { id: 'samsun-bafra', name: 'Bafra', coordinates: { lat: 41.5667, lon: 35.9000 } },
          { id: 'samsun-canik', name: 'Canik', coordinates: { lat: 41.2500, lon: 36.3000 } }
        ]
      },
      { 
        id: 'ordu', 
        name: 'Ordu', 
        region: 'Karadeniz', 
        coordinates: { lat: 40.9839, lon: 37.8764 },
        districts: [
          { id: 'ordu-merkez', name: 'Ordu Merkez', coordinates: { lat: 40.9839, lon: 37.8764 } },
          { id: 'ordu-akkus', name: 'Akkış', coordinates: { lat: 40.8000, lon: 37.9500 } },
          { id: 'ordu-altinordu', name: 'Altınordu', coordinates: { lat: 40.9839, lon: 37.8764 } },
          { id: 'ordu-aybasti', name: 'Aybastı', coordinates: { lat: 40.6833, lon: 37.4000 } },
          { id: 'ordu-camas', name: 'Çamaş', coordinates: { lat: 40.9000, lon: 37.5333 } },
          { id: 'ordu-catalpinar', name: 'Çatalpınar', coordinates: { lat: 40.8667, lon: 37.4500 } },
          { id: 'ordu-caybasi', name: 'Çaybaşı', coordinates: { lat: 40.7500, lon: 37.1000 } },
          { id: 'ordu-fatsa', name: 'Fatsa', coordinates: { lat: 41.0333, lon: 37.5000 } }
        ]
      },
      { 
        id: 'giresun', 
        name: 'Giresun', 
        region: 'Karadeniz', 
        coordinates: { lat: 40.9128, lon: 38.3895 },
        districts: [
          { id: 'giresun-merkez', name: 'Giresun Merkez', coordinates: { lat: 40.9128, lon: 38.3895 } },
          { id: 'giresun-alucra', name: 'Alucra', coordinates: { lat: 40.3167, lon: 38.7667 } },
          { id: 'giresun-bulancak', name: 'Bulancak', coordinates: { lat: 40.9333, lon: 38.2333 } },
          { id: 'giresun-camoluk', name: 'Çamoluk', coordinates: { lat: 40.1333, lon: 38.7333 } },
          { id: 'giresun-canakci', name: 'Çanakçı', coordinates: { lat: 40.8500, lon: 38.5167 } },
          { id: 'giresun-dereli', name: 'Dereli', coordinates: { lat: 40.7333, lon: 38.4167 } },
          { id: 'giresun-dogankent', name: 'Doğankent', coordinates: { lat: 40.8000, lon: 38.9167 } },
          { id: 'giresun-espiye', name: 'Espiye', coordinates: { lat: 40.9500, lon: 38.6000 } }
        ]
      },
      { 
        id: 'rize', 
        name: 'Rize', 
        region: 'Karadeniz', 
        coordinates: { lat: 41.0201, lon: 40.5234 },
        districts: [
          { id: 'rize-merkez', name: 'Rize Merkez', coordinates: { lat: 41.0201, lon: 40.5234 } },
          { id: 'rize-ardesen', name: 'Ardeşen', coordinates: { lat: 41.1833, lon: 40.9833 } },
          { id: 'rize-camlihemsin', name: 'Çamlıhemşin', coordinates: { lat: 41.0500, lon: 41.0167 } },
          { id: 'rize-cayeli', name: 'Çayeli', coordinates: { lat: 41.0833, lon: 40.7333 } },
          { id: 'rize-derepazari', name: 'Derepazarı', coordinates: { lat: 41.0167, lon: 40.4167 } },
          { id: 'rize-findikli', name: 'Fındıklı', coordinates: { lat: 41.2667, lon: 41.1500 } },
          { id: 'rize-guneysu', name: 'Güneysu', coordinates: { lat: 40.9833, lon: 40.6000 } },
          { id: 'rize-hemşin', name: 'Hemşin', coordinates: { lat: 41.0500, lon: 40.9000 } }
        ]
      },
      { 
        id: 'artvin', 
        name: 'Artvin', 
        region: 'Karadeniz', 
        coordinates: { lat: 41.1828, lon: 41.8183 },
        districts: [
          { id: 'artvin-merkez', name: 'Artvin Merkez', coordinates: { lat: 41.1828, lon: 41.8183 } },
          { id: 'artvin-arhavi', name: 'Arhavi', coordinates: { lat: 41.3500, lon: 41.3167 } },
          { id: 'artvin-borçka', name: 'Borçka', coordinates: { lat: 41.3667, lon: 41.6667 } },
          { id: 'artvin-hopa', name: 'Hopa', coordinates: { lat: 41.4000, lon: 41.4167 } },
          { id: 'artvin-murgul', name: 'Murgul', coordinates: { lat: 41.2667, lon: 41.7333 } },
          { id: 'artvin-savsat', name: 'Şavşat', coordinates: { lat: 41.2333, lon: 42.3667 } },
          { id: 'artvin-yusufeli', name: 'Yusufeli', coordinates: { lat: 40.8167, lon: 41.5333 } }
        ]
      },
      { 
        id: 'gumushane', 
        name: 'Gümüşhane', 
        region: 'Karadeniz', 
        coordinates: { lat: 40.4603, lon: 39.5086 },
        districts: [
          { id: 'gumushane-merkez', name: 'Gümüşhane Merkez', coordinates: { lat: 40.4603, lon: 39.5086 } },
          { id: 'gumushane-kelkit', name: 'Kelkit', coordinates: { lat: 40.1333, lon: 39.4333 } },
          { id: 'gumushane-kose', name: 'Köse', coordinates: { lat: 40.2167, lon: 39.6500 } },
          { id: 'gumushane-kurtun', name: 'Kürtün', coordinates: { lat: 40.6833, lon: 39.1000 } },
          { id: 'gumushane-siran', name: 'Şiran', coordinates: { lat: 40.1833, lon: 39.1167 } },
          { id: 'gumushane-torul', name: 'Torul', coordinates: { lat: 40.5500, lon: 39.2833 } }
        ]
      },
      { 
        id: 'bayburt', 
        name: 'Bayburt', 
        region: 'Karadeniz', 
        coordinates: { lat: 40.2552, lon: 40.2249 },
        districts: [
          { id: 'bayburt-merkez', name: 'Bayburt Merkez', coordinates: { lat: 40.2552, lon: 40.2249 } },
          { id: 'bayburt-aydintepe', name: 'Aydıntepe', coordinates: { lat: 40.3833, lon: 40.1500 } },
          { id: 'bayburt-demirözü', name: 'Demirözü', coordinates: { lat: 40.1667, lon: 39.9000 } }
        ]
      }
    ]
  },
  {
    id: 'dogu-anadolu',
    name: 'Doğu Anadolu Bölgesi',
    cities: [
      { 
        id: 'erzurum', 
        name: 'Erzurum', 
        region: 'Doğu Anadolu', 
        coordinates: { lat: 39.9334, lon: 41.2767 },
        districts: [
          { id: 'erzurum-merkez', name: 'Erzurum Merkez', coordinates: { lat: 39.9334, lon: 41.2767 } },
          { id: 'erzurum-askale', name: 'Aşkale', coordinates: { lat: 39.9333, lon: 40.7000 } },
          { id: 'erzurum-aziziye', name: 'Aziziye', coordinates: { lat: 39.9500, lon: 41.1000 } },
          { id: 'erzurum-cat', name: 'Çat', coordinates: { lat: 39.6167, lon: 40.9833 } },
          { id: 'erzurum-hinis', name: 'Hınıs', coordinates: { lat: 39.3667, lon: 41.7000 } },
          { id: 'erzurum-horasan', name: 'Horasan', coordinates: { lat: 40.0333, lon: 42.1667 } },
          { id: 'erzurum-ispir', name: 'İspir', coordinates: { lat: 40.4833, lon: 40.9833 } },
          { id: 'erzurum-karakocan', name: 'Karaköse', coordinates: { lat: 39.7167, lon: 42.5000 } }
        ]
      },
      { 
        id: 'erzincan', 
        name: 'Erzincan', 
        region: 'Doğu Anadolu', 
        coordinates: { lat: 39.7500, lon: 39.5000 },
        districts: [
          { id: 'erzincan-merkez', name: 'Erzincan Merkez', coordinates: { lat: 39.7500, lon: 39.5000 } },
          { id: 'erzincan-cayirli', name: 'Çayırlı', coordinates: { lat: 39.8000, lon: 40.0333 } },
          { id: 'erzincan-ilıç', name: 'İliç', coordinates: { lat: 39.4500, lon: 38.5667 } },
          { id: 'erzincan-kemah', name: 'Kemah', coordinates: { lat: 39.6000, lon: 39.0333 } },
          { id: 'erzincan-kemaliye', name: 'Kemaliye', coordinates: { lat: 39.2500, lon: 38.5000 } },
          { id: 'erzincan-otlukbeli', name: 'Otlukbeli', coordinates: { lat: 39.9667, lon: 40.0167 } },
          { id: 'erzincan-refahiye', name: 'Refahiye', coordinates: { lat: 39.9000, lon: 38.7667 } },
          { id: 'erzincan-tercan', name: 'Tercan', coordinates: { lat: 39.7833, lon: 40.3833 } }
        ]
      },
      { 
        id: 'kars', 
        name: 'Kars', 
        region: 'Doğu Anadolu', 
        coordinates: { lat: 40.6013, lon: 43.0975 },
        districts: [
          { id: 'kars-merkez', name: 'Kars Merkez', coordinates: { lat: 40.6013, lon: 43.0975 } },
          { id: 'kars-akyaka', name: 'Akyaka', coordinates: { lat: 40.7500, lon: 43.6167 } },
          { id: 'kars-arpaçay', name: 'Arpaçay', coordinates: { lat: 40.8500, lon: 43.3333 } },
          { id: 'kars-digor', name: 'Digor', coordinates: { lat: 40.3667, lon: 43.4167 } },
          { id: 'kars-kağızman', name: 'Kağızman', coordinates: { lat: 40.1500, lon: 43.1333 } },
          { id: 'kars-sarıkamış', name: 'Sarıkamış', coordinates: { lat: 40.3333, lon: 42.5833 } },
          { id: 'kars-selim', name: 'Selim', coordinates: { lat: 40.4667, lon: 42.7833 } },
          { id: 'kars-susuz', name: 'Susuz', coordinates: { lat: 40.7833, lon: 43.1333 } }
        ]
      },
      { 
        id: 'agri', 
        name: 'Ağrı', 
        region: 'Doğu Anadolu', 
        coordinates: { lat: 39.7191, lon: 43.0503 },
        districts: [
          { id: 'agri-merkez', name: 'Ağrı Merkez', coordinates: { lat: 39.7191, lon: 43.0503 } },
          { id: 'agri-diyadin', name: 'Diyadin', coordinates: { lat: 39.5333, lon: 43.6833 } },
          { id: 'agri-dogubayazit', name: 'Doğubayazıt', coordinates: { lat: 39.5500, lon: 44.0833 } },
          { id: 'agri-eleşkirt', name: 'Eleşkirt', coordinates: { lat: 39.8000, lon: 42.6833 } },
          { id: 'agri-hamur', name: 'Hamur', coordinates: { lat: 39.6167, lon: 42.9833 } },
          { id: 'agri-patnos', name: 'Patnos', coordinates: { lat: 39.2333, lon: 42.8667 } },
          { id: 'agri-taslicay', name: 'Taşlıçay', coordinates: { lat: 39.6333, lon: 43.2167 } },
          { id: 'agri-tutak', name: 'Tutak', coordinates: { lat: 39.5333, lon: 42.7667 } }
        ]
      },
      { 
        id: 'van', 
        name: 'Van', 
        region: 'Doğu Anadolu', 
        coordinates: { lat: 38.4891, lon: 43.4089 },
        districts: [
          { id: 'van-merkez', name: 'Van Merkez', coordinates: { lat: 38.4891, lon: 43.4089 } },
          { id: 'van-bahçesaray', name: 'Bahçesaray', coordinates: { lat: 38.1167, lon: 42.8000 } },
          { id: 'van-başkale', name: 'Başkale', coordinates: { lat: 38.0500, lon: 44.0167 } },
          { id: 'van-çaldıran', name: 'Çaldıran', coordinates: { lat: 39.1333, lon: 43.9167 } },
          { id: 'van-çatak', name: 'Çatak', coordinates: { lat: 38.0000, lon: 43.3167 } },
          { id: 'van-edremit', name: 'Edremit', coordinates: { lat: 38.4167, lon: 43.2500 } },
          { id: 'van-ercis', name: 'Erciş', coordinates: { lat: 39.0333, lon: 43.3500 } },
          { id: 'van-gevaş', name: 'Gevaş', coordinates: { lat: 38.3000, lon: 43.1000 } }
        ]
      },
      { 
        id: 'bitlis', 
        name: 'Bitlis', 
        region: 'Doğu Anadolu', 
        coordinates: { lat: 38.4000, lon: 42.1167 },
        districts: [
          { id: 'bitlis-merkez', name: 'Bitlis Merkez', coordinates: { lat: 38.4000, lon: 42.1167 } },
          { id: 'bitlis-adilcevaz', name: 'Adilcevaz', coordinates: { lat: 38.8000, lon: 42.7333 } },
          { id: 'bitlis-ahlat', name: 'Ahlat', coordinates: { lat: 38.7500, lon: 42.5000 } },
          { id: 'bitlis-güroymak', name: 'Güroymak', coordinates: { lat: 38.6167, lon: 42.0167 } },
          { id: 'bitlis-hizan', name: 'Hizan', coordinates: { lat: 38.2167, lon: 42.4167 } },
          { id: 'bitlis-mutki', name: 'Mutki', coordinates: { lat: 38.4167, lon: 41.9167 } },
          { id: 'bitlis-tatvan', name: 'Tatvan', coordinates: { lat: 38.5000, lon: 42.2833 } }
        ]
      },
      { 
        id: 'mus', 
        name: 'Muş', 
        region: 'Doğu Anadolu', 
        coordinates: { lat: 38.9462, lon: 41.7539 },
        districts: [
          { id: 'mus-merkez', name: 'Muş Merkez', coordinates: { lat: 38.9462, lon: 41.7539 } },
          { id: 'mus-bulanik', name: 'Bulanık', coordinates: { lat: 39.0833, lon: 42.2667 } },
          { id: 'mus-haskoy', name: 'Hasköy', coordinates: { lat: 38.6833, lon: 41.6833 } },
          { id: 'mus-korkut', name: 'Korkut', coordinates: { lat: 38.7333, lon: 41.7833 } },
          { id: 'mus-malazgirt', name: 'Malazgirt', coordinates: { lat: 39.1500, lon: 42.5333 } },
          { id: 'mus-varto', name: 'Varto', coordinates: { lat: 39.1667, lon: 41.4500 } }
        ]
      }
    ]
  },
  {
    id: 'guneydogu-anadolu',
    name: 'Güneydoğu Anadolu Bölgesi',
    cities: [
      { 
        id: 'gaziantep', 
        name: 'Gaziantep', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.0662, lon: 37.3833 },
        districts: [
          { id: 'gaziantep-merkez', name: 'Gaziantep Merkez', coordinates: { lat: 37.0662, lon: 37.3833 } },
          { id: 'gaziantep-araban', name: 'Araban', coordinates: { lat: 37.4167, lon: 37.6833 } },
          { id: 'gaziantep-islahiye', name: 'İslahiye', coordinates: { lat: 37.0167, lon: 36.6333 } },
          { id: 'gaziantep-karkamis', name: 'Karkamış', coordinates: { lat: 36.8333, lon: 37.9833 } },
          { id: 'gaziantep-nizip', name: 'Nizip', coordinates: { lat: 37.0167, lon: 37.8000 } },
          { id: 'gaziantep-nurdağı', name: 'Nurdağı', coordinates: { lat: 37.1833, lon: 36.7333 } },
          { id: 'gaziantep-oguzeli', name: 'Oğuzeli', coordinates: { lat: 36.9667, lon: 37.5167 } },
          { id: 'gaziantep-sahinbey', name: 'Şahinbey', coordinates: { lat: 37.0662, lon: 37.3833 } }
        ]
      },
      { 
        id: 'sanliurfa', 
        name: 'Şanlıurfa', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.1591, lon: 38.7969 },
        districts: [
          { id: 'sanliurfa-merkez', name: 'Şanlıurfa Merkez', coordinates: { lat: 37.1591, lon: 38.7969 } },
          { id: 'sanliurfa-akçakale', name: 'Akçakale', coordinates: { lat: 36.7167, lon: 38.9500 } },
          { id: 'sanliurfa-birecik', name: 'Birecik', coordinates: { lat: 37.0167, lon: 37.9833 } },
          { id: 'sanliurfa-bozova', name: 'Bozova', coordinates: { lat: 37.3667, lon: 38.5167 } },
          { id: 'sanliurfa-ceylanpinar', name: 'Ceylanpınar', coordinates: { lat: 36.8500, lon: 40.0500 } },
          { id: 'sanliurfa-eyyubiye', name: 'Eyyübiye', coordinates: { lat: 37.1591, lon: 38.7969 } },
          { id: 'sanliurfa-haliliye', name: 'Haliliye', coordinates: { lat: 37.1591, lon: 38.7969 } },
          { id: 'sanliurfa-harran', name: 'Harran', coordinates: { lat: 36.8667, lon: 39.0333 } }
        ]
      },
      { 
        id: 'diyarbakir', 
        name: 'Diyarbakır', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.9144, lon: 40.2306 },
        districts: [
          { id: 'diyarbakir-merkez', name: 'Diyarbakır Merkez', coordinates: { lat: 37.9144, lon: 40.2306 } },
          { id: 'diyarbakir-baglar', name: 'Bağlar', coordinates: { lat: 37.9144, lon: 40.2306 } },
          { id: 'diyarbakir-bismil', name: 'Bismil', coordinates: { lat: 37.8500, lon: 40.6667 } },
          { id: 'diyarbakir-cermik', name: 'Çermik', coordinates: { lat: 38.1333, lon: 39.4500 } },
          { id: 'diyarbakir-cinar', name: 'Çınar', coordinates: { lat: 37.7167, lon: 40.4167 } },
          { id: 'diyarbakir-cungus', name: 'Çüngüş', coordinates: { lat: 38.2167, lon: 39.2833 } },
          { id: 'diyarbakir-dicle', name: 'Dicle', coordinates: { lat: 38.3667, lon: 40.0667 } },
          { id: 'diyarbakir-egil', name: 'Eğil', coordinates: { lat: 38.2500, lon: 40.0833 } }
        ]
      },
      { 
        id: 'mardin', 
        name: 'Mardin', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.3212, lon: 40.7245 },
        districts: [
          { id: 'mardin-merkez', name: 'Mardin Merkez', coordinates: { lat: 37.3212, lon: 40.7245 } },
          { id: 'mardin-artuklu', name: 'Artuklu', coordinates: { lat: 37.3212, lon: 40.7245 } },
          { id: 'mardin-dargecit', name: 'Dargeçit', coordinates: { lat: 37.5500, lon: 41.7167 } },
          { id: 'mardin-derik', name: 'Derik', coordinates: { lat: 37.3667, lon: 40.2667 } },
          { id: 'mardin-kiziltepe', name: 'Kızıltepe', coordinates: { lat: 37.1833, lon: 40.5833 } },
          { id: 'mardin-mazidagi', name: 'Mazıdağı', coordinates: { lat: 37.4833, lon: 40.4833 } },
          { id: 'mardin-midyat', name: 'Midyat', coordinates: { lat: 37.4167, lon: 41.3500 } },
          { id: 'mardin-nusaybin', name: 'Nusaybin', coordinates: { lat: 37.0667, lon: 41.2167 } }
        ]
      },
      { 
        id: 'batman', 
        name: 'Batman', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.8812, lon: 41.1351 },
        districts: [
          { id: 'batman-merkez', name: 'Batman Merkez', coordinates: { lat: 37.8812, lon: 41.1351 } },
          { id: 'batman-besiri', name: 'Beşiri', coordinates: { lat: 37.9167, lon: 41.2833 } },
          { id: 'batman-gercus', name: 'Gercüş', coordinates: { lat: 37.5833, lon: 41.2667 } },
          { id: 'batman-hasankeyf', name: 'Hasankeyf', coordinates: { lat: 37.7167, lon: 41.4167 } },
          { id: 'batman-kozcagiz', name: 'Kozluk', coordinates: { lat: 38.2000, lon: 41.4500 } },
          { id: 'batman-sason', name: 'Sason', coordinates: { lat: 38.3333, lon: 41.4167 } }
        ]
      },
      { 
        id: 'siirt', 
        name: 'Siirt', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.9333, lon: 41.9500 },
        districts: [
          { id: 'siirt-merkez', name: 'Siirt Merkez', coordinates: { lat: 37.9333, lon: 41.9500 } },
          { id: 'siirt-baykan', name: 'Baykan', coordinates: { lat: 38.1667, lon: 41.7833 } },
          { id: 'siirt-ertem', name: 'Eruh', coordinates: { lat: 37.7500, lon: 42.1667 } },
          { id: 'siirt-kurtalan', name: 'Kurtalan', coordinates: { lat: 37.9167, lon: 41.7000 } },
          { id: 'siirt-pervari', name: 'Pervari', coordinates: { lat: 37.9333, lon: 42.5500 } },
          { id: 'siirt-sirvan', name: 'Şirvan', coordinates: { lat: 38.0667, lon: 42.0167 } }
        ]
      },
      { 
        id: 'sirnak', 
        name: 'Şırnak', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.5167, lon: 42.4500 },
        districts: [
          { id: 'sirnak-merkez', name: 'Şırnak Merkez', coordinates: { lat: 37.5167, lon: 42.4500 } },
          { id: 'sirnak-beytussebap', name: 'Beytüşşebap', coordinates: { lat: 37.5833, lon: 43.1667 } },
          { id: 'sirnak-cizre', name: 'Cizre', coordinates: { lat: 37.3333, lon: 42.1833 } },
          { id: 'sirnak-güçlükonak', name: 'Güçlükonak', coordinates: { lat: 37.4667, lon: 41.9167 } },
          { id: 'sirnak-idil', name: 'İdil', coordinates: { lat: 37.3333, lon: 41.8833 } },
          { id: 'sirnak-silopi', name: 'Silopi', coordinates: { lat: 37.2500, lon: 42.4667 } },
          { id: 'sirnak-uludere', name: 'Uludere', coordinates: { lat: 37.4500, lon: 42.8500 } }
        ]
      },
      { 
        id: 'hakkari', 
        name: 'Hakkari', 
        region: 'Güneydoğu Anadolu', 
        coordinates: { lat: 37.5833, lon: 43.7333 },
        districts: [
          { id: 'hakkari-merkez', name: 'Hakkari Merkez', coordinates: { lat: 37.5833, lon: 43.7333 } },
          { id: 'hakkari-çukurca', name: 'Çukurca', coordinates: { lat: 37.2500, lon: 43.6167 } },
          { id: 'hakkari-şemdinli', name: 'Şemdinli', coordinates: { lat: 37.3000, lon: 44.5667 } },
          { id: 'hakkari-yüksekova', name: 'Yüksekova', coordinates: { lat: 37.7500, lon: 44.2833 } }
        ]
      }
    ]
  }
];

export const getAllCities = (): City[] => {
  return TURKEY_REGIONS.flatMap(region => region.cities);
};

export const getCitiesByRegion = (regionId: string): City[] => {
  const region = TURKEY_REGIONS.find(r => r.id === regionId);
  return region ? region.cities : [];
};

export const getRegionById = (regionId: string): Region | undefined => {
  return TURKEY_REGIONS.find(r => r.id === regionId);
};

export const getCityById = (cityId: string): City | undefined => {
  return getAllCities().find(city => city.id === cityId);
};
