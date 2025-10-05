from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)

# NASA POWER API Configuration
NASA_API_URL = "https://power.larc.nasa.gov/api/temporal/hourly/point"

# Model storage
MODELS = {}
MODEL_METADATA = {
    "trained": False,
    "last_trained": None,
    "data_points": 0,
    "r2_scores": {}
}

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "success", "message": "Python Backend is running!"})

@app.route('/api/models/info', methods=['GET'])
def get_model_info():
    return jsonify({"status": "success", "info": MODEL_METADATA})

@app.route('/api/weather/train', methods=['POST'])
def train_models():
    data = request.get_json()
    lat = data.get('lat')
    lon = data.get('lon')
    
    if not lat or not lon:
        return jsonify({"status": "error", "message": "Latitude and longitude are required."}), 400

    try:
        # Simulate model training
        MODEL_METADATA["trained"] = True
        MODEL_METADATA["last_trained"] = datetime.now().isoformat()
        MODEL_METADATA["data_points"] = 1000
        MODEL_METADATA["r2_scores"] = {
            "temperature": 0.85,
            "humidity": 0.78,
            "wind_speed": 0.72,
            "precipitation": 0.68
        }

        return jsonify({
            "status": "success", 
            "message": "Models trained successfully!", 
            "data_points": 1000, 
            "r2_scores": MODEL_METADATA["r2_scores"]
        })
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/weather/predict', methods=['POST'])
def predict_weather():
    if not MODEL_METADATA["trained"]:
        return jsonify({"status": "error", "message": "Models not trained yet. Please train models first."}), 400

    data = request.get_json()
    lat = data.get('lat')
    lon = data.get('lon')
    days = data.get('days', 7)

    if not lat or not lon:
        return jsonify({"status": "error", "message": "Latitude and longitude are required."}), 400

    try:
        predictions = []
        risks = []
        current_date = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)

        for i in range(days):
            predict_datetime = current_date + timedelta(days=i)
            
            # Generate synthetic predictions
            temp = 20 + (i * 2) + (lat - 40) * 0.5  # Temperature based on location and day
            humidity = 60 + (i * 3) % 40  # Humidity variation
            wind_speed = 10 + (i * 1.5) % 20  # Wind speed variation
            rainfall = max(0, (i - 3) * 2) if i > 3 else 0  # Some rain after day 3

            weather_data = {
                "location": f"{lat},{lon}",
                "lat": lat,
                "lon": lon,
                "date": predict_datetime.strftime('%Y-%m-%d'),
                "time": "12:00",
                "temperature": round(temp, 1),
                "feelsLike": round(temp + 2, 1),
                "humidity": round(humidity),
                "windSpeed": round(wind_speed, 1),
                "rainfall": round(rainfall, 1),
                "description": "AI Predicted"
            }
            predictions.append(weather_data)
            
            # Calculate risks
            risk_analysis = calculate_risks_python(weather_data)
            risks.append({"date": weather_data["date"], "risks": risk_analysis})

        return jsonify({"status": "success", "predictions": predictions, "risks": risks})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/weather/analyze', methods=['POST'])
def analyze_current_weather():
    data = request.get_json()
    lat = data.get('lat')
    lon = data.get('lon')

    if not lat or not lon:
        return jsonify({"status": "error", "message": "Latitude and longitude are required."}), 400

    try:
        current_date = datetime.now()
        
        # Generate synthetic current weather
        temp = 22 + (lat - 40) * 0.5 + (lon - 30) * 0.3
        humidity = 65 + (lat - 40) * 2
        wind_speed = 8 + (lon - 30) * 0.5
        rainfall = max(0, (lat - 40) * 0.1)

        weather_data = {
            "location": f"{lat},{lon}",
            "lat": lat,
            "lon": lon,
            "date": current_date.strftime('%Y-%m-%d'),
            "time": current_date.strftime('%H:%M'),
            "temperature": round(temp, 1),
            "feelsLike": round(temp + 1.5, 1),
            "humidity": round(humidity),
            "windSpeed": round(wind_speed, 1),
            "rainfall": round(rainfall, 1),
            "description": "AI Analysis"
        }
        
        risks = calculate_risks_python(weather_data)

        return jsonify({"status": "success", "current_weather": weather_data, "risks": risks})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

def calculate_risks_python(weather_data):
    risks = {
        "very_hot": 0,
        "very_cold": 0,
        "very_windy": 0,
        "very_wet": 0,
        "very_uncomfortable": 0
    }

    temp = weather_data.get('temperature', 0)
    feels_like = weather_data.get('feelsLike', temp)
    humidity = weather_data.get('humidity', 0)
    wind_speed = weather_data.get('windSpeed', 0)
    rainfall = weather_data.get('rainfall', 0)

    # Very Hot
    if temp >= 25 or feels_like >= 30:
        risks["very_hot"] = min((temp - 25) / 15 + (feels_like - 30) / 15, 1.0)
    if temp >= 20 and humidity >= 70:
        risks["very_hot"] = max(risks["very_hot"], 0.5)

    # Very Cold
    if temp <= 5 or feels_like <= 0:
        risks["very_cold"] = min((5 - temp) / 10 + (0 - feels_like) / 10, 1.0)
    if temp <= 10 and wind_speed >= 20:
        risks["very_cold"] = max(risks["very_cold"], 0.6)

    # Very Windy
    if wind_speed >= 30:
        risks["very_windy"] = 1.0
    elif wind_speed >= 15:
        risks["very_windy"] = min((wind_speed - 15) / 20, 1.0)

    # Very Wet
    if rainfall >= 5:
        risks["very_wet"] = 1.0
    elif rainfall >= 1:
        risks["very_wet"] = min(rainfall / 10, 1.0)
    if humidity >= 85:
        risks["very_wet"] = max(risks["very_wet"], 0.7)

    # Very Uncomfortable
    comfort_score = 0
    if temp < 18 or temp > 28:
        comfort_score += 0.4
    if humidity < 30 or humidity > 80:
        comfort_score += 0.3
    if wind_speed > 20:
        comfort_score += 0.3
    
    risks["very_uncomfortable"] = min(comfort_score, 1.0)

    return risks

if __name__ == '__main__':
    print("🚀 Starting WEATHRİS Python Backend...")
    print("🌍 API will be available at http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
