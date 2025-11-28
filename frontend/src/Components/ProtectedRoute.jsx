import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../Context/AuthProvider';

const ProtectedRoute = ({ children, requiredUserType = null, redirectTo = "/login" }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const location = useLocation();

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // If specific user type is required and user doesn't match
  if (requiredUserType && user?.userType !== requiredUserType) {
    // Show access denied message
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">
            This page is only accessible to {requiredUserType}s.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            You are currently logged in as a <strong>{user?.userType}</strong>.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => window.history.back()}
              className="btn btn-primary w-full"
            >
              Go Back
            </button>
            <a href="/" className="btn btn-ghost w-full">
              Go to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
