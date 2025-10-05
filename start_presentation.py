#!/usr/bin/env python3
"""
WEATHRİS Sunum Başlatıcı
Hızlı sunum için gerekli paketleri yükler ve Streamlit uygulamasını başlatır
"""

import subprocess
import sys
import os

def install_requirements():
    """Gerekli paketleri yükle"""
    print("📦 Gerekli paketler yükleniyor...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "streamlit_requirements.txt"])
        print("✅ Paketler başarıyla yüklendi!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Paket yükleme hatası: {e}")
        return False

def start_streamlit():
    """Streamlit uygulamasını başlat"""
    print("🚀 Streamlit uygulaması başlatılıyor...")
    try:
        subprocess.run([sys.executable, "-m", "streamlit", "run", "streamlit_app.py", "--server.port", "8501", "--server.address", "localhost"])
    except KeyboardInterrupt:
        print("\n👋 Sunum sonlandırıldı!")

def main():
    print("=" * 60)
    print("🌤️  WEATHRİS - Hava Durumu Risk Analizi Sunumu")
    print("=" * 60)
    
    # Mevcut dizini kontrol et
    if not os.path.exists("streamlit_app.py"):
        print("❌ streamlit_app.py dosyası bulunamadı!")
        print("Lütfen doğru dizinde olduğunuzdan emin olun.")
        return
    
    # Paketleri yükle
    if install_requirements():
        print("\n" + "=" * 60)
        print("🎯 Sunum hazır! Tarayıcınızda açılacak...")
        print("📍 URL: http://localhost:8501")
        print("⏹️  Durdurmak için Ctrl+C tuşlayın")
        print("=" * 60)
        
        # Streamlit'i başlat
        start_streamlit()
    else:
        print("❌ Sunum başlatılamadı!")

if __name__ == "__main__":
    main()
