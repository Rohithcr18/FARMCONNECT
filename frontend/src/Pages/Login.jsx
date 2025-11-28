import React, { useState, useContext } from "react";
import { AuthContext } from "../Context/AuthProvider";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ 
    email: "", 
    password: "", 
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
    setIsLoading(true);

    try {
      await login({
        email: form.email,
        password: form.password,
        userType: form.userType
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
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
            <h2>Welcome Back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {/* User Type Selection */}
            <div className="user-type-section">
              <label className="section-label">Login As</label>
              <div className="user-type-options">
                <label className={`user-type-option ${form.userType === 'renter' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="userType"
                    value="renter"
                    checked={form.userType === 'renter'}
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
                      <div className="option-description">Manage your properties</div>
                    </div>
                  </div>
                </label>
              </div>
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
                placeholder="Enter your password"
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
                  Signing In...
                </div>
              ) : (
                `Sign In as ${form.userType === 'owner' ? 'Owner' : 'Rental User'}`
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p className="auth-link-text">
              Don't have an account?{" "}
              <Link to="/register" className="auth-link">
                Create Account
              </Link>
            </p>
            <Link to="/forgot-password" className="forgot-password">
              Forgot Password?
            </Link>
          </div>
        </div>

        <div className="auth-illustration">
          <div className="illustration-content">
            <div className="illustration-icon">🌱</div>
            <h3>Grow Your Dreams</h3>
            <p>Connect with the best agricultural lands and equipment across India</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
