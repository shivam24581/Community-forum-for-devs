// ============================================================
// client/src/components/Navbar.jsx - Top Navigation Bar
// ============================================================

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiSun, FiMoon, FiPlusCircle, FiUser, FiLogOut,
  FiLogIn, FiMenu, FiX, FiMessageSquare,
} from 'react-icons/fi';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [theme, setTheme] = useState(() => localStorage.getItem('cf_theme') || 'dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cf_theme', theme);
  }, [theme]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Navbar shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
  };

  const getInitials = (name) => name?.charAt(0).toUpperCase() || '?';

  return (
    <nav style={navStyle(scrolled)}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: 'var(--nav-height)' }}>

        {/* ── Logo ─────────────────────────────────────── */}
        <Link to="/" style={logoStyle}>
          <span style={{ fontSize: '1.2rem' }}>🚀</span>
          <span className="text-gradient" style={{ fontSize: '1.2rem', fontWeight: 800 }}>
            Devs Forum
          </span>
        </Link>

        {/* ── Desktop Nav Links ─────────────────────── */}
        <div style={navLinksStyle} className="desktop-nav">
          <Link to="/" style={navLinkStyle(location.pathname === '/')}>Home</Link>
          {isAuthenticated && (
            <Link to="/create" style={navLinkStyle(location.pathname === '/create')}>
              <FiPlusCircle size={16} /> Create Post
            </Link>
          )}
        </div>

        {/* ── Right Side ───────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: 'auto' }}>

          {/* Theme Toggle */}
          <button
            className="btn btn-ghost"
            onClick={toggleTheme}
            title="Toggle theme"
            style={{ padding: '0.5rem', borderRadius: '50%' }}
          >
            {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          {/* Desktop Auth Buttons */}
          <div className="desktop-nav">
            {isAuthenticated ? (
              <div ref={dropdownRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setDropdownOpen((o) => !o)}
                  style={avatarButtonStyle}
                  title="Account menu"
                >
                  <div className="avatar">
                    {getInitials(user?.username)}
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {user?.username}
                  </span>
                </button>

                {dropdownOpen && (
                  <div style={dropdownStyle} className="animate-fade-in">
                    <Link to={`/profile/${user?._id}`} style={dropdownItemStyle}>
                      <FiUser size={15} /> My Profile
                    </Link>
                    <Link to="/create" style={dropdownItemStyle}>
                      <FiPlusCircle size={15} /> New Post
                    </Link>
                    <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.25rem 0' }} />
                    <button onClick={handleLogout} style={{ ...dropdownItemStyle, width: '100%', color: '#f87171' }}>
                      <FiLogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" style={{ fontSize: '0.875rem' }}>
                  <FiLogIn size={16} /> Login
                </Link>
                <Link to="/signup" className="btn btn-primary" style={{ fontSize: '0.875rem' }}>
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="mobile-menu-btn btn btn-ghost"
            onClick={() => setMenuOpen((o) => !o)}
            style={{ padding: '0.5rem' }}
          >
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* ── Mobile Menu ─────────────────────────── */}
      {menuOpen && (
        <div style={mobileMenuStyle} className="animate-fade-in">
          <Link to="/" style={mobileNavItemStyle}>🏠 Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/create" style={mobileNavItemStyle}>✏️ Create Post</Link>
              <Link to={`/profile/${user?._id}`} style={mobileNavItemStyle}>👤 My Profile</Link>
              <button onClick={handleLogout} style={{ ...mobileNavItemStyle, color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}>
                🚪 Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={mobileNavItemStyle}>🔑 Login</Link>
              <Link to="/signup" style={mobileNavItemStyle}>📝 Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

// ── Inline Styles ────────────────────────────────────────────
const navStyle = (scrolled) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  zIndex: 1000,
  height: 'var(--nav-height)',
  background: scrolled
    ? 'rgba(15, 15, 19, 0.95)'
    : 'rgba(15, 15, 19, 0.8)',
  backdropFilter: 'blur(20px)',
  borderBottom: '1px solid var(--border-color)',
  transition: 'background 0.3s ease, box-shadow 0.3s ease',
  boxShadow: scrolled ? '0 4px 20px rgba(0,0,0,0.3)' : 'none',
});

const logoStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  textDecoration: 'none',
  flexShrink: 0,
};

const navLinksStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  marginLeft: '2rem',
};

const navLinkStyle = (active) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem',
  padding: '0.4rem 0.9rem',
  borderRadius: 'var(--radius-full)',
  fontSize: '0.875rem',
  fontWeight: 500,
  color: active ? 'var(--primary-light)' : 'var(--text-secondary)',
  background: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
  transition: 'all 0.2s ease',
  textDecoration: 'none',
});

const avatarButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '0.25rem',
  borderRadius: 'var(--radius-full)',
};

const dropdownStyle = {
  position: 'absolute',
  right: 0,
  top: 'calc(100% + 0.5rem)',
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: '0.5rem',
  minWidth: '180px',
  boxShadow: 'var(--shadow-lg)',
  zIndex: 100,
};

const dropdownItemStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0.6rem 0.75rem',
  borderRadius: 'var(--radius-sm)',
  fontSize: '0.875rem',
  color: 'var(--text-primary)',
  textDecoration: 'none',
  transition: 'background 0.15s ease',
  cursor: 'pointer',
  background: 'transparent',
  border: 'none',
  fontFamily: 'var(--font-sans)',
  width: '100%',
  textAlign: 'left',
};

const mobileMenuStyle = {
  position: 'absolute',
  top: 'var(--nav-height)',
  left: 0,
  right: 0,
  background: 'var(--bg-surface)',
  borderBottom: '1px solid var(--border-color)',
  padding: '1rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
};

const mobileNavItemStyle = {
  padding: '0.75rem 1rem',
  borderRadius: 'var(--radius-md)',
  fontSize: '0.95rem',
  color: 'var(--text-primary)',
  textDecoration: 'none',
  display: 'block',
  transition: 'background 0.15s ease',
};

// Hide desktop nav on mobile via CSS in index.css
const styleTag = document.createElement('style');
styleTag.textContent = `
  .desktop-nav { display: flex; align-items: center; gap: 0.5rem; }
  .mobile-menu-btn { display: none; }
  @media (max-width: 768px) {
    .desktop-nav { display: none !important; }
    .mobile-menu-btn { display: flex !important; }
  }
`;
document.head.appendChild(styleTag);

export default Navbar;
