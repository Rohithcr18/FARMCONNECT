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

  // Get all lands with filters
  const fetchLands = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await landAPI.getAllLands(filters);
      setLands(response.data.lands);
      setPagination(response.data.pagination);
      return response;
    } catch (error) {
      console.error('Fetch lands error:', error);
      setError(error.response?.data?.message || 'Failed to fetch lands');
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
      const response = await landAPI.getLandById(id);
      return response.data.land;
    } catch (error) {
      console.error('Fetch land by ID error:', error);
      setError(error.response?.data?.message || 'Failed to fetch land details');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Create new land
  const createLand = async (landData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await landAPI.createLand(landData);
      // Add new land to the beginning of the list
      setLands(prev => [response.data.land, ...prev]);
      return response;
    } catch (error) {
      console.error('Create land error:', error);
      setError(error.response?.data?.message || 'Failed to create land');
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
      const response = await landAPI.updateLand(id, landData);
      // Update land in the list
      setLands(prev => prev.map(land => 
        land._id === id ? response.data.land : land
      ));
      return response;
    } catch (error) {
      console.error('Update land error:', error);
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
      await landAPI.deleteLand(id);
      // Remove land from the list
      setLands(prev => prev.filter(land => land._id !== id));
    } catch (error) {
      console.error('Delete land error:', error);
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
      const response = await landAPI.getUserLands(filters);
      setLands(response.data.lands);
      setPagination(response.data.pagination);
      return response;
    } catch (error) {
      console.error('Fetch user lands error:', error);
      setError(error.response?.data?.message || 'Failed to fetch user lands');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Toggle favorite
  const toggleFavorite = async (landId) => {
    try {
      const response = await landAPI.toggleFavorite(landId);
      return response;
    } catch (error) {
      console.error('Toggle favorite error:', error);
      throw error;
    }
  };

  // Get user favorites
  const fetchUserFavorites = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await landAPI.getUserFavorites(filters);
      setLands(response.data.lands);
      setPagination(response.data.pagination);
      return response;
    } catch (error) {
      console.error('Fetch user favorites error:', error);
      setError(error.response?.data?.message || 'Failed to fetch favorites');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => setError(null);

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
    resetLands
  };

  return (
    <LandContext.Provider value={value}>
      {children}
    </LandContext.Provider>
  );
};
