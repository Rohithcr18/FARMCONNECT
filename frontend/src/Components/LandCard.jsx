import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../Context/AuthProvider";
import { useLand } from "../Context/LandProvider";
import ContactForm from "./ContactForm";

const LandCard = ({ land }) => {
  const { user } = useContext(AuthContext);
  const { toggleFavorite } = useLand();
  const [showContactForm, setShowContactForm] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Get primary image from backend images array or use placeholder
  const getPrimaryImage = () => {
    if (land.images && land.images.length > 0) {
      const primaryImg = land.images.find(img => img.isPrimary) || land.images[0];
      const imageUrl = primaryImg.url;
      
      // If the URL starts with '/uploads', prepend the backend base URL
      if (imageUrl.startsWith('/uploads')) {
        return `http://localhost:5000${imageUrl}`;
      }
      return imageUrl;
    }
    
    // Fallback to land.imageUrl or default placeholder
    return land.imageUrl || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80';
  };
  
  const primaryImage = getPrimaryImage();

  // Format price display
  const formatPrice = () => {
    if (land.price && typeof land.price === 'object') {
      const { amount, period, currency } = land.price;
      const currencySymbol = currency === 'INR' ? '₹' : '$';
      const formattedAmount = new Intl.NumberFormat('en-IN', {
        style: 'decimal'
      }).format(amount);
      
      const periodText = {
        'per_month': '/month',
        'per_year': '/year', 
        'per_season': '/season',
        'one_time': ''
      }[period] || '/month';
      
      return `${currencySymbol}${formattedAmount}${periodText}`;
    } else if (typeof land.price === 'number') {
      // Handle simple number price for backward compatibility
      return `₹${new Intl.NumberFormat('en-IN').format(land.price)}/month`;
    }
    return 'Price not available';
  };

  // Format size display
  const formatSize = () => {
    if (land.size && typeof land.size === 'object') {
      return `${land.size.value} ${land.size.unit}`;
    } else if (typeof land.size === 'string') {
      return land.size;
    }
    return 'Size not available';
  };

  // Format location display (new schema: city, state, address, zipCode at root)
  const formatLocation = () => {
    if (land.city && land.state) {
      return `${land.city}, ${land.state}`;
    } else if (land.location?.city && land.location?.state) {
      // fallback for old data
      return `${land.location.city}, ${land.location.state}`;
    } else if (land.address) {
      return land.address;
    } else if (land.location) {
      return land.location;
    }
    return 'Location not specified';
  };

  // Handle favorite toggle
  const handleFavoriteToggle = async () => {
    if (!user) {
      alert('Please login to add favorites');
      return;
    }
    
    try {
      setFavoriteLoading(true);
      const response = await toggleFavorite(land._id);
      setIsFavorited(response.data.isFavorited);
    } catch (error) {
      console.error('Error toggling favorite:', error);
      alert('Failed to update favorite. Please try again.');
    } finally {
      setFavoriteLoading(false);
    }
  };

  return (
    <>
      <div className="land-card">
        <div className="land-card-image">
          <img src={primaryImage} alt={land.title} />
          <div className="land-card-badges">
            <span className={`type-badge ${land.type}`}>
              {land.type.charAt(0).toUpperCase() + land.type.slice(1)}
            </span>
            {land.isFeatured && <span className="featured-badge">Featured</span>}
            {land.isVerified && <span className="verified-badge">✓ Verified</span>}
          </div>
        </div>
        
        <div className="land-card-content">
          <h3 className="land-title">{land.title}</h3>
          
          <div className="land-location">
            📍 {formatLocation()}
          </div>
          
          <div className="land-details">
            <div className="land-price">{formatPrice()}</div>
            <div className="land-size">📏 {formatSize()}</div>
          </div>
          
          {land.amenities && land.amenities.length > 0 && (
            <div className="land-amenities">
              {land.amenities.slice(0, 3).map((amenity, index) => (
                <span key={index} className="amenity-tag">{amenity}</span>
              ))}
              {land.amenities.length > 3 && (
                <span className="amenity-more">+{land.amenities.length - 3} more</span>
              )}
            </div>
          )}
          
          <div className="land-stats">
            <span className="views">👁 {land.views || 0} views</span>
            {land.rating?.count > 0 && (
              <span className="rating">
                ⭐ {land.rating.average.toFixed(1)} ({land.rating.count})
              </span>
            )}
          </div>
          
          <div className="land-card-actions">
            <Link to={`/lands/${land._id}`} className="btn btn-primary">
              View Details
            </Link>
            
            <button 
              onClick={() => setShowContactForm(true)}
              className="btn btn-secondary"
            >
              📞 Contact Owner
            </button>
            
            {user && (
              <button 
                onClick={handleFavoriteToggle}
                disabled={favoriteLoading}
                className={`btn btn-outline favorite-btn ${isFavorited ? 'favorited' : ''}`}
              >
                {favoriteLoading ? '...' : (isFavorited ? '💔' : '❤️')}
              </button>
            )}
          </div>
        </div>
      </div>

      {showContactForm && (
        <ContactForm 
          land={land} 
          onClose={() => setShowContactForm(false)} 
        />
      )}
    </>
  );
};

export default LandCard; 