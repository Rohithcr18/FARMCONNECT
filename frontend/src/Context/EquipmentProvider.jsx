import React, { createContext, useState, useContext } from 'react';
import { equipmentAPI } from '../services/api';

const EquipmentContext = createContext();

export const useEquipment = () => {
  const context = useContext(EquipmentContext);
  if (!context) {
    throw new Error('useEquipment must be used within an EquipmentProvider');
  }
  return context;
};

export const EquipmentProvider = ({ children }) => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
    hasNext: false,
    hasPrev: false
  });

  // Get all equipment with filters
  const fetchEquipment = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await equipmentAPI.getAllEquipment(filters);
      setEquipment(response.data.equipment);
      setPagination(response.data.pagination);
      return response;
    } catch (error) {
      console.error('Fetch equipment error:', error);
      setError(error.response?.data?.message || 'Failed to fetch equipment');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get single equipment by ID
  const fetchEquipmentById = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await equipmentAPI.getEquipmentById(id);
      return response.data.equipment;
    } catch (error) {
      console.error('Fetch equipment by ID error:', error);
      setError(error.response?.data?.message || 'Failed to fetch equipment details');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Create new equipment
  const createEquipment = async (equipmentData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await equipmentAPI.createEquipment(equipmentData);
      // Add new equipment to the beginning of the list
      setEquipment(prev => [response.data.equipment, ...prev]);
      return response;
    } catch (error) {
      console.error('Create equipment error:', error);
      setError(error.response?.data?.message || 'Failed to create equipment');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update equipment
  const updateEquipment = async (id, equipmentData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await equipmentAPI.updateEquipment(id, equipmentData);
      // Update equipment in the list
      setEquipment(prev => prev.map(item => 
        item._id === id ? response.data.equipment : item
      ));
      return response;
    } catch (error) {
      console.error('Update equipment error:', error);
      setError(error.response?.data?.message || 'Failed to update equipment');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Delete equipment
  const deleteEquipment = async (id) => {
    try {
      setLoading(true);
      setError(null);
      await equipmentAPI.deleteEquipment(id);
      // Remove equipment from the list
      setEquipment(prev => prev.filter(item => item._id !== id));
    } catch (error) {
      console.error('Delete equipment error:', error);
      setError(error.response?.data?.message || 'Failed to delete equipment');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get user's equipment
  const fetchUserEquipment = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await equipmentAPI.getUserEquipment(filters);
      setEquipment(response.data.equipment);
      setPagination(response.data.pagination);
      return response;
    } catch (error) {
      console.error('Fetch user equipment error:', error);
      setError(error.response?.data?.message || 'Failed to fetch user equipment');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => setError(null);

  // Reset equipment
  const resetEquipment = () => {
    setEquipment([]);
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
    equipment,
    loading,
    error,
    pagination,
    fetchEquipment,
    fetchEquipmentById,
    createEquipment,
    updateEquipment,
    deleteEquipment,
    fetchUserEquipment,
    clearError,
    resetEquipment
  };

  return (
    <EquipmentContext.Provider value={value}>
      {children}
    </EquipmentContext.Provider>
  );
};
