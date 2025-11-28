import React from "react";
import { Link } from "react-router-dom";
import LandSlideshow from "../Components/LandSlideshow";

const Home = () => (
  <div className="home-page">
    {/* Featured Lands Slideshow Section */}
    <section className="slideshow-section py-8 md:py-12">
      <div className="container-custom">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Discover Premium Land Opportunities Across India
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-8">
            India's most trusted platform for agricultural and development land rentals. 
            From fertile farmlands in Punjab and UP to prime development plots in Mumbai and Bengaluru, 
            discover verified properties with transparent pricing and direct owner contact.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Link to="/lands" className="btn btn-primary btn-lg">
              Browse All Lands
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              List Your Land
            </Link>
          </div>
        </div>
        <LandSlideshow />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
          <div className="stats-card">
            <div className="text-3xl font-bold text-primary-600 mb-2">2,500+</div>
            <div className="text-gray-600">Active Properties</div>
          </div>
          <div className="stats-card">
            <div className="text-3xl font-bold text-primary-600 mb-2">8,000+</div>
            <div className="text-gray-600">Successful Deals</div>
          </div>
          <div className="stats-card">
            <div className="text-3xl font-bold text-primary-600 mb-2">150+</div>
            <div className="text-gray-600">Cities & Districts</div>
          </div>
          <div className="stats-card">
            <div className="text-3xl font-bold text-primary-600 mb-2">25+</div>
            <div className="text-gray-600">States Covered</div>
          </div>
        </div>
      </div>
    </section>

    


    {/* CTA Section */}
    <section className="cta-section">
      <div className="container">
        <div className="cta-content">
          <h2 style={{ color: '#15803d' }}>Transform Your Agricultural Dreams into Reality</h2>
          <p style={{ color: '#15803d' }}>Join 50,000+ farmers, investors, and developers who trust us for their land requirements across India.</p>
          <div className="cta-actions">
            <Link to="/lands" className="btn btn-primary">Start Searching</Link>
            <Link to="/register" className="btn btn-outline">Create Account</Link>
          </div>
        </div>
      </div>
    </section>

    {/* Categories Section */}
    <section className="categories-section">
      <div className="container">
        <div className="section-header">
          <h2>Land Categories</h2>
          <p>Find the type of land that suits your needs</p>
        </div>
        <div className="categories-grid">
          <div className="category-card">
            <div className="category-icon">🌾</div>
            <h3>Agricultural</h3>
            <p>Farming, crops, livestock</p>
            <Link to="/lands/agricultural" className="category-link">Browse →</Link>
          </div>
          <div className="category-card">
            <div className="category-icon">🏗️</div>
            <h3>Development</h3>
            <p>Construction, commercial use</p>
            <Link to="/lands/development" className="category-link">Browse →</Link>
          </div>
        </div>
      </div>
    </section>
  </div>
);

export default Home;
