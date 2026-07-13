// ============================================================
// client/src/pages/HomePage.jsx - Main Feed
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { FiSearch, FiPlusCircle, FiFilter, FiRefreshCw } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'General', 'Technology', 'Science', 'Arts', 'Sports', 'Events', 'Questions', 'Announcements'];

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalPosts, setTotalPosts] = useState(0);
  const searchTimer = useRef(null);

  // ── Fetch Posts ────────────────────────────────────────────
  const fetchPosts = useCallback(async (pageNum = 1, reset = false) => {
    if (pageNum === 1) setIsLoading(true);
    else setIsLoadingMore(true);

    try {
      const res = await postsAPI.getAll({ page: pageNum, limit: 9, search, category });
      const newPosts = res.data.posts;

      if (reset || pageNum === 1) {
        setPosts(newPosts);
      } else {
        setPosts((prev) => [...prev, ...newPosts]);
      }

      setTotalPosts(res.data.totalPosts);
      setHasMore(pageNum < res.data.totalPages);
      setError('');
    } catch (err) {
      setError('Failed to load posts. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [search, category]);

  // Refetch when search or category changes
  useEffect(() => {
    setPage(1);
    fetchPosts(1, true);
  }, [search, category]);

  // ── Debounced Search Input ─────────────────────────────────
  const handleSearchInput = (e) => {
    const value = e.target.value;
    setSearchInput(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setSearch(value);
    }, 500); // 500ms debounce
  };

  // ── Load More (Infinite Scroll) ───────────────────────────
  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage);
  };

  // ── Delete Post Handler ────────────────────────────────────
  const handleDelete = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
    setTotalPosts((t) => t - 1);
  };

  return (
    <div className="page-wrapper gradient-hero">
      <div className="container">

        {/* ── Hero Header ─────────────────────────── */}
        <div style={heroStyle} className="animate-fade-up">
          <div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.75rem)', fontWeight: 900, marginBottom: '0.5rem' }}>
              Welcome to{' '}
              <span className="text-gradient">Devs Forum</span> 🚀
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 520 }}>
              A modern community for developers to share ideas, ask questions, and connect.
            </p>
          </div>
          {isAuthenticated && (
            <Link to="/create" className="btn btn-primary" style={{ flexShrink: 0 }}>
              <FiPlusCircle size={18} /> New Post
            </Link>
          )}
        </div>

        {/* ── Search & Filters ────────────────────── */}
        <div style={filtersStyle}>
          {/* Search */}
          <div style={searchContainerStyle}>
            <FiSearch
              size={16}
              style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}
            />
            <input
              id="search-posts"
              className="form-input"
              type="text"
              placeholder="Search posts..."
              value={searchInput}
              onChange={handleSearchInput}
              style={{ paddingLeft: '2.75rem', maxWidth: '400px' }}
            />
          </div>

          {/* Category Filters */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={categoryButtonStyle(cat === category)}
                id={`cat-${cat.toLowerCase()}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* ── Stats Bar ────────────────────────────── */}
        <div style={statsStyle}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {isLoading ? 'Loading...' : `${totalPosts} post${totalPosts !== 1 ? 's' : ''} found`}
          </span>
          <button
            onClick={() => fetchPosts(1, true)}
            className="btn btn-ghost"
            style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}
            title="Refresh"
          >
            <FiRefreshCw size={14} />
          </button>
        </div>

        {/* ── Content ──────────────────────────────── */}
        {isLoading ? (
          <LoadingSpinner text="Loading posts..." />
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😕</div>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={() => fetchPosts(1, true)} style={{ marginTop: '1rem' }}>
              Try Again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>No posts found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              {search ? `No results for "${search}"` : 'Be the first to start a conversation!'}
            </p>
            {isAuthenticated && (
              <Link to="/create" className="btn btn-primary">
                <FiPlusCircle /> Create a Post
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Post Grid */}
            <div style={gridStyle}>
              {posts.map((post, i) => (
                <div key={post._id} style={{ animationDelay: `${i * 0.05}s` }}>
                  <PostCard post={post} onDelete={handleDelete} />
                </div>
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
                <button
                  className="btn btn-secondary"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? (
                    <>
                      <div className="spinner spinner-sm" /> Loading...
                    </>
                  ) : (
                    'Load More Posts'
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────
const heroStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '1.5rem',
  marginBottom: '2rem',
  flexWrap: 'wrap',
};

const filtersStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  marginBottom: '1.25rem',
};

const searchContainerStyle = {
  position: 'relative',
  width: '100%',
};

const statsStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '1.25rem',
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
  gap: '1.25rem',
};

const categoryButtonStyle = (active) => ({
  padding: '0.3rem 0.9rem',
  borderRadius: 'var(--radius-full)',
  fontSize: '0.8rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  border: '1px solid',
  background: active ? 'var(--primary)' : 'var(--bg-glass)',
  color: active ? 'white' : 'var(--text-secondary)',
  borderColor: active ? 'var(--primary)' : 'var(--border-color)',
});

export default HomePage;
