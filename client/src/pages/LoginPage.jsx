// ============================================================
// client/src/pages/LoginPage.jsx - User Login
// ============================================================

import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn } from 'react-icons/fi';

const LoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to where user was trying to go, or home
  const from = location.state?.from?.pathname || '/';

  // If already logged in, go home immediately
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // ── Client-side Validation ─────────────────────────────────
  const validate = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Enter a valid email';
    if (!formData.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  // ── Submit ─────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      const res = await authAPI.login(formData);
      login(res.data.user, res.data.token);
      toast.success(`Welcome back, ${res.data.user.username}! 🎉`);
      // navigate after a tick to let AuthContext state settle
      setTimeout(() => navigate(from, { replace: true }), 50);
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-wrapper gradient-hero">
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={formContainerStyle} className="animate-fade-up">

          {/* ── Header ────────────────────────────── */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎓</div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Welcome Back
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Sign in to continue to{' '}
              <span className="text-gradient" style={{ fontWeight: 700 }}>Devs Forum</span>
            </p>
          </div>

          {/* ── Form ──────────────────────────────── */}
          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                <FiMail size={13} style={{ display: 'inline', marginRight: 4 }} />
                Email Address
              </label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                style={errors.email ? { borderColor: '#ef4444' } : {}}
              />
              {errors.email && <span style={errorStyle}>{errors.email}</span>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                <FiLock size={13} style={{ display: 'inline', marginRight: 4 }} />
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{ paddingRight: '3rem', ...(errors.password ? { borderColor: '#ef4444' } : {}) }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={eyeButtonStyle}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {errors.password && <span style={errorStyle}>{errors.password}</span>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', fontSize: '1rem', marginTop: '0.5rem' }}
            >
              {isLoading ? (
                <div className="spinner spinner-sm" />
              ) : (
                <>
                  <FiLogIn size={18} /> Sign In
                </>
              )}
            </button>
          </form>

          {/* ── Footer Link ───────────────────────── */}
          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Don't have an account?{' '}
            <Link
              to="/signup"
              style={{ color: 'var(--primary-light)', fontWeight: 600, textDecoration: 'none' }}
            >
              Create one →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const formContainerStyle = {
  width: '100%',
  maxWidth: '440px',
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xl)',
  padding: '2.5rem',
  boxShadow: 'var(--shadow-lg)',
};

const errorStyle = {
  color: '#f87171',
  fontSize: '0.8rem',
  marginTop: '0.25rem',
};

const eyeButtonStyle = {
  position: 'absolute',
  right: '0.85rem',
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: 'var(--text-muted)',
  padding: '0.25rem',
};

export default LoginPage;
