// ============================================================
// client/src/pages/PostDetailPage.jsx - Full Post View
// ============================================================

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDistanceToNow, formatFullDate } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import {
  FiArrowUp, FiShare2, FiArrowLeft, FiClock, FiUser,
  FiTag, FiTrash2, FiMessageCircle,
} from 'react-icons/fi';

const CATEGORIES = {
  General: '#6366f1', Technology: '#06b6d4', Science: '#10b981',
  Arts: '#ec4899', Sports: '#f59e0b', Events: '#8b5cf6',
  Questions: '#f97316', Announcements: '#ef4444',
};

const PostDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [upvoteCount, setUpvoteCount] = useState(0);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [isUpvoting, setIsUpvoting] = useState(false);

  // ── Fetch Post ─────────────────────────────────────────────
  useEffect(() => {
    const fetchPost = async () => {
      setIsLoading(true);
      try {
        const res = await postsAPI.getById(id);
        const fetchedPost = res.data.post;
        setPost(fetchedPost);
        setUpvoteCount(fetchedPost.upvotes?.length || 0);
        setHasUpvoted(user ? fetchedPost.upvotes?.includes(user._id) : false);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Post not found.');
        } else {
          setError('Failed to load post. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [id, user]);

  // ── Upvote ─────────────────────────────────────────────────
  const handleUpvote = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to upvote!');
      navigate('/login');
      return;
    }

    setIsUpvoting(true);
    const newHasUpvoted = !hasUpvoted;
    setHasUpvoted(newHasUpvoted);
    setUpvoteCount((c) => (newHasUpvoted ? c + 1 : c - 1));

    try {
      const res = await postsAPI.upvote(id);
      setUpvoteCount(res.data.upvotes);
      setHasUpvoted(res.data.hasUpvoted);
    } catch {
      setHasUpvoted(!newHasUpvoted);
      setUpvoteCount((c) => (newHasUpvoted ? c - 1 : c + 1));
      toast.error('Failed to upvote.');
    } finally {
      setIsUpvoting(false);
    }
  };

  // ── Share ──────────────────────────────────────────────────
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  // ── Delete ─────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await postsAPI.delete(id);
      toast.success('Post deleted.');
      navigate('/');
    } catch {
      toast.error('Failed to delete post.');
    }
  };

  const isAuthor = user && post && user._id === post.author?._id;
  const categoryColor = CATEGORIES[post?.category] || '#6366f1';

  if (isLoading) return <div className="page-wrapper"><LoadingSpinner text="Loading post..." /></div>;

  if (error) return (
    <div className="page-wrapper">
      <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😕</div>
        <h2>{error}</h2>
        <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
          <FiArrowLeft /> Back to Home
        </button>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '780px' }}>

        {/* ── Back Button ────────────────────────── */}
        <button
          onClick={() => navigate(-1)}
          className="btn btn-ghost"
          style={{ marginBottom: '1.5rem', paddingLeft: '0.25rem' }}
        >
          <FiArrowLeft size={18} /> Back
        </button>

        {/* ── Post Content Card ───────────────────── */}
        <article style={articleStyle} className="animate-fade-up">
          {/* Category Badge */}
          <div style={{ marginBottom: '1rem' }}>
            <span style={{ padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700, background: `${categoryColor}18`, color: categoryColor, border: `1px solid ${categoryColor}40`, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <FiTag size={10} style={{ display: 'inline', marginRight: 4 }} />
              {post.category}
            </span>
          </div>

          {/* Title */}
          <h1 style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', fontWeight: 900, lineHeight: 1.3, marginBottom: '1.25rem' }}>
            {post.title}
          </h1>

          {/* Author & Meta */}
          <div style={metaStyle}>
            <Link to={`/profile/${post.author?._id}`} style={authorLinkStyle}>
              <div className="avatar" style={{ width: 42, height: 42, fontSize: '0.9rem' }}>
                {post.author?.username?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {post.author?.username}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <FiClock size={11} style={{ display: 'inline', marginRight: 3 }} />
                  {formatFullDate(post.createdAt)} · {formatDistanceToNow(post.createdAt)}
                </p>
              </div>
            </Link>

            {isAuthor && (
              <button
                onClick={handleDelete}
                className="btn btn-ghost"
                style={{ color: '#f87171', marginLeft: 'auto' }}
                title="Delete post"
              >
                <FiTrash2 size={16} /> Delete
              </button>
            )}
          </div>

          <hr className="divider" />

          {/* Post Image */}
          {post.image && (
            <div style={{ marginBottom: '1.5rem', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <img
                src={post.image}
                alt={post.title}
                style={{ width: '100%', maxHeight: '480px', objectFit: 'cover' }}
                onError={(e) => { e.target.parentElement.style.display = 'none'; }}
              />
            </div>
          )}

          {/* Content */}
          <div style={contentStyle}>
            {post.content.split('\n').map((paragraph, i) => (
              paragraph.trim() ? (
                <p key={i} style={{ marginBottom: '1rem' }}>{paragraph}</p>
              ) : (
                <br key={i} />
              )
            ))}
          </div>

          <hr className="divider" />

          {/* Action Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              className={`upvote-btn ${hasUpvoted ? 'upvoted' : ''}`}
              onClick={handleUpvote}
              disabled={isUpvoting}
            >
              <FiArrowUp size={16} />
              <span>{upvoteCount} upvote{upvoteCount !== 1 ? 's' : ''}</span>
            </button>

            <div className="upvote-btn" style={{ cursor: 'default' }}>
              <FiMessageCircle size={16} />
              <span>{post.comments?.length || 0} comment{(post.comments?.length || 0) !== 1 ? 's' : ''}</span>
            </div>

            <button className="btn btn-ghost" onClick={handleShare} style={{ marginLeft: 'auto' }}>
              <FiShare2 size={16} /> Share
            </button>
          </div>
        </article>

        {/* ── Comment Section ─────────────────────── */}
        <CommentSection postId={id} />
      </div>
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────
const articleStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xl)',
  padding: 'clamp(1.25rem, 4vw, 2rem)',
  boxShadow: 'var(--shadow-md)',
};

const metaStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
  flexWrap: 'wrap',
};

const authorLinkStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  textDecoration: 'none',
};

const contentStyle = {
  fontSize: '1rem',
  lineHeight: 1.8,
  color: 'var(--text-secondary)',
  marginBottom: '1rem',
  whiteSpace: 'pre-wrap',
};

export default PostDetailPage;
