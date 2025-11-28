import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthProvider";
import { equipmentAPI } from '../services/api';

const AddEquipment = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    zipCode: "",
    price: "",
    pricePeriod: "per_day", // per_day, per_week, per_month
    category: "tractors", // tractors, harvesters, plows, irrigation, tools
    condition: "good", // excellent, good, fair, poor
    year: "",
    brand: "",
    model: "",
    description: "",
    specifications: {
      power: "",
      capacity: "",
      fuelType: "",
      weight: ""
    },
    contactPhone: "",
    contactEmail: "",
    images: []
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith('specifications.')) {
      const specKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        specifications: {
          ...prev.specifications,
          [specKey]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      images: files
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Parse location into city and state
      const [city, state] = formData.location.split(',').map(s => s.trim());
      
      // Create FormData for file uploads
      const formDataToSend = new FormData();
      
      // Add text fields
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('condition', formData.condition);
      formDataToSend.append('year', parseInt(formData.year));
      formDataToSend.append('rentalPrice[amount]', parseFloat(formData.price));
      formDataToSend.append('rentalPrice[period]', formData.pricePeriod);
      formDataToSend.append('rentalPrice[currency]', 'INR');
      formDataToSend.append('location[address]', formData.location);
      formDataToSend.append('location[city]', city || '');
      formDataToSend.append('location[state]', state || '');
      formDataToSend.append('location[zipCode]', formData.zipCode || '');
      
      // Add specifications
      Object.keys(formData.specifications).forEach(key => {
        if (formData.specifications[key]) {
          formDataToSend.append(`specifications[${key}]`, formData.specifications[key]);
        }
      });
      
      // Add optional fields
      if (formData.brand) formDataToSend.append('brand', formData.brand);
      if (formData.model) formDataToSend.append('model', formData.model);
      if (formData.contactPhone) formDataToSend.append('contactPhone', formData.contactPhone);
      if (formData.contactEmail) formDataToSend.append('contactEmail', formData.contactEmail);
      
      formDataToSend.append('availability[isAvailable]', true);
      formDataToSend.append('availability[availableFrom]', new Date().toISOString());
      formDataToSend.append('status', 'active');
      
      // Add image files
      if (formData.images && formData.images.length > 0) {
        formData.images.forEach((image, index) => {
          formDataToSend.append('images', image);
          if (index === 0) {
            formDataToSend.append('primaryImageIndex', '0');
          }
        });
      }

      const response = await equipmentAPI.createEquipmentWithImages(formDataToSend);
      
      if (response.success) {
        alert("Equipment listing added successfully!");
        navigate("/dashboard");
      } else {
        throw new Error(response.message || 'Failed to create equipment listing');
      }
    } catch (error) {
      console.error('Error creating equipment:', error);
      alert(error.response?.data?.message || error.message || "Error adding equipment listing. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="error-container">
        <h2>Access Denied</h2>
        <p>Please login to add equipment listings.</p>
      </div>
    );
  }

  // Check if user is an owner
  if (user.userType !== 'owner') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">
            Only equipment owners can add new equipment listings.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            You are currently logged in as a <strong>{user.userType}</strong>.
            To list equipment, you need to register as an owner.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="btn btn-primary w-full"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => navigate('/equipment')}
              className="btn btn-ghost w-full"
            >
              Browse Equipment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="add-land-container">
      <div className="page-header">
        <h1 className="page-title">Add New Equipment Listing</h1>
        <p className="page-subtitle">List your agricultural equipment for rent and reach potential renters</p>
      </div>

      <div className="add-land-form-container">
        <form onSubmit={handleSubmit} className="add-land-form">
          {/* Basic Information */}
          <div className="form-section">
            <h3 className="section-title">Basic Information</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Equipment Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. John Deere 5050D Tractor"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="tractors">Tractors</option>
                  <option value="harvesters">Harvesters</option>
                  <option value="plows">Plows & Tillers</option>
                  <option value="irrigation">Irrigation Equipment</option>
                  <option value="tools">Tools & Implements</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="location">Location *</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Mumbai, Maharashtra"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="zipCode">PIN Code *</label>
                <input
                  type="text"
                  id="zipCode"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  required
                  placeholder="Enter 6-digit PIN code"
                  pattern="[0-9]{6}"
                  title="Please enter a valid 6-digit PIN code"
                  maxLength="6"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Rental Price (₹) *</label>
                <div className="price-input-group">
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 2000"
                    min="0"
                  />
                  <select
                    name="pricePeriod"
                    value={formData.pricePeriod}
                    onChange={handleChange}
                    className="period-select"
                  >
                    <option value="per_day">/Day</option>
                    <option value="per_week">/Week</option>
                    <option value="per_month">/Month</option>
                  </select>
                </div>
                <small className="price-helper">
                  Typical range: ₹500-₹5,000 per day depending on equipment type
                </small>
              </div>
              
              <div className="form-group">
                <label htmlFor="condition">Condition *</label>
                <select
                  id="condition"
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  required
                >
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Describe your equipment, its features, maintenance history, and usage conditions..."
                rows="4"
              />
            </div>
          </div>

          {/* Equipment Details */}
          <div className="form-section">
            <h3 className="section-title">Equipment Details</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="year">Manufacturing Year</label>
                <input
                  type="number"
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  placeholder="e.g. 2020"
                  min="1990"
                  max={new Date().getFullYear()}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="brand">Brand</label>
                <input
                  type="text"
                  id="brand"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="e.g. John Deere, Mahindra, Tafe"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="model">Model</label>
              <input
                type="text"
                id="model"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="e.g. 5050D, Arjun 605 DI"
              />
            </div>
          </div>

          {/* Specifications */}
          <div className="form-section">
            <h3 className="section-title">Technical Specifications</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="specifications.power">Power/Engine (HP)</label>
                <input
                  type="text"
                  id="specifications.power"
                  name="specifications.power"
                  value={formData.specifications.power}
                  onChange={handleChange}
                  placeholder="e.g. 50 HP, 75 HP"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="specifications.capacity">Capacity/Size</label>
                <input
                  type="text"
                  id="specifications.capacity"
                  name="specifications.capacity"
                  value={formData.specifications.capacity}
                  onChange={handleChange}
                  placeholder="e.g. 5 feet, 1000 liters"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="specifications.fuelType">Fuel Type</label>
                <select
                  id="specifications.fuelType"
                  name="specifications.fuelType"
                  value={formData.specifications.fuelType}
                  onChange={handleChange}
                >
                  <option value="">Select fuel type</option>
                  <option value="diesel">Diesel</option>
                  <option value="petrol">Petrol</option>
                  <option value="electric">Electric</option>
                  <option value="manual">Manual/No Fuel</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="specifications.weight">Weight (kg)</label>
                <input
                  type="text"
                  id="specifications.weight"
                  name="specifications.weight"
                  value={formData.specifications.weight}
                  onChange={handleChange}
                  placeholder="e.g. 2500 kg"
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="form-section">
            <h3 className="section-title">Contact Information</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contactPhone">Phone Number</label>
                <input
                  type="tel"
                  id="contactPhone"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="contactEmail">Email Address</label>
                <input
                  type="email"
                  id="contactEmail"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="form-section">
            <h3 className="section-title">Equipment Images</h3>
            <div className="form-group">
              <label htmlFor="images">Upload Images</label>
              <input
                type="file"
                id="images"
                name="images"
                onChange={handleImageChange}
                multiple
                accept="image/*"
              />
              <p className="form-help">You can select multiple images. Supported formats: JPG, PNG, GIF. Maximum 10 images.</p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/dashboard")}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="loading-spinner"></span>
                  Adding Listing...
                </>
              ) : (
                "Add Equipment Listing"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEquipment;
