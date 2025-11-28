import React, { useEffect, useState } from "react";
import LandCard from "../Components/LandCard";
import { useLand } from "../Context/LandProvider";
import "./LandList.css";

const AgriculturalLands = () => {
  const { lands: allLands, loading, error, pagination, fetchLands, clearError } = useLand();
  const [filteredLands, setFilteredLands] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 500000 }); // Realistic range for agricultural land per acre
  const [cropType, setCropType] = useState("all");
  const [soilType, setSoilType] = useState("all");
  const [waterSource, setWaterSource] = useState("all");
  const [sizeRange, setSizeRange] = useState({ min: 0, max: 50 }); // Size range in acres

  // Fetch agricultural lands on component mount
  useEffect(() => {
    fetchLands({ type: 'agricultural' });
  }, []);

  // Filter agricultural lands from all lands
  const agriculturalLands = allLands.filter(land => 
    land.type === 'agricultural' || 
    (land.landType && land.landType.toLowerCase() === 'agricultural')
  );

  // Filter and sort agricultural lands
  useEffect(() => {
    let filtered = agriculturalLands.filter(land => {
      const title = land.title || land.name || '';
      const location = land.location || land.address || land.city || '';
      const price = land.price?.amount || land.price || 0;
      
      const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPrice = price >= priceRange.min && price <= priceRange.max;
      const matchesCropType = cropType === "all" || (land.cropType && land.cropType === cropType);
      const matchesSoilType = soilType === "all" || (land.soilType && land.soilType.toLowerCase().includes(soilType.toLowerCase()));
      const matchesWaterSource = waterSource === "all" || (land.waterSource && land.waterSource.toLowerCase().includes(waterSource.toLowerCase()));
      
      // Size filtering
      const landSize = land.size?.value || parseInt(land.size) || 0;
      const matchesSize = landSize >= sizeRange.min && landSize <= sizeRange.max;
      
      return matchesSearch && matchesPrice && matchesCropType && matchesSoilType && matchesWaterSource && matchesSize;
    });

    // Sort lands
    filtered.sort((a, b) => {
      const aTitle = a.title || a.name || '';
      const bTitle = b.title || b.name || '';
      const aLocation = a.location || a.address || a.city || '';
      const bLocation = b.location || b.address || b.city || '';
      const aPrice = a.price?.amount || a.price || 0;
      const bPrice = b.price?.amount || b.price || 0;
      const aSize = a.size?.value || parseInt(a.size) || 0;
      const bSize = b.size?.value || parseInt(b.size) || 0;

      switch (sortBy) {
        case "price-low":
          return aPrice - bPrice;
        case "price-high":
          return bPrice - aPrice;
        case "name":
          return aTitle.localeCompare(bTitle);
        case "location":
          return aLocation.localeCompare(bLocation);
        case "size":
          return aSize - bSize;
        default:
          return 0;
      }
    });

    setFilteredLands(filtered);
  }, [agriculturalLands, searchTerm, sortBy, priceRange, cropType, soilType, waterSource, sizeRange]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSort = (e) => {
    setSortBy(e.target.value);
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setPriceRange(prev => ({
      ...prev,
      [name]: parseInt(value)
    }));
  };

  const handleCropTypeChange = (e) => {
    setCropType(e.target.value);
  };

  const handleSoilTypeChange = (e) => {
    setSoilType(e.target.value);
  };

  const handleWaterSourceChange = (e) => {
    setWaterSource(e.target.value);
  };

  const handleSizeChange = (e) => {
    const { name, value } = e.target;
    setSizeRange(prev => ({
      ...prev,
      [name]: parseInt(value)
    }));
  };

  if (loading) {
    return (
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Agricultural Lands</h1>
          <p className="page-subtitle">Find the best land for farming, crops, and livestock</p>
        </div>
        <div className="loading-container">
          <p>Loading agricultural lands...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Agricultural Lands</h1>
        <p className="page-subtitle">Find the best land for farming, crops, and livestock</p>
        {error && (
          <div className="error-banner">
            <p>{error}</p>
          </div>
        )}
      </div>

      {/* Search and Filter Section */}
      <div className="filters-section">
        <div className="filters-header">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search agricultural lands by location, crop type, or features..."
              value={searchTerm}
              onChange={handleSearch}
              className="input"
            />
          </div>
          <div className="results-counter">
            <span className="results-badge">
              {filteredLands.length} Agricultural {filteredLands.length === 1 ? 'Property' : 'Properties'} Found
            </span>
          </div>
        </div>

        <div className="filters-panel" style={{ display: 'block', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(46, 139, 87, 0.1)' }}>
          <div className="filter-row">
            <div className="filter-group">
              <label>Sort by:</label>
              <select value={sortBy} onChange={handleSort} className="input">
                <option value="name">Name (A-Z)</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="location">Location (A-Z)</option>
                <option value="size">Area: Small to Large</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Crop Type:</label>
              <select value={cropType} onChange={handleCropTypeChange} className="input">
                <option value="all">All Crops</option>
                <option value="rice">Rice (धान)</option>
                <option value="wheat">Wheat (गेहूं)</option>
                <option value="sugarcane">Sugarcane (गन्ना)</option>
                <option value="cotton">Cotton (कपास)</option>
                <option value="maize">Maize (मक्का)</option>
                <option value="coconut">Coconut (नारियल)</option>
                <option value="mango">Mango (आम)</option>
                <option value="vegetables">Vegetables (सब्जियां)</option>
                <option value="spices">Spices (मसाले)</option>
                <option value="tea">Tea (चाय)</option>
                <option value="coffee">Coffee (कॉफी)</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Price Range (₹ per acre):</label>
              <div className="price-range" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ color: '#2E8B57', fontWeight: '600' }}>₹</span>
                <input
                  type="number"
                  name="min"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={handlePriceChange}
                  className="input"
                  style={{ width: '100px' }}
                  min="0"
                />
                <span style={{ color: '#2E8B57', fontWeight: '600' }}>to</span>
                <span style={{ color: '#2E8B57', fontWeight: '600' }}>₹</span>
                <input
                  type="number"
                  name="max"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={handlePriceChange}
                  className="input"
                  style={{ width: '100px' }}
                  min="0"
                />
              </div>
            </div>
          </div>
          
          {/* Second row of filters */}
          <div className="filter-row" style={{ marginTop: '1rem' }}>
            <div className="filter-group">
              <label>Soil Type:</label>
              <select value={soilType} onChange={handleSoilTypeChange} className="input">
                <option value="all">All Soil Types</option>
                <option value="alluvial">Alluvial Soil</option>
                <option value="black">Black Cotton Soil</option>
                <option value="red">Red Soil</option>
                <option value="laterite">Laterite Soil</option>
                <option value="desert">Desert Soil</option>
                <option value="mountain">Mountain Soil</option>
                <option value="clay">Clay Soil</option>
                <option value="sandy">Sandy Soil</option>
                <option value="loamy">Loamy Soil</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Water Source:</label>
              <select value={waterSource} onChange={handleWaterSourceChange} className="input">
                <option value="all">All Sources</option>
                <option value="river">River Water</option>
                <option value="canal">Canal Water</option>
                <option value="bore">Bore Well</option>
                <option value="tube">Tube Well</option>
                <option value="rain">Rain Water</option>
                <option value="lake">Lake/Pond</option>
                <option value="drip">Drip Irrigation</option>
                <option value="sprinkler">Sprinkler System</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Land Size (Acres):</label>
              <div className="price-range" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  name="min"
                  placeholder="Min"
                  value={sizeRange.min}
                  onChange={handleSizeChange}
                  className="input"
                  style={{ width: '80px' }}
                  min="0"
                />
                <span style={{ color: '#2E8B57', fontWeight: '600' }}>to</span>
                <input
                  type="number"
                  name="max"
                  placeholder="Max"
                  value={sizeRange.max}
                  onChange={handleSizeChange}
                  className="input"
                  style={{ width: '80px' }}
                  min="0"
                />
                <span style={{ color: '#666', fontSize: '0.9rem' }}>acres</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lands Grid */}
      {filteredLands.length > 0 && (
        <div className="lands-grid">
          {filteredLands.map((land) => (
            <LandCard key={land._id || land.id} land={land} />
          ))}
        </div>
      )}

      {/* No Results */}
      {filteredLands.length === 0 && (
        <div className="no-results">
          <h3>No agricultural lands found</h3>
          <p>Try adjusting your search criteria or check back later for new listings.</p>
          <button 
            onClick={() => {
              setSearchTerm("");
              setPriceRange({ min: 0, max: 500000 });
              setSortBy("name");
              setCropType("all");
              setSoilType("all");
              setWaterSource("all");
              setSizeRange({ min: 0, max: 50 });
            }}
            className="btn btn-primary"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default AgriculturalLands;