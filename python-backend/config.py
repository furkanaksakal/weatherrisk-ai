import os

class Config:
    OPENWEATHER_API_KEY = os.getenv('OPENWEATHER_API_KEY', '')
    FLASK_ENV = os.getenv('FLASK_ENV', 'development')
    FLASK_DEBUG = os.getenv('FLASK_DEBUG', 'True').lower() == 'true'
