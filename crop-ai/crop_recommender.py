import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib
import json
import requests

class CropRecommender:
    def __init__(self):
        self.model = None
        self.model_accuracy = 0
        self.load_and_train_model()
    
    def load_and_train_model(self):
        """Load the dataset and train the model"""
        try:
            # Load the dataset
            df = pd.read_csv('Crop_classification.csv')
            print(f"Dataset loaded with {len(df)} samples")
            
            # Prepare features and target
            X = df.drop('label', axis=1)
            y = df['label']
            
            print(f"Features: {list(X.columns)}")
            print(f"Crop labels: {y.unique()}")
            
            # Split the data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42, stratify=y
            )
            
            # Train Random Forest model (better than Decision Tree)
            self.model = RandomForestClassifier(
                n_estimators=100, 
                random_state=42, 
                max_depth=10
            )
            self.model.fit(X_train, y_train)
            
            # Evaluate the model
            y_pred = self.model.predict(X_test)
            self.model_accuracy = accuracy_score(y_test, y_pred)
            
            print(f"Model Accuracy: {self.model_accuracy:.2%}")
            print("Classification Report:")
            print(classification_report(y_test, y_pred))
            
            # Save the new model
            joblib.dump(self.model, 'crop_classifier_new.pkl')
            print("New model saved as 'crop_classifier_new.pkl'")
            
        except Exception as e:
            print(f"Error training model: {e}")
    
    def predict_crop(self, N, P, K, temperature, humidity, ph, rainfall):
        """Predict the best crop based on input parameters"""
        if self.model is None:
            return "Model not loaded"
        
        try:
            # Create input dataframe
            input_data = pd.DataFrame([[N, P, K, temperature, humidity, ph, rainfall]], 
                                    columns=['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'])
            
            # Make prediction
            prediction = self.model.predict(input_data)[0]
            
            # Get prediction probabilities for confidence
            probabilities = self.model.predict_proba(input_data)[0]
            confidence = max(probabilities) * 100
            
            return {
                'crop': prediction,
                'confidence': round(confidence, 2),
                'all_probabilities': dict(zip(self.model.classes_, probabilities))
            }
        except Exception as e:
            print(f"Error making prediction: {e}")
            return None
    
    def get_weather_data(self, district, api_key='699509520b6392dc5c845fb2007ad102'):
        """Get weather data for a district using OpenWeatherMap API"""
        if not api_key:
            # Return sample weather data if no API key provided
            return {
                'temperature': 25.0,  # Celsius
                'humidity': 80.0,     # Percentage
                'rainfall': 150.0     # mm (approximated)
            }
        
        try:
            base_url = "https://api.openweathermap.org/data/2.5/weather?"
            complete_url = f"{base_url}q={district}&appid={api_key}&units=metric"
            
            response = requests.get(complete_url)
            if response.status_code == 200:
                data = response.json()
                return {
                    'temperature': data['main']['temp'],
                    'humidity': data['main']['humidity'],
                    'rainfall': data.get('rain', {}).get('1h', 0) * 24 * 30  # Convert to monthly estimate
                }
            else:
                print(f"Weather API error: {response.status_code}")
                return self.get_weather_data(district)  # Return default values
        except Exception as e:
            print(f"Error fetching weather data: {e}")
            return self.get_weather_data(district)  # Return default values
    
    def get_crop_recommendation_with_weather(self, N, P, K, ph, district="Chennai", api_key=None):
        """Get crop recommendation including weather data"""
        weather = self.get_weather_data(district, api_key)
        
        recommendation = self.predict_crop(
            N, P, K, 
            weather['temperature'], 
            weather['humidity'], 
            ph, 
            weather['rainfall']
        )
        
        if recommendation:
            recommendation['weather_data'] = weather
            recommendation['location'] = district
            
        return recommendation


def test_crop_recommender():
    """Test the crop recommendation system"""
    print("Testing Crop Recommendation System...")
    recommender = CropRecommender()
    
    # Test case 1: Parameters favorable for rice
    print("\n--- Test 1: Rice-favorable conditions ---")
    result = recommender.predict_crop(90, 42, 43, 21, 82, 6.5, 203)
    print(f"Prediction: {result}")
    
    # Test case 2: Parameters favorable for maize
    print("\n--- Test 2: Maize-favorable conditions ---")
    result = recommender.predict_crop(78, 48, 22, 23, 63, 6.2, 70)
    print(f"Prediction: {result}")
    
    # Test case 3: With weather integration
    print("\n--- Test 3: With weather data integration ---")
    result = recommender.get_crop_recommendation_with_weather(
        N=85, P=45, K=35, ph=6.8, district="Chennai"
    )
    print(f"Weather-integrated prediction: {result}")

if __name__ == "__main__":
    test_crop_recommender()
