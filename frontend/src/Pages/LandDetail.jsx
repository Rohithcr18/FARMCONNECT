import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const LandDetail = () => {
  const { id } = useParams();
  const [land, setLand] = useState(null);

  useEffect(() => {
    // TODO: Replace with real API call
    // Example: fetch land by id and setLand(response.data.land)
    setLand({
      id,
      title: "Green Acres",
      location: "Texas",
      price: 10000,
      images: [
        { url: "https://via.placeholder.com/800x400/27ae60/ffffff?text=Green+Acres", isPrimary: true }
      ],
      description: "Beautiful land in Texas with fertile soil and excellent water access. Perfect for farming or development. This property features rolling hills, mature trees, and a natural spring. The soil is rich and suitable for various agricultural activities."
    });
  }, [id]);

  if (!land) return <div className="loading">Loading...</div>;

  // Use backend images array for display
  const primaryImage = (land.images && land.images.length > 0 && (land.images.find(img => img.isPrimary)?.url || land.images[0].url))
    || land.imageUrl
    || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80';

  return (
    <div className="land-detail-container">
      <div className="land-detail-header">
        <h1 className="page-title">{land.title}</h1>
      </div>
      <img src={primaryImage} alt={land.title} className="land-detail-image" />
      <div className="land-detail-info">
        <h3>Property Details</h3>
        <p><strong>Description:</strong> {land.description}</p>
        <p><strong>Location:</strong> {land.location}</p>
        <p><strong>Price:</strong> ${land.price.toLocaleString()}</p>
        <button className="contact-button">
          Contact Owner
        </button>
      </div>
    </div>
  );
};

export default LandDetail; 