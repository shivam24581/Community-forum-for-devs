// ============================================================
// client/src/components/ProtectedRoute.jsx
// Redirects unauthenticated users to login
// ============================================================

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute wraps any route that requires authentication.
 * If the user is not logged in, they are redirected to /login,
 * and the original destination is saved in location state
 * so the user can be redirected back after logging in.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}  // Save where they were trying to go
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;
