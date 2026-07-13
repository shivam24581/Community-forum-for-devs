// ============================================================
// client/src/components/Footer.jsx
// ============================================================

import { Link } from 'react-router-dom';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer style={footerStyle}>
      <div className="container">
        <div style={footerInnerStyle}>
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.2rem' }}>🎓</span>
            <span
              className="text-gradient"
              style={{ fontWeight: 700, fontSize: '1rem' }}
            >
              Devs Forum
            </span>
          </div>

          {/* Links */}
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/" style={linkStyle}>Home</Link>
            <Link to="/create" style={linkStyle}>Create Post</Link>
          </div>

          {/* Copyright */}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            © {year} Devs Forum. Built with ❤️ for developers.
          </p>
        </div>
      </div>
    </footer>
  );
};

const footerStyle = {
  borderTop: '1px solid var(--border-color)',
  padding: '2rem 0',
  background: 'var(--bg-surface)',
  marginTop: 'auto',
};

const footerInnerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: '1rem',
};

const linkStyle = {
  color: 'var(--text-muted)',
  fontSize: '0.875rem',
  textDecoration: 'none',
  transition: 'color 0.2s ease',
};

export default Footer;
