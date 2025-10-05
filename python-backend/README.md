# WEATHRİS Python Backend

## 🤖 Machine Learning Backend

Bu Python backend, WEATHRİS projesi için Machine Learning modelleri ve hava durumu analizi sağlar.

## 🚀 Hızlı Başlangıç

### 1. Python Kurulumu
```bash
# Python 3.8+ gerekli
python --version
```

### 2. Gerekli Paketleri Yükle
```bash
pip install -r requirements.txt
```

### 3. Backend'i Başlat
```bash
python start_backend.py
```

Veya doğrudan:
```bash
python app.py
```

## 📊 Machine Learning Modelleri

### Kullanılan Algoritmalar:
- **Random Forest Regressor**: Sıcaklık ve yağış tahmini
- **Gradient Boosting Regressor**: Nem tahmini  
- **Linear Regression**: Rüzgar hızı tahmini

### Özellik Mühendisliği:
- Temporal features (gün, ay, yıl)
- Lag features (1, 2, 3, 7 gün)
- Rolling averages (3, 7 gün)
- Seasonal features (sin/cos)
- Weather history patterns

### Veri Kaynakları:
- **NASA POWER API** (Birincil)
- **Synthetic data generation** (Fallback)

## 🔧 API Endpoints

### Health Check
```
GET /api/health
```

### Model Eğitimi
```
POST /api/weather/train
{
  "latitude": 39.9334,
  "longitude": 32.8597
}
```

### Hava Durumu Tahmini
```
POST /api/weather/predict
{
  "latitude": 39.9334,
  "longitude": 32.8597,
  "days": 7
}
```

### Mevcut Hava Durumu Analizi
```
POST /api/weather/analyze
{
  "latitude": 39.9334,
  "longitude": 32.8597
}
```

### Model Bilgileri
```
GET /api/models/info
```

## 🎯 Risk Analizi

### Risk Kategorileri:
1. **Very Hot**: Sıcaklık + nem kombinasyonu
2. **Very Cold**: Sıcaklık + rüzgar kombinasyonu
3. **Very Windy**: Rüzgar hızı analizi
4. **Very Wet**: Yağış + nem kombinasyonu
5. **Very Uncomfortable**: Konfor bölgesi analizi

## 📈 Performans

- **R2 Score**: Model doğruluğu değerlendirmesi
- **Cross-validation**: Model güvenilirliği
- **Feature importance**: Özellik önem sıralaması

## 🔬 Kullanılan Kütüphaneler

- **scikit-learn 1.3.0**: Machine Learning algoritmaları
- **pandas 2.1.1**: Veri işleme
- **numpy 1.24.3**: Sayısal hesaplamalar
- **xgboost 1.7.6**: Gradient boosting
- **lightgbm 4.0.0**: Light gradient boosting
- **tensorflow 2.13.0**: Deep learning (opsiyonel)
- **Flask 2.3.3**: Web API framework

## 🌐 CORS Desteği

Frontend ile iletişim için CORS etkinleştirilmiştir.

## 📝 Loglar

Backend çalışırken detaylı loglar konsola yazdırılır:
- Model eğitimi süreci
- API çağrıları
- Hata mesajları
- Performans metrikleri

## 🚨 Hata Yönetimi

- NASA API hatalarında sentetik veri üretimi
- Model eğitimi hatalarında fallback mekanizması
- API timeout koruması
- Detaylı hata mesajları

## 🔄 Otomatik Yeniden Eğitim

Modeller her 24 saatte bir otomatik olarak yeniden eğitilebilir.

## 📊 Veri Kalitesi

- **NASA POWER API**: Yüksek kaliteli uydu verileri
- **Synthetic data**: Gerçekçi mevsimsel varyasyonlar
- **Data validation**: Giriş verisi doğrulama
- **Outlier detection**: Aykırı değer tespiti
