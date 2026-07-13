// ============================================================
// client/src/context/AuthContext.jsx - Global Auth State
// ============================================================

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Create the context
const AuthContext = createContext(null);

/**
 * AuthProvider wraps the app and provides:
 * - user: current user object
 * - token: JWT token string
 * - isLoading: while checking localStorage
 * - login(userData, token): call after successful login
 * - logout(): clears auth state
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // Loading while checking localStorage

  // On mount: check if a token is saved in localStorage
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('devsforumn_token');
      const savedUser = localStorage.getItem('devsforumn_user');

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Failed to load auth state:', error);
      localStorage.removeItem('devsforumn_token');
      localStorage.removeItem('devsforumn_user');
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * login - Called after successful API auth response
   * Saves token and user to state + localStorage
   */
  const login = useCallback((userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('devsforumn_token', authToken);
    localStorage.setItem('devsforumn_user', JSON.stringify(userData));
  }, []);

  /**
   * logout - Clears all auth state and localStorage
   */
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('devsforumn_token');
    localStorage.removeItem('devsforumn_user');
  }, []);

  /**
   * updateUser - Updates the stored user object (e.g. after profile update)
   */
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('devsforumn_user', JSON.stringify(updatedUser));
  }, []);

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!token && !!user,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * useAuth hook - Access auth context in any component
 * Usage: const { user, login, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
