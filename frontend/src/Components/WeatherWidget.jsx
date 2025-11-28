import React, { useState, useEffect } from 'react';
import './WeatherWidget.css';

const WeatherWidget = ({ location, weatherData }) => {
  const [forecast, setForecast] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location?.coordinates) {
      fetchWeatherForecast();
      fetchWeatherAlerts();
    }
  }, [location]);

  const fetchWeatherForecast = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/weather/forecast?lat=${location.coordinates.lat}&lng=${location.coordinates.lng}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      const data = await response.json();
      setForecast(data.forecast || []);
    } catch (error) {
      console.error('Error fetching weather forecast:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherAlerts = async () => {
    try {
      const response = await fetch(
        `/api/weather/alerts?lat=${location.coordinates.lat}&lng=${location.coordinates.lng}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      const data = await response.json();
      setAlerts(data.alerts || []);
    } catch (error) {
      console.error('Error fetching weather alerts:', error);
    }
  };

  const getWeatherIcon = (condition) => {
    const icons = {
      'clear': '☀️',
      'sunny': '☀️',
      'cloudy': '☁️',
      'partly_cloudy': '⛅',
      'overcast': '☁️',
      'rainy': '🌧️',
      'heavy_rain': '⛈️',
      'thunderstorm': '⛈️',
      'drizzle': '🌦️',
      'snow': '❄️',
      'fog': '🌫️',
      'windy': '💨'
    };
    return icons[condition] || '🌤️';
  };

  const getAlertIcon = (type) => {
    const icons = {
      'heavy_rain': '🌧️',
      'drought': '🏜️',
      'heatwave': '🔥',
      'frost': '❄️',
      'storm': '⛈️',
      'flood': '🌊'
    };
    return icons[type] || '⚠️';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      'low': '#4CAF50',
      'medium': '#FF9800',
      'high': '#FF5722',
      'extreme': '#F44336'
    };
    return colors[severity] || '#757575';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="weather-widget loading">
        <div className="loading-spinner"></div>
        <p>Loading weather data...</p>
      </div>
    );
  }

  return (
    <div className="weather-widget">
      {/* Weather Alerts */}
      {alerts.length > 0 && (
        <div className="weather-alerts">
          <h3>🚨 Weather Alerts</h3>
          <div className="alerts-list">
            {alerts.map((alert, index) => (
              <div 
                key={index} 
                className="alert-item"
                style={{ borderLeftColor: getSeverityColor(alert.severity) }}
              >
                <div className="alert-header">
                  <span className="alert-icon">{getAlertIcon(alert.type)}</span>
                  <span className="alert-type">{alert.type.replace('_', ' ').toUpperCase()}</span>
                  <span 
                    className="alert-severity"
                    style={{ backgroundColor: getSeverityColor(alert.severity) }}
                  >
                    {alert.severity}
                  </span>
                </div>
                <p className="alert-message">{alert.message}</p>
                <div className="alert-timing">
                  <span>From: {new Date(alert.startTime).toLocaleString()}</span>
                  <span>To: {new Date(alert.endTime).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Weather */}
      {weatherData && (
        <div className="current-weather">
          <h3>🌤️ Current Weather</h3>
          <div className="current-weather-card">
            <div className="weather-main">
              <div className="weather-icon-large">
                {getWeatherIcon(weatherData.current?.condition)}
              </div>
              <div className="weather-details">
                <div className="temperature-main">
                  {weatherData.current?.temperature}°C
                </div>
                <div className="condition-main">
                  {weatherData.current?.condition?.replace('_', ' ')}
                </div>
                <div className="feels-like">
                  Feels like {weatherData.current?.temperature + 2}°C
                </div>
              </div>
            </div>
            
            <div className="weather-metrics">
              <div className="metric-item">
                <span className="metric-icon">💧</span>
                <span className="metric-label">Humidity</span>
                <span className="metric-value">{weatherData.current?.humidity}%</span>
              </div>
              <div className="metric-item">
                <span className="metric-icon">💨</span>
                <span className="metric-label">Wind Speed</span>
                <span className="metric-value">{weatherData.current?.windSpeed} km/h</span>
              </div>
              <div className="metric-item">
                <span className="metric-icon">🌡️</span>
                <span className="metric-label">Pressure</span>
                <span className="metric-value">{weatherData.current?.pressure} hPa</span>
              </div>
              <div className="metric-item">
                <span className="metric-icon">👁️</span>
                <span className="metric-label">Visibility</span>
                <span className="metric-value">{weatherData.current?.visibility} km</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rainfall Information */}
      {weatherData?.rainfall && (
        <div className="rainfall-info">
          <h3>🌧️ Rainfall Information</h3>
          <div className="rainfall-grid">
            <div className="rainfall-item">
              <span className="rainfall-label">Current Hour</span>
              <span className="rainfall-value">{weatherData.rainfall.current} mm</span>
            </div>
            <div className="rainfall-item">
              <span className="rainfall-label">Last 24 Hours</span>
              <span className="rainfall-value">{weatherData.rainfall.daily} mm</span>
            </div>
            <div className="rainfall-item">
              <span className="rainfall-label">This Week</span>
              <span className="rainfall-value">{weatherData.rainfall.weekly} mm</span>
            </div>
            <div className="rainfall-item">
              <span className="rainfall-label">Rain Probability</span>
              <span className="rainfall-value">{weatherData.rainfall.probability}%</span>
            </div>
          </div>
        </div>
      )}

      {/* 7-Day Forecast */}
      {forecast.length > 0 && (
        <div className="weather-forecast">
          <h3>📅 7-Day Forecast</h3>
          <div className="forecast-list">
            {forecast.slice(0, 7).map((day, index) => (
              <div key={index} className="forecast-item">
                <div className="forecast-date">
                  {index === 0 ? 'Today' : formatDate(day.date)}
                </div>
                <div className="forecast-icon">
                  {getWeatherIcon(day.condition)}
                </div>
                <div className="forecast-temps">
                  <span className="temp-high">{day.temperature?.max}°</span>
                  <span className="temp-low">{day.temperature?.min}°</span>
                </div>
                <div className="forecast-rain">
                  <span className="rain-icon">🌧️</span>
                  <span className="rain-prob">{day.rainfall?.probability}%</span>
                </div>
                <div className="forecast-condition">
                  {day.condition?.replace('_', ' ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Weather Insights */}
      {weatherData?.aiPredictions && (
        <div className="weather-insights">
          <h3>🤖 AI Weather Insights</h3>
          <div className="insights-grid">
            <div className="insight-card">
              <h4>🌧️ Rain Prediction (24h)</h4>
              <div className="prediction-value">
                {weatherData.aiPredictions.rainPrediction?.next24Hours?.probability}%
              </div>
              <div className="prediction-details">
                Expected: {weatherData.aiPredictions.rainPrediction?.next24Hours?.amount} mm
              </div>
              <div className="confidence-bar">
                <div 
                  className="confidence-fill"
                  style={{ 
                    width: `${weatherData.aiPredictions.rainPrediction?.next24Hours?.confidence}%` 
                  }}
                ></div>
              </div>
              <span className="confidence-text">
                {weatherData.aiPredictions.rainPrediction?.next24Hours?.confidence}% confidence
              </span>
            </div>

            <div className="insight-card">
              <h4>🌱 Crop Suitability</h4>
              <div className="suitability-items">
                <div className="suitability-item">
                  <span className="suitability-icon">
                    {weatherData.aiPredictions.cropSuitability?.temperature?.suitable ? '✅' : '❌'}
                  </span>
                  <span>Temperature</span>
                </div>
                <div className="suitability-item">
                  <span className="suitability-icon">
                    {weatherData.aiPredictions.cropSuitability?.humidity?.suitable ? '✅' : '❌'}
                  </span>
                  <span>Humidity</span>
                </div>
                <div className="suitability-item">
                  <span className="suitability-icon">
                    {weatherData.aiPredictions.cropSuitability?.rainfall?.suitable ? '✅' : '❌'}
                  </span>
                  <span>Rainfall</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Farming Recommendations */}
      <div className="farming-recommendations">
        <h3>🌾 Weather-Based Farming Tips</h3>
        <div className="recommendations-list">
          {weatherData?.current?.temperature > 35 && (
            <div className="recommendation-item">
              <span className="rec-icon">🔥</span>
              <p>High temperature detected. Consider increasing irrigation frequency and providing shade for sensitive crops.</p>
            </div>
          )}
          {weatherData?.rainfall?.probability > 70 && (
            <div className="recommendation-item">
              <span className="rec-icon">🌧️</span>
              <p>High chance of rain. Good time for transplanting and avoid fertilizer application.</p>
            </div>
          )}
          {weatherData?.current?.humidity > 80 && (
            <div className="recommendation-item">
              <span className="rec-icon">💧</span>
              <p>High humidity levels. Monitor crops for fungal diseases and ensure proper ventilation.</p>
            </div>
          )}
          {weatherData?.current?.windSpeed > 20 && (
            <div className="recommendation-item">
              <span className="rec-icon">💨</span>
              <p>Strong winds expected. Secure tall crops and delay spraying operations.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
