import React, { useEffect, useState } from "react";
import LandCard from "../Components/LandCard";
import { useLand } from "../Context/LandProvider";
import "./LandList.css";

const DevelopmentLands = () => {
  const { lands: allLands, loading, error, pagination, fetchLands, clearError } = useLand();
  const [filteredLands, setFilteredLands] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000000 }); // Realistic range for development land per acre
  const [developmentType, setDevelopmentType] = useState("all");

  // Fetch development lands on component mount
  useEffect(() => {
    fetchLands({ type: 'development' });
  }, []);

  // Filter development lands from all lands
  const developmentLands = allLands.filter(land => 
    land.type === 'development' || 
    (land.landType && land.landType.toLowerCase() === 'development')
  );

  // Filter and sort development lands
  useEffect(() => {
    let filtered = developmentLands.filter(land => {
      const title = land.title || land.name || '';
      const location = land.location || land.address || land.city || '';
      const price = land.price?.amount || land.price || 0;
      
      const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPrice = price >= priceRange.min && price <= priceRange.max;
      const matchesDevType = developmentType === "all" || (land.developmentType && land.developmentType === developmentType);
      return matchesSearch && matchesPrice && matchesDevType;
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
  }, [developmentLands, searchTerm, sortBy, priceRange, developmentType]);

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

  const handleDevelopmentTypeChange = (e) => {
    setDevelopmentType(e.target.value);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Development Lands</h1>
          <p className="page-subtitle">Find the best land for construction and commercial use</p>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading development lands...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error-message">
          <h2>Error Loading Development Lands</h2>
          <p>{error}</p>
          <button onClick={() => { clearError(); fetchLands({ type: 'development' }); }} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Development Lands</h1>
        <p className="page-subtitle">Find the best land for construction and commercial use</p>
      </div>

      {/* Search and Filter Section */}
      <div className="filters-section">
        <div className="filters-header">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by title or location..."
              value={searchTerm}
              onChange={handleSearch}
              className="input"
            />
          </div>
          <div className="results-counter">
            <span className="results-badge">
              {filteredLands.length} development properties found
            </span>
          </div>
        </div>

        <div className="filters-panel" style={{ display: 'block', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(46, 139, 87, 0.1)' }}>
          <div className="filter-row">
            <div className="filter-group">
              <label>Sort by:</label>
              <select value={sortBy} onChange={handleSort} className="input">
                <option value="name">Name</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="location">Location</option>
                <option value="size">Size</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Development Type:</label>
              <select value={developmentType} onChange={handleDevelopmentTypeChange} className="input">
              <option value="all">All Types</option>
              <option value="residential">Residential Plots</option>
              <option value="commercial">Commercial Complex</option>
              <option value="industrial">Industrial Land</option>
              <option value="mixed">Mixed Use Development</option>
              <option value="it">IT Park/SEZ</option>
              <option value="retail">Retail/Mall</option>
              <option value="warehouse">Warehouse/Logistics</option>
              <option value="hotel">Hotel/Hospitality</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Price Range:</label>
              <div className="price-range" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  name="min"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={handlePriceChange}
                  className="input"
                  style={{ width: '100px' }}
                />
                <span>to</span>
                <input
                  type="number"
                  name="max"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={handlePriceChange}
                  className="input"
                  style={{ width: '100px' }}
                />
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
          <h3>No development lands found</h3>
          <p>Try adjusting your search criteria or check back later for new listings.</p>
          <button 
            onClick={() => {
              setSearchTerm("");
              setPriceRange({ min: 0, max: 2000000 });
              setSortBy("name");
              setDevelopmentType("all");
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

export default DevelopmentLands;
