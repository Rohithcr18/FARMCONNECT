import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLand } from "../Context/LandProvider";
import LandCard from "../Components/LandCard";
import "./LandList.css";

const LandList = () => {
  const { lands, loading, error, pagination, fetchLands, clearError } = useLand();
  const [filters, setFilters] = useState({
    type: '',
    city: '',
    state: '',
    minPrice: '',
    maxPrice: '',
    minSize: '',
    maxSize: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 12
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchLands(filters);
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const resetFilters = () => {
    setFilters({
      type: '',
      city: '',
      state: '',
      minPrice: '',
      maxPrice: '',
      minSize: '',
      maxSize: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
      page: 1,
      limit: 12
    });
  };

  if (error) {
    return (
      <div className="container">
        <div className="error-message">
          <h2>Error Loading Lands</h2>
          <p>{error}</p>
          <button onClick={() => { clearError(); fetchLands(filters); }} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Available Lands</h1>
        <p className="page-subtitle">Find the perfect land for your needs</p>
      </div>

      {/* Quick Category Links */}
      <div className="category-quick-links">
        <Link to="/lands/agricultural" className="category-button agricultural-button">
          <span className="category-icon">🌾</span>
          <span className="category-text">Agricultural Lands</span>
        </Link>
        <Link to="/lands/development" className="category-button development-button">
          <span className="category-icon">🏗️</span>
          <span className="category-text">Development Lands</span>
        </Link>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="filters-header">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'} 🔍
          </button>
          <div className="results-counter">
            <span className="results-badge">
              {pagination.total} lands found
            </span>
          </div>
        </div>

        {showFilters && (
          <div className="filters-panel">
            <div className="filter-row">
              <div className="filter-group">
                <label>Land Type</label>
                <select 
                  value={filters.type} 
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="agricultural">Agricultural</option>
                  <option value="development">Development</option>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              <div className="filter-group">
                <label>City</label>
                <input 
                  type="text" 
                  placeholder="Enter city"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>State</label>
                <input 
                  type="text" 
                  placeholder="Enter state"
                  value={filters.state}
                  onChange={(e) => handleFilterChange('state', e.target.value)}
                />
              </div>
            </div>

            <div className="filter-row">
              <div className="filter-group">
                <label>Min Price (₹)</label>
                <input 
                  type="number" 
                  placeholder="0"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Max Price (₹)</label>
                <input 
                  type="number" 
                  placeholder="Any"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Min Size (acres)</label>
                <input 
                  type="number" 
                  placeholder="0"
                  value={filters.minSize}
                  onChange={(e) => handleFilterChange('minSize', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Max Size (acres)</label>
                <input 
                  type="number" 
                  placeholder="Any"
                  value={filters.maxSize}
                  onChange={(e) => handleFilterChange('maxSize', e.target.value)}
                />
              </div>
            </div>

            <div className="filter-row">
              <div className="filter-group">
                <label>Sort By</label>
                <select 
                  value={filters.sortBy} 
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                >
                  <option value="createdAt">Date Added</option>
                  <option value="price.amount">Price</option>
                  <option value="size.value">Size</option>
                  <option value="views">Popularity</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Order</label>
                <select 
                  value={filters.sortOrder} 
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>

              <div className="filter-actions">
                <button className="btn btn-outline" onClick={resetFilters}>
                  Reset Filters
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading lands...</p>
        </div>
      )}

      {/* Lands Grid */}
      {!loading && lands.length > 0 && (
        <div className="lands-grid">
          {lands.map(land => (
            <LandCard key={land._id} land={land} />
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && lands.length === 0 && (
        <div className="no-results">
          <h3>No lands found</h3>
          <p>Try adjusting your filters or check back later for new listings.</p>
          <button className="btn btn-primary" onClick={resetFilters}>
            Clear All Filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {!loading && lands.length > 0 && pagination.pages > 1 && (
        <div className="pagination">
          <button 
            className="btn btn-outline"
            disabled={!pagination.hasPrev}
            onClick={() => handlePageChange(pagination.current - 1)}
          >
            Previous
          </button>
          
          <div className="page-numbers">
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
              const pageNum = Math.max(1, pagination.current - 2) + i;
              if (pageNum <= pagination.pages) {
                return (
                  <button
                    key={pageNum}
                    className={`btn ${pageNum === pagination.current ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handlePageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              }
              return null;
            })}
          </div>
          
          <button 
            className="btn btn-outline"
            disabled={!pagination.hasNext}
            onClick={() => handlePageChange(pagination.current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default LandList;