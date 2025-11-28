import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../Context/AuthProvider';
import WeatherWidget from '../Components/WeatherWidget';
import CropAdvisor from '../Components/CropAdvisor';
import FarmMap from '../Components/FarmMap';
import MarketPrices from '../Components/MarketPrices';
import FarmJournal from '../Components/FarmJournal';
import './FarmerDashboard.css';

const FarmerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [farmData, setFarmData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch farmer's complete profile and farm data
      const response = await fetch(`/api/farmers/profile/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setFarmData(data);
      
      // Fetch weather data for farm location
      if (data.farmDetails?.location?.coordinates) {
        fetchWeatherData(data.farmDetails.location.coordinates);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherData = async (coordinates) => {
    try {
      const response = await fetch(`/api/weather/current?lat=${coordinates.lat}&lng=${coordinates.lng}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const weather = await response.json();
      setWeatherData(weather);
    } catch (error) {
      console.error('Error fetching weather data:', error);
    }
  };

  const dashboardTabs = [
    { id: 'overview', label: 'Overview', icon: '🏠' },
    { id: 'map', label: 'Farm Map', icon: '🗺️' },
    { id: 'weather', label: 'Weather', icon: '🌤️' },
    { id: 'crops', label: 'Crop Advisor', icon: '🌾' },
    { id: 'market', label: 'Market Prices', icon: '💰' },
    { id: 'journal', label: 'Farm Journal', icon: '📔' },
    { id: 'analytics', label: 'Analytics', icon: '📊' }
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your farm dashboard...</p>
      </div>
    );
  }

  return (
    <div className="farmer-dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="farmer-info">
          <h1>Welcome back, {user?.name}! 🌾</h1>
          <p className="farm-name">{farmData?.farmDetails?.farmName || 'Your Farm'}</p>
          <div className="quick-stats">
            <div className="stat-item">
              <span className="stat-value">{farmData?.farmDetails?.farmSize || 0}</span>
              <span className="stat-label">Acres</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{farmData?.farmBoundaries?.length || 0}</span>
              <span className="stat-label">Fields</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{farmData?.cropsGrown?.length || 0}</span>
              <span className="stat-label">Crops</span>
            </div>
          </div>
        </div>
        
        {/* Quick Weather Info */}
        {weatherData && (
          <div className="quick-weather">
            <div className="weather-icon">
              {weatherData.current?.condition === 'clear' ? '☀️' : 
               weatherData.current?.condition === 'cloudy' ? '☁️' : 
               weatherData.current?.condition === 'rainy' ? '🌧️' : '🌤️'}
            </div>
            <div className="weather-info">
              <span className="temperature">{weatherData.current?.temperature}°C</span>
              <span className="condition">{weatherData.current?.condition}</span>
              <span className="humidity">Humidity: {weatherData.current?.humidity}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-nav">
        {dashboardTabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <div className="overview-section">
            <div className="overview-grid">
              {/* Today's Tasks */}
              <div className="overview-card tasks-card">
                <h3>📋 Today's Tasks</h3>
                <div className="task-list">
                  <div className="task-item">
                    <input type="checkbox" id="task1" />
                    <label htmlFor="task1">Check irrigation system</label>
                  </div>
                  <div className="task-item">
                    <input type="checkbox" id="task2" />
                    <label htmlFor="task2">Apply fertilizer to Field A</label>
                  </div>
                  <div className="task-item">
                    <input type="checkbox" id="task3" />
                    <label htmlFor="task3">Monitor pest activity</label>
                  </div>
                </div>
                <button className="add-task-btn">+ Add Task</button>
              </div>

              {/* Weather Summary */}
              <div className="overview-card weather-card">
                <h3>🌤️ Weather Summary</h3>
                {weatherData ? (
                  <div className="weather-summary">
                    <div className="current-weather">
                      <span className="temp">{weatherData.current?.temperature}°C</span>
                      <span className="condition">{weatherData.current?.condition}</span>
                    </div>
                    <div className="weather-details">
                      <p>Humidity: {weatherData.current?.humidity}%</p>
                      <p>Rain Chance: {weatherData.rainfall?.probability}%</p>
                      <p>Wind: {weatherData.current?.windSpeed} km/h</p>
                    </div>
                  </div>
                ) : (
                  <p>Loading weather data...</p>
                )}
              </div>

              {/* Recent Activities */}
              <div className="overview-card activities-card">
                <h3>📝 Recent Activities</h3>
                <div className="activity-list">
                  <div className="activity-item">
                    <span className="activity-date">Today</span>
                    <span className="activity-desc">Irrigation completed in Field B</span>
                  </div>
                  <div className="activity-item">
                    <span className="activity-date">Yesterday</span>
                    <span className="activity-desc">Fertilizer applied to wheat crop</span>
                  </div>
                  <div className="activity-item">
                    <span className="activity-date">2 days ago</span>
                    <span className="activity-desc">Soil testing completed</span>
                  </div>
                </div>
                <button className="view-all-btn">View All Activities</button>
              </div>

              {/* AI Recommendations */}
              <div className="overview-card recommendations-card">
                <h3>🤖 AI Recommendations</h3>
                <div className="recommendation-list">
                  <div className="recommendation-item high-priority">
                    <span className="priority-badge">High</span>
                    <p>Consider applying nitrogen fertilizer to wheat crop based on soil analysis</p>
                  </div>
                  <div className="recommendation-item medium-priority">
                    <span className="priority-badge">Medium</span>
                    <p>Monitor for pest activity in tomato plants - conditions are favorable</p>
                  </div>
                </div>
                <button className="view-all-btn">View All Recommendations</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="map-section">
            <FarmMap farmData={farmData} />
          </div>
        )}

        {activeTab === 'weather' && (
          <div className="weather-section">
            <WeatherWidget 
              location={farmData?.farmDetails?.location} 
              weatherData={weatherData}
            />
          </div>
        )}

        {activeTab === 'crops' && (
          <div className="crops-section">
            <CropAdvisor farmData={farmData} />
          </div>
        )}

        {activeTab === 'market' && (
          <div className="market-section">
            <MarketPrices 
              location={farmData?.farmDetails?.location}
              crops={farmData?.cropsGrown}
            />
          </div>
        )}

        {activeTab === 'journal' && (
          <div className="journal-section">
            <FarmJournal farmerId={user?.id} />
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-section">
            <div className="analytics-grid">
              <div className="analytics-card">
                <h3>📈 Yield Trends</h3>
                <p>Analytics coming soon...</p>
              </div>
              <div className="analytics-card">
                <h3>💰 Profit Analysis</h3>
                <p>Analytics coming soon...</p>
              </div>
              <div className="analytics-card">
                <h3>🌱 Crop Performance</h3>
                <p>Analytics coming soon...</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <div className="floating-actions">
        <button className="fab main-fab" title="Quick Actions">
          ➕
        </button>
        <div className="fab-menu">
          <button className="fab" title="Add Activity">📝</button>
          <button className="fab" title="Log Expense">💰</button>
          <button className="fab" title="Take Photo">📷</button>
          <button className="fab" title="Get AI Advice">🤖</button>
        </div>
      </div>
    </div>
  );
};

export default FarmerDashboard;
