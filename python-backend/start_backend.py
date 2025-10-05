#!/usr/bin/env python3
"""
WEATHRİS Python Backend Starter
Bu script Python backend'i başlatır ve modelleri eğitir
"""

import subprocess
import sys
import os
import time
import requests
from datetime import datetime

def install_requirements():
    """Gerekli paketleri yükle"""
    print("📦 Installing Python requirements...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Requirements installed successfully!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error installing requirements: {e}")
        return False

def start_backend():
    """Backend'i başlat"""
    print("🚀 Starting WEATHRİS Python Backend...")
    print("=" * 50)
    print("🌍 WEATHRİS - AI Weather Risk Analysis")
    print("📊 Machine Learning Backend")
    print("=" * 50)
    print()
    print("🔬 ML Algorithms:")
    print("  • Random Forest Regressor (Temperature, Precipitation)")
    print("  • Gradient Boosting Regressor (Humidity)")
    print("  • Linear Regression (Wind Speed)")
    print()
    print("📈 Features:")
    print("  • Temporal features (day, month, year)")
    print("  • Lag features (1, 2, 3, 7 days)")
    print("  • Rolling averages (3, 7 days)")
    print("  • Seasonal features (sin/cos)")
    print("  • Weather history patterns")
    print()
    print("🌐 Data Sources:")
    print("  • NASA POWER API (Primary)")
    print("  • Synthetic data generation (Fallback)")
    print()
    print("🎯 Risk Analysis:")
    print("  • Very Hot (temperature + humidity)")
    print("  • Very Cold (temperature + wind)")
    print("  • Very Windy (wind speed)")
    print("  • Very Wet (precipitation + humidity)")
    print("  • Very Uncomfortable (comfort zone)")
    print()
    print("🚀 Starting Flask server on http://localhost:5000")
    print("=" * 50)
    
    try:
        subprocess.run([sys.executable, "app.py"])
    except KeyboardInterrupt:
        print("\n🛑 Backend stopped by user")
    except Exception as e:
        print(f"❌ Error starting backend: {e}")

def test_api():
    """API'yi test et"""
    print("🧪 Testing API endpoints...")
    time.sleep(3)  # Backend'in başlaması için bekle
    
    try:
        response = requests.get("http://localhost:5000/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ API is healthy!")
            return True
        else:
            print(f"❌ API health check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ API test failed: {e}")
        return False

if __name__ == "__main__":
    print("🌍 WEATHRİS Python Backend Setup")
    print("=" * 40)
    
    # Requirements yükle
    if not install_requirements():
        print("❌ Failed to install requirements. Exiting...")
        sys.exit(1)
    
    print()
    print("🎯 Backend ready! Starting server...")
    print("=" * 40)
    
    # Backend'i başlat
    start_backend()
