import React, { useState, useContext } from "react";
import { AuthContext } from "../Context/AuthProvider";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const { register } = useContext(AuthContext);
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    password: "", 
    confirmPassword: "",
    userType: "renter"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);

    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        userType: form.userType
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <span className="logo-icon">🌾</span>
              <h1>LandRental</h1>
            </div>
            <h2>Create Account</h2>
            <p>Join thousands of farmers and landowners</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {/* User Type Selection */}
            <div className="user-type-section">
              <label className="section-label">Register As</label>
              <div className="user-type-options">
                <label className={`user-type-option ${form.userType === 'rental' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="userType"
                    value="rental"
                    checked={form.userType === 'rental'}
                    onChange={handleChange}
                  />
                  <div className="option-content">
                    <div className="option-icon">👤</div>
                    <div className="option-text">
                      <div className="option-title">Rental User</div>
                      <div className="option-description">Browse and rent lands</div>
                    </div>
                  </div>
                </label>

                <label className={`user-type-option ${form.userType === 'owner' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="userType"
                    value="owner"
                    checked={form.userType === 'owner'}
                    onChange={handleChange}
                  />
                  <div className="option-content">
                    <div className="option-icon">🏠</div>
                    <div className="option-text">
                      <div className="option-title">Land Owner</div>
                      <div className="option-description">List and manage properties</div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Full Name Field */}
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your full name"
                required
              />
            </div>

            {/* Email Field */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your email"
                required
              />
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Create a password"
                required
              />
            </div>

            {/* Confirm Password Field */}
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                className="form-input"
                placeholder="Confirm your password"
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="error-message">
                <span className="error-icon">⚠️</span>
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  Creating Account...
                </div>
              ) : (
                `Create ${form.userType === 'owner' ? 'Owner' : 'Rental'} Account`
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p className="auth-link-text">
              Already have an account?{" "}
              <Link to="/login" className="auth-link">
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <div className="auth-illustration">
          <div className="illustration-content">
            <div className="illustration-icon">🚜</div>
            <h3>Join Our Community</h3>
            <p>Connect with farmers, landowners, and agricultural professionals across India</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
