import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { HeartIcon, EyeIcon, MapPinIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { AuthContext } from '../Context/AuthProvider';
import { landAPI } from '../services/api';

const RenterDashboard = () => {
  const { user } = useContext(AuthContext);
  const [lands, setLands] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [searchFilters, setSearchFilters] = useState({
    type: '',
    city: '',
    minPrice: '',
    maxPrice: '',
    minSize: '',
    maxSize: ''
  });
  const [stats, setStats] = useState({
    availableLands: 0,
    favoriteCount: 0,
    citiesCount: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLands();
    fetchFavorites();
  }, []);

  const fetchLands = async (filters = {}) => {
    try {
      setIsLoading(true);
      const response = await landAPI.getAllLands({ limit: 12, ...filters });
      
      if (response.success) {
        setLands(response.data.lands);
        
        // Calculate stats
        setStats(prev => ({
          ...prev,
          availableLands: response.data.pagination.total,
          citiesCount: new Set(response.data.lands.map(land => land.location.city)).size
        }));
      }
    } catch (error) {
      console.error('Error fetching lands:', error);
      setError('Failed to load available lands. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const response = await landAPI.getUserFavorites();
      if (response.success) {
        setFavorites(response.data.lands.map(land => land._id));
        setStats(prev => ({
          ...prev,
          favoriteCount: response.data.lands.length
        }));
      }
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const toggleFavorite = async (landId) => {
    try {
      await landAPI.toggleFavorite(landId);
      
      if (favorites.includes(landId)) {
        setFavorites(favorites.filter(id => id !== landId));
      } else {
        setFavorites([...favorites, landId]);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setSearchFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Remove empty filters
    const activeFilters = Object.fromEntries(
      Object.entries(searchFilters).filter(([_, v]) => v !== '')
    );
    fetchLands(activeFilters);
  };

  const clearFilters = () => {
    setSearchFilters({
      type: '',
      city: '',
      minPrice: '',
      maxPrice: '',
      minSize: '',
      maxSize: ''
    });
    fetchLands();
  };

  if (isLoading && lands.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mb-4"></div>
          <p className="text-gray-600">Loading available lands...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container-custom py-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-gray-600 mt-1">
              Discover and rent the perfect land for your needs
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="stats-card">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-full">
                <svg className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.586a1 1 0 01.707.293l2.414 2.414a1 1 0 01.293.707V17a2 2 0 01-2 2h-8a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.availableLands}</div>
                <div className="text-gray-600">Available Lands</div>
              </div>
            </div>
          </div>

          <div className="stats-card">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-full">
                <HeartIcon className="h-8 w-8 text-red-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.favoriteCount}</div>
                <div className="text-gray-600">Your Favorites</div>
              </div>
            </div>
          </div>

          <div className="stats-card">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <MapPinIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.citiesCount}</div>
                <div className="text-gray-600">Cities Available</div>
              </div>
            </div>
          </div>
        </div>

        {/* Search Filters */}
        <div className="card mb-8">
          <div className="card-body">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Find Your Perfect Land</h2>
            
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div>
                  <label className="form-label">Land Type</label>
                  <select
                    name="type"
                    value={searchFilters.type}
                    onChange={handleFilterChange}
                    className="input"
                  >
                    <option value="">All Types</option>
                    <option value="agricultural">Agricultural</option>
                    <option value="development">Development</option>
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                  </select>
                </div>
                
                <div>
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    name="city"
                    value={searchFilters.city}
                    onChange={handleFilterChange}
                    placeholder="Enter city"
                    className="input"
                  />
                </div>

                <div>
                  <label className="form-label">Min Price</label>
                  <input
                    type="number"
                    name="minPrice"
                    value={searchFilters.minPrice}
                    onChange={handleFilterChange}
                    placeholder="$0"
                    className="input"
                  />
                </div>

                <div>
                  <label className="form-label">Max Price</label>
                  <input
                    type="number"
                    name="maxPrice"
                    value={searchFilters.maxPrice}
                    onChange={handleFilterChange}
                    placeholder="Any"
                    className="input"
                  />
                </div>

                <div>
                  <label className="form-label">Min Size (acres)</label>
                  <input
                    type="number"
                    name="minSize"
                    value={searchFilters.minSize}
                    onChange={handleFilterChange}
                    placeholder="0"
                    className="input"
                  />
                </div>

                <div>
                  <label className="form-label">Max Size (acres)</label>
                  <input
                    type="number"
                    name="maxSize"
                    value={searchFilters.maxSize}
                    onChange={handleFilterChange}
                    placeholder="Any"
                    className="input"
                  />
                </div>
              </div>
              
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary btn-md">
                  <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
                  Search Lands
                </button>
                <button 
                  type="button" 
                  onClick={clearFilters}
                  className="btn btn-ghost btn-md"
                >
                  Clear Filters
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link to="/lands" className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="card-body text-center">
              <div className="text-4xl mb-4">🏞️</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Browse All Lands</h3>
              <p className="text-gray-600 text-sm">
                Explore all available land properties for rent
              </p>
            </div>
          </Link>

          <Link to="/favorites" className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="card-body text-center">
              <div className="text-4xl mb-4">❤️</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">My Favorites</h3>
              <p className="text-gray-600 text-sm">
                View your saved favorite properties
              </p>
            </div>
          </Link>

          <Link to="/equipment" className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="card-body text-center">
              <div className="text-4xl mb-4">🚜</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Rent Equipment</h3>
              <p className="text-gray-600 text-sm">
                Find agricultural equipment for rent
              </p>
            </div>
          </Link>
        </div>

        {/* Featured Lands */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Available Lands</h2>
              <Link to="/lands" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View All →
              </Link>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
                {error}
              </div>
            )}

            {lands.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏞️</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No lands available</h3>
                <p className="text-gray-600">
                  Try adjusting your search filters to find more properties.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lands.slice(0, 6).map((land) => (
                  <div key={land._id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="h-48 bg-gray-200 relative">
                      {land.images && land.images.length > 0 ? (
                        <img
                          src={land.images[0].url}
                          alt={land.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-6xl">🏞️</span>
                        </div>
                      )}
                      
                      <button
                        onClick={() => toggleFavorite(land._id)}
                        className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-shadow"
                      >
                        {favorites.includes(land._id) ? (
                          <HeartSolidIcon className="h-5 w-5 text-red-500" />
                        ) : (
                          <HeartIcon className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="badge badge-success">
                          {land.type.charAt(0).toUpperCase() + land.type.slice(1)}
                        </span>
                        <span className="text-sm text-gray-500">
                          {land.size.value} {land.size.unit}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{land.title}</h3>
                      
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPinIcon className="h-4 w-4 mr-1" />
                        <span className="text-sm">
                          {land.location.city}, {land.location.state}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-lg font-bold text-primary-600">
                            ${land.price.amount}/{land.price.period.replace('_', ' ')}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center text-sm text-gray-500">
                            <EyeIcon className="h-4 w-4 mr-1" />
                            {land.views || 0}
                          </span>
                          <Link
                            to={`/lands/${land._id}`}
                            className="btn btn-primary btn-sm"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RenterDashboard;
