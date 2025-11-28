import React, { createContext, useState, useContext } from 'react';
import { landAPI } from '../services/api';

const LandContext = createContext();

export const useLand = () => {
  const context = useContext(LandContext);
  if (!context) {
    throw new Error('useLand must be used within a LandProvider');
  }
  return context;
};

export const LandProvider = ({ children }) => {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
    hasNext: false,
    hasPrev: false
  });

  // Enhanced logging for debugging
  const log = (message, data = null) => {
    console.log(`🏞️ LandProvider: ${message}`, data ? data : '');
  };

  // Get all lands with filters
  const fetchLands = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      log('Fetching lands with filters:', filters);
      
      const response = await landAPI.getAllLands(filters);
      log('API Response received:', {
        success: response.success,
        landsCount: response.data?.lands?.length || 0,
        pagination: response.data?.pagination
      });
      
      if (response.success && response.data) {
        setLands(response.data.lands || []);
        setPagination(response.data.pagination || {
          current: 1,
          pages: 1,
          total: response.data.lands?.length || 0,
          hasNext: false,
          hasPrev: false
        });
        log('Lands updated successfully:', response.data.lands?.length);
      } else {
        throw new Error('Invalid API response structure');
      }
      
      return response;
    } catch (error) {
      console.error('❌ Fetch lands error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch lands';
      setError(errorMessage);
      log('Error occurred:', errorMessage);
      
      // Set empty state on error
      setLands([]);
      setPagination({
        current: 1,
        pages: 1,
        total: 0,
        hasNext: false,
        hasPrev: false
      });
      
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get single land by ID
  const fetchLandById = async (id) => {
    try {
      setLoading(true);
      setError(null);
      log('Fetching land by ID:', id);
      
      const response = await landAPI.getLandById(id);
      log('Single land fetched:', response.data?.land?.title);
      
      return response.data.land;
    } catch (error) {
      console.error('❌ Fetch land by ID error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to fetch land details';
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Create new land with enhanced validation
  const createLand = async (landData) => {
    try {
      setLoading(true);
      setError(null);
      log('Creating new land:', landData.title);
      
      // Validate required fields
      if (!landData.title || !landData.description || !landData.type) {
        throw new Error('Missing required fields: title, description, or type');
      }
      
      const response = await landAPI.createLand(landData);
      log('Land created successfully:', response.data?.land?._id);
      
      // Add new land to the beginning of the list
      if (response.success && response.data?.land) {
        setLands(prev => [response.data.land, ...prev]);
        log('Land added to list, new count:', lands.length + 1);
      }
      
      return response;
    } catch (error) {
      console.error('❌ Create land error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create land';
      setError(errorMessage);
      log('Create error:', errorMessage);
      
      // Log validation errors if present
      if (error.response?.data?.errors) {
        log('Validation errors:', error.response.data.errors);
      }
      
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update land
  const updateLand = async (id, landData) => {
    try {
      setLoading(true);
      setError(null);
      log('Updating land:', id);
      
      const response = await landAPI.updateLand(id, landData);
      
      // Update land in the list
      setLands(prev => prev.map(land => 
        land._id === id ? response.data.land : land
      ));
      
      log('Land updated successfully');
      return response;
    } catch (error) {
      console.error('❌ Update land error:', error);
      setError(error.response?.data?.message || 'Failed to update land');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete land
  const deleteLand = async (id) => {
    try {
      setLoading(true);
      setError(null);
      log('Deleting land:', id);
      
      await landAPI.deleteLand(id);
      
      // Remove land from the list
      setLands(prev => prev.filter(land => land._id !== id));
      
      log('Land deleted successfully');
    } catch (error) {
      console.error('❌ Delete land error:', error);
      setError(error.response?.data?.message || 'Failed to delete land');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get user's lands
  const fetchUserLands = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      log('Fetching user lands');
      
      const response = await landAPI.getUserLands(filters);
      setLands(response.data.lands);
      setPagination(response.data.pagination);
      
      log('User lands fetched:', response.data.lands.length);
      return response;
    } catch (error) {
      console.error('❌ Fetch user lands error:', error);
      setError(error.response?.data?.message || 'Failed to fetch user lands');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Toggle favorite
  const toggleFavorite = async (landId) => {
    try {
      log('Toggling favorite for land:', landId);
      const response = await landAPI.toggleFavorite(landId);
      log('Favorite toggled:', response.data?.isFavorited);
      return response;
    } catch (error) {
      console.error('❌ Toggle favorite error:', error);
      throw error;
    }
  };

  // Get user favorites
  const fetchUserFavorites = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      log('Fetching user favorites');
      
      const response = await landAPI.getUserFavorites(filters);
      setLands(response.data.lands);
      setPagination(response.data.pagination);
      
      log('User favorites fetched:', response.data.lands.length);
      return response;
    } catch (error) {
      console.error('❌ Fetch user favorites error:', error);
      setError(error.response?.data?.message || 'Failed to fetch favorites');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => {
    setError(null);
    log('Error cleared');
  };

  // Reset lands
  const resetLands = () => {
    setLands([]);
    setPagination({
      current: 1,
      pages: 1,
      total: 0,
      hasNext: false,
      hasPrev: false
    });
    setError(null);
    log('Lands reset');
  };

  // Force refresh lands
  const refreshLands = async () => {
    log('Force refreshing lands');
    await fetchLands();
  };

  const value = {
    lands,
    loading,
    error,
    pagination,
    fetchLands,
    fetchLandById,
    createLand,
    updateLand,
    deleteLand,
    fetchUserLands,
    toggleFavorite,
    fetchUserFavorites,
    clearError,
    resetLands,
    refreshLands
  };

  return (
    <LandContext.Provider value={value}>
      {children}
    </LandContext.Provider>
  );
};
