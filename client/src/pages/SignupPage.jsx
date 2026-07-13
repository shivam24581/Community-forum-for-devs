// ============================================================
// client/src/pages/SignupPage.jsx - User Registration
// ============================================================

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiUserPlus } from 'react-icons/fi';

const SignupPage = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect to home
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // ── Validation ─────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};
    if (!formData.username) newErrors.username = 'Username is required';
    else if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters';
    else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) newErrors.username = 'Username can only contain letters, numbers, and underscores';

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Enter a valid email';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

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
      const { confirmPassword, ...submitData } = formData;
      const res = await authAPI.register(submitData);
      login(res.data.user, res.data.token);
      toast.success(`Welcome to Devs Forum, ${res.data.user.username}! 🎉`);
      setTimeout(() => navigate('/', { replace: true }), 50);
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Password Strength Indicator ────────────────────────────
  const getPasswordStrength = (password) => {
    if (!password) return null;
    if (password.length < 6) return { label: 'Too short', color: '#ef4444', width: '20%' };
    if (password.length < 8) return { label: 'Weak', color: '#f59e0b', width: '40%' };
    if (!/(?=.*[A-Z])(?=.*[0-9])/.test(password)) return { label: 'Fair', color: '#eab308', width: '60%' };
    if (password.length >= 10) return { label: 'Strong', color: '#10b981', width: '100%' };
    return { label: 'Good', color: '#22c55e', width: '80%' };
  };

  const strength = getPasswordStrength(formData.password);

  return (
    <div className="page-wrapper gradient-hero">
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={formContainerStyle} className="animate-fade-up">

          {/* ── Header ────────────────────────────── */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎓</div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Join Devs Forum
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Create your account and join the dev community
            </p>
          </div>

          {/* ── Form ──────────────────────────────── */}
          <form onSubmit={handleSubmit} noValidate>
            {/* Username */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-username">
                <FiUser size={13} style={{ display: 'inline', marginRight: 4 }} />
                Username
              </label>
              <input
                id="signup-username"
                className="form-input"
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="coolstudent42"
                autoComplete="username"
                style={errors.username ? { borderColor: '#ef4444' } : {}}
              />
              {errors.username && <span style={errorStyle}>{errors.username}</span>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">
                <FiMail size={13} style={{ display: 'inline', marginRight: 4 }} />
                Email Address
              </label>
              <input
                id="signup-email"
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
              <label className="form-label" htmlFor="signup-password">
                <FiLock size={13} style={{ display: 'inline', marginRight: 4 }} />
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="signup-password"
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  style={{ paddingRight: '3rem', ...(errors.password ? { borderColor: '#ef4444' } : {}) }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={eyeButtonStyle}
                >
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {/* Password strength bar */}
              {strength && (
                <div style={{ marginTop: '0.4rem' }}>
                  <div style={{ height: '4px', background: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: strength.width, background: strength.color, transition: 'width 0.3s ease, background 0.3s ease', borderRadius: '2px' }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: strength.color, marginTop: '0.2rem', display: 'block' }}>
                    {strength.label}
                  </span>
                </div>
              )}
              {errors.password && <span style={errorStyle}>{errors.password}</span>}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-confirm">
                <FiLock size={13} style={{ display: 'inline', marginRight: 4 }} />
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                className="form-input"
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                autoComplete="new-password"
                style={errors.confirmPassword ? { borderColor: '#ef4444' } : {}}
              />
              {errors.confirmPassword && <span style={errorStyle}>{errors.confirmPassword}</span>}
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
                  <FiUserPlus size={18} /> Create Account
                </>
              )}
            </button>
          </form>

          {/* ── Footer Link ───────────────────────── */}
          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link
              to="/login"
              style={{ color: 'var(--primary-light)', fontWeight: 600, textDecoration: 'none' }}
            >
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const formContainerStyle = {
  width: '100%',
  maxWidth: '460px',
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

export default SignupPage;
