import React, { createContext, useState, useEffect } from "react";
import { authAPI } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on app start
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Verify token with backend
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  // Verify token with backend
  const verifyToken = async () => {
    try {
      const data = await authAPI.getProfile();
      setUser(data.data.user);
    } catch (error) {
      console.error("Token verification failed:", error);
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const data = await authAPI.login({
        email: credentials.email,
        password: credentials.password,
        userType: credentials.userType || "renter"
      });
      
      // Store token and user data
      localStorage.setItem("token", data.data.token);
      setUser(data.data.user);
      return data;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const data = await authAPI.register({
        name: userData.name,
        email: userData.email,
        password: userData.password,
        userType: userData.userType || "renter",
        phone: userData.phone || "",
        address: userData.address || {}
      });
      
      // Store token and user data
      localStorage.setItem("token", data.data.token);
      setUser(data.data.user);
      return data;
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Remove token and user data regardless of API call success
      localStorage.removeItem("token");
      setUser(null);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const data = await authAPI.updateProfile(profileData);
      setUser(data.data.user);
      return data;
    } catch (error) {
      console.error("Profile update error:", error);
      throw error;
    }
  };

  const changePassword = async (passwordData) => {
    try {
      const data = await authAPI.changePassword(passwordData);
      return data;
    } catch (error) {
      console.error("Password change error:", error);
      throw error;
    }
  };

  // Helper function to make authenticated API calls
  const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem("token");
    const API_BASE_URL = 'http://localhost:5000/api';
    const defaultHeaders = {
      "Content-Type": "application/json",
      ...(token && { "Authorization": `Bearer ${token}` })
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API call failed");
    }

    return data;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    apiCall
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 