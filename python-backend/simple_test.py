#!/usr/bin/env python3
"""
Basit Python test - gerekli modüllerin yüklü olup olmadığını kontrol eder
"""

def test_imports():
    try:
        print("🔍 Modül testleri başlatılıyor...")
        
        # Temel modüller
        import sys
        print(f"✅ Python {sys.version}")
        
        import os
        print("✅ os modülü")
        
        import json
        print("✅ json modülü")
        
        import datetime
        print("✅ datetime modülü")
        
        # HTTP istekleri
        try:
            import requests
            print("✅ requests modülü")
        except ImportError:
            print("❌ requests modülü eksik")
            return False
        
        # Flask
        try:
            import flask
            print("✅ flask modülü")
        except ImportError:
            print("❌ flask modülü eksik")
            return False
        
        # Flask CORS
        try:
            import flask_cors
            print("✅ flask_cors modülü")
        except ImportError:
            print("❌ flask_cors modülü eksik")
            return False
        
        # Veri işleme
        try:
            import pandas
            print("✅ pandas modülü")
        except ImportError:
            print("❌ pandas modülü eksik")
            return False
        
        try:
            import numpy
            print("✅ numpy modülü")
        except ImportError:
            print("❌ numpy modülü eksik")
            return False
        
        # Machine Learning
        try:
            import sklearn
            print("✅ scikit-learn modülü")
        except ImportError:
            print("❌ scikit-learn modülü eksik")
            return False
        
        print("\n🎉 Tüm modüller başarıyla yüklendi!")
        return True
        
    except Exception as e:
        print(f"❌ Hata: {e}")
        return False

def test_simple_api():
    """Basit API testi"""
    try:
        print("\n🌐 Basit API testi...")
        
        from flask import Flask, jsonify
        from flask_cors import CORS
        
        app = Flask(__name__)
        CORS(app)
        
        @app.route('/test')
        def test():
            return jsonify({
                'status': 'success',
                'message': 'Python backend çalışıyor!',
                'timestamp': datetime.datetime.now().isoformat()
            })
        
        print("✅ Flask uygulaması oluşturuldu")
        print("✅ CORS etkinleştirildi")
        print("✅ Test endpoint'i hazır")
        
        return True
        
    except Exception as e:
        print(f"❌ API test hatası: {e}")
        return False

if __name__ == "__main__":
    print("🚀 WEATHRİS Python Backend Test")
    print("=" * 40)
    
    # Modül testleri
    if test_imports():
        print("\n" + "=" * 40)
        # API testi
        if test_simple_api():
            print("\n🎯 Backend hazır! Şimdi çalıştırabilirsin:")
            print("   python app.py")
        else:
            print("\n❌ API testi başarısız")
    else:
        print("\n❌ Modül testleri başarısız")
        print("Lütfen eksik modülleri yükleyin:")
        print("pip install requests flask flask-cors pandas numpy scikit-learn")
