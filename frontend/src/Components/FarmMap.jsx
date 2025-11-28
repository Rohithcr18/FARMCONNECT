import React, { useState, useEffect, useRef } from 'react';
import './FarmMap.css';

const FarmMap = ({ farmData }) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedField, setSelectedField] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [soilOverlay, setSoilOverlay] = useState(false);
  const [weatherOverlay, setWeatherOverlay] = useState(false);

  useEffect(() => {
    // Load Mapbox GL JS
    if (!window.mapboxgl) {
      const script = document.createElement('script');
      script.src = 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js';
      script.onload = initializeMap;
      document.head.appendChild(script);

      const link = document.createElement('link');
      link.href = 'https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    } else {
      initializeMap();
    }

    return () => {
      if (map) {
        map.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (map && farmData?.farmBoundaries) {
      displayFarmBoundaries();
    }
  }, [map, farmData]);

  const initializeMap = () => {
    if (!mapRef.current) return;

    // Use a demo token - in production, use your own Mapbox token
    window.mapboxgl.accessToken = 'pk.eyJ1IjoiZGVtby11c2VyIiwiYSI6ImNrZjBkMGZhZjBhZmQzMG1xYWJlZGRlZGQifQ.demo-token';
    
    const defaultCenter = farmData?.farmDetails?.location?.coordinates 
      ? [farmData.farmDetails.location.coordinates.lng, farmData.farmDetails.location.coordinates.lat]
      : [77.5946, 12.9716]; // Default to Bangalore

    const mapInstance = new window.mapboxgl.Map({
      container: mapRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: defaultCenter,
      zoom: 15,
      pitch: 0,
      bearing: 0
    });

    mapInstance.on('load', () => {
      setMapLoaded(true);
      
      // Add navigation controls
      mapInstance.addControl(new window.mapboxgl.NavigationControl());
      
      // Add fullscreen control
      mapInstance.addControl(new window.mapboxgl.FullscreenControl());
      
      // Add scale control
      mapInstance.addControl(new window.mapboxgl.ScaleControl({
        maxWidth: 100,
        unit: 'metric'
      }));

      // Add drawing controls
      setupDrawingControls(mapInstance);
      
      setMap(mapInstance);
    });

    mapInstance.on('error', (e) => {
      console.warn('Mapbox error (using demo mode):', e);
      // Fallback to OpenStreetMap or static map
      initializeFallbackMap();
    });
  };

  const initializeFallbackMap = () => {
    // Fallback implementation using OpenStreetMap or static map
    const fallbackDiv = document.createElement('div');
    fallbackDiv.className = 'fallback-map';
    fallbackDiv.innerHTML = `
      <div class="fallback-content">
        <h3>🗺️ Farm Map</h3>
        <p>Interactive map will be available with Mapbox integration</p>
        <div class="farm-info">
          <h4>Farm Location:</h4>
          <p>${farmData?.farmDetails?.location?.address || 'Location not set'}</p>
          <h4>Farm Size:</h4>
          <p>${farmData?.farmDetails?.farmSize || 0} acres</p>
          <h4>Fields:</h4>
          <p>${farmData?.farmBoundaries?.length || 0} fields mapped</p>
        </div>
      </div>
    `;
    
    if (mapRef.current) {
      mapRef.current.innerHTML = '';
      mapRef.current.appendChild(fallbackDiv);
    }
  };

  const setupDrawingControls = (mapInstance) => {
    // Add drawing functionality
    mapInstance.on('click', (e) => {
      if (isDrawing) {
        // Handle polygon drawing
        console.log('Drawing point:', e.lngLat);
      }
    });
  };

  const displayFarmBoundaries = () => {
    if (!map || !farmData.farmBoundaries) return;

    farmData.farmBoundaries.forEach((field, index) => {
      if (field.coordinates && field.coordinates.length > 0) {
        const fieldId = `field-${index}`;
        
        // Add field polygon
        map.addSource(fieldId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [field.coordinates]
            },
            properties: {
              name: field.name || `Field ${index + 1}`,
              area: field.area,
              cropType: field.cropType
            }
          }
        });

        map.addLayer({
          id: `${fieldId}-fill`,
          type: 'fill',
          source: fieldId,
          paint: {
            'fill-color': getFieldColor(field.cropType),
            'fill-opacity': 0.3
          }
        });

        map.addLayer({
          id: `${fieldId}-line`,
          type: 'line',
          source: fieldId,
          paint: {
            'line-color': getFieldColor(field.cropType),
            'line-width': 2
          }
        });

        // Add click handler for field selection
        map.on('click', `${fieldId}-fill`, (e) => {
          setSelectedField({
            ...field,
            index: index,
            coordinates: e.lngLat
          });
        });

        // Change cursor on hover
        map.on('mouseenter', `${fieldId}-fill`, () => {
          map.getCanvas().style.cursor = 'pointer';
        });

        map.on('mouseleave', `${fieldId}-fill`, () => {
          map.getCanvas().style.cursor = '';
        });
      }
    });
  };

  const getFieldColor = (cropType) => {
    const colors = {
      'wheat': '#F4A460',
      'rice': '#90EE90',
      'corn': '#FFD700',
      'cotton': '#FFFFFF',
      'sugarcane': '#32CD32',
      'vegetables': '#228B22',
      'fruits': '#FF6347',
      'default': '#4CAF50'
    };
    return colors[cropType?.toLowerCase()] || colors.default;
  };

  const toggleSoilOverlay = () => {
    setSoilOverlay(!soilOverlay);
    if (map) {
      if (!soilOverlay) {
        // Add soil overlay
        map.addSource('soil-data', {
          type: 'raster',
          tiles: ['https://example.com/soil-tiles/{z}/{x}/{y}.png'], // Demo URL
          tileSize: 256
        });
        
        map.addLayer({
          id: 'soil-overlay',
          type: 'raster',
          source: 'soil-data',
          paint: {
            'raster-opacity': 0.6
          }
        });
      } else {
        map.removeLayer('soil-overlay');
        map.removeSource('soil-data');
      }
    }
  };

  const toggleWeatherOverlay = () => {
    setWeatherOverlay(!weatherOverlay);
    // Similar implementation for weather radar overlay
  };

  const startDrawing = () => {
    setIsDrawing(true);
    // Enable drawing mode
  };

  const saveField = () => {
    // Save the drawn field
    setIsDrawing(false);
  };

  return (
    <div className="farm-map-container">
      {/* Map Controls */}
      <div className="map-controls">
        <div className="control-group">
          <h4>🗺️ Map Layers</h4>
          <button 
            className={`control-btn ${soilOverlay ? 'active' : ''}`}
            onClick={toggleSoilOverlay}
          >
            🌱 Soil Type
          </button>
          <button 
            className={`control-btn ${weatherOverlay ? 'active' : ''}`}
            onClick={toggleWeatherOverlay}
          >
            🌧️ Weather Radar
          </button>
        </div>

        <div className="control-group">
          <h4>✏️ Drawing Tools</h4>
          <button 
            className={`control-btn ${isDrawing ? 'active' : ''}`}
            onClick={startDrawing}
          >
            📐 Draw Field
          </button>
          {isDrawing && (
            <button className="control-btn save-btn" onClick={saveField}>
              💾 Save Field
            </button>
          )}
        </div>

        <div className="control-group">
          <h4>📊 Field Info</h4>
          <div className="field-stats">
            <div className="stat-item">
              <span className="stat-label">Total Area:</span>
              <span className="stat-value">{farmData?.farmDetails?.farmSize || 0} acres</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Fields:</span>
              <span className="stat-value">{farmData?.farmBoundaries?.length || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="map-wrapper">
        <div ref={mapRef} className="map-container" />
        
        {!mapLoaded && (
          <div className="map-loading">
            <div className="loading-spinner"></div>
            <p>Loading farm map...</p>
          </div>
        )}
      </div>

      {/* Field Details Panel */}
      {selectedField && (
        <div className="field-details-panel">
          <div className="panel-header">
            <h3>🌾 {selectedField.name || `Field ${selectedField.index + 1}`}</h3>
            <button 
              className="close-btn"
              onClick={() => setSelectedField(null)}
            >
              ✕
            </button>
          </div>
          
          <div className="panel-content">
            <div className="detail-item">
              <span className="detail-label">Area:</span>
              <span className="detail-value">{selectedField.area} acres</span>
            </div>
            
            <div className="detail-item">
              <span className="detail-label">Crop Type:</span>
              <span className="detail-value">{selectedField.cropType || 'Not specified'}</span>
            </div>
            
            {selectedField.soilHealth && (
              <div className="soil-health">
                <h4>🌱 Soil Health</h4>
                <div className="soil-metrics">
                  <div className="soil-metric">
                    <span>pH:</span>
                    <span>{selectedField.soilHealth.ph}</span>
                  </div>
                  <div className="soil-metric">
                    <span>Nitrogen:</span>
                    <span>{selectedField.soilHealth.nitrogen}%</span>
                  </div>
                  <div className="soil-metric">
                    <span>Phosphorus:</span>
                    <span>{selectedField.soilHealth.phosphorus}%</span>
                  </div>
                  <div className="soil-metric">
                    <span>Potassium:</span>
                    <span>{selectedField.soilHealth.potassium}%</span>
                  </div>
                </div>
              </div>
            )}
            
            <div className="panel-actions">
              <button className="action-btn primary">
                📝 Edit Field
              </button>
              <button className="action-btn secondary">
                📊 View Analytics
              </button>
              <button className="action-btn secondary">
                🌾 Crop History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="map-legend">
        <h4>🗺️ Legend</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#F4A460' }}></div>
            <span>Wheat</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#90EE90' }}></div>
            <span>Rice</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#FFD700' }}></div>
            <span>Corn</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#228B22' }}></div>
            <span>Vegetables</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#4CAF50' }}></div>
            <span>Other Crops</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmMap;
