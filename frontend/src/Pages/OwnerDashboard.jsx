import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, EyeIcon, PencilIcon, TrashIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { AuthContext } from '../Context/AuthProvider';
import { landAPI } from '../services/api';

const OwnerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [lands, setLands] = useState([]);
  const [stats, setStats] = useState({
    totalLands: 0,
    activeLands: 0,
    totalViews: 0,
    totalInquiries: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOwnerLands();
  }, []);

  const fetchOwnerLands = async () => {
    try {
      setIsLoading(true);
      const response = await landAPI.getUserLands();
      
      if (response.success) {
        setLands(response.data.lands);
        
        // Calculate stats
        const totalLands = response.data.lands.length;
        const activeLands = response.data.lands.filter(land => land.status === 'active').length;
        const totalViews = response.data.lands.reduce((sum, land) => sum + (land.views || 0), 0);
        
        setStats({
          totalLands,
          activeLands,
          totalViews,
          totalInquiries: Math.floor(totalViews * 0.1) // Estimate inquiries as 10% of views
        });
      }
    } catch (error) {
      console.error('Error fetching lands:', error);
      setError('Failed to load your properties. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLand = async (landId) => {
    if (window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      try {
        await landAPI.deleteLand(landId);
        setLands(lands.filter(land => land._id !== landId));
        // Update stats
        fetchOwnerLands();
      } catch (error) {
        console.error('Error deleting land:', error);
        alert('Failed to delete property. Please try again.');
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      active: 'badge-success',
      rented: 'badge-warning',
      maintenance: 'badge-error',
      inactive: 'badge-info'
    };
    
    return (
      <span className={`badge ${statusClasses[status] || 'badge-info'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container-custom py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-gray-600 mt-1">
                Manage your land properties and track performance
              </p>
            </div>
            <div className="mt-4 lg:mt-0">
              <Link 
                to="/add-land" 
                className="btn btn-primary btn-md"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add New Property
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="stats-card">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-full">
                <svg className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.586a1 1 0 01.707.293l2.414 2.414a1 1 0 01.293.707V17a2 2 0 01-2 2h-8a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.totalLands}</div>
                <div className="text-gray-600">Total Properties</div>
              </div>
            </div>
          </div>

          <div className="stats-card">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.activeLands}</div>
                <div className="text-gray-600">Active Listings</div>
              </div>
            </div>
          </div>

          <div className="stats-card">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <EyeIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.totalViews}</div>
                <div className="text-gray-600">Total Views</div>
              </div>
            </div>
          </div>

          <div className="stats-card">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.totalInquiries}</div>
                <div className="text-gray-600">Inquiries</div>
              </div>
            </div>
          </div>
        </div>

        {/* Properties List */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Your Properties</h2>
              <div className="text-sm text-gray-500">
                {lands.length} {lands.length === 1 ? 'property' : 'properties'}
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
                {error}
              </div>
            )}

            {lands.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏞️</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No properties listed yet</h3>
                <p className="text-gray-600 mb-6">
                  Start by adding your first property to attract potential renters.
                </p>
                <Link to="/add-land" className="btn btn-primary btn-md">
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Add Your First Property
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {lands.map((land) => (
                  <div key={land._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{land.title}</h3>
                          {getStatusBadge(land.status)}
                        </div>
                        
                        <div className="flex items-center text-gray-600 mb-2">
                          <MapPinIcon className="h-4 w-4 mr-1" />
                          <span className="text-sm">
                            {land.location.city}, {land.location.state}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Size:</span> {land.size.value} {land.size.unit}
                          </div>
                          <div>
                            <span className="font-medium">Price:</span> ${land.price.amount}/{land.price.period.replace('_', ' ')}
                          </div>
                          <div>
                            <span className="font-medium">Type:</span> {land.type.charAt(0).toUpperCase() + land.type.slice(1)}
                          </div>
                          <div>
                            <span className="font-medium">Views:</span> {land.views || 0}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-4 lg:mt-0">
                        <Link
                          to={`/lands/${land._id}`}
                          className="btn btn-ghost btn-sm"
                          title="View Property"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/edit-land/${land._id}`}
                          className="btn btn-ghost btn-sm"
                          title="Edit Property"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteLand(land._id)}
                          className="btn btn-ghost btn-sm text-red-600 hover:bg-red-50"
                          title="Delete Property"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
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

export default OwnerDashboard;
