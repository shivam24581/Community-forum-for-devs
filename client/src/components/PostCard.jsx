// ============================================================
// client/src/components/PostCard.jsx - Forum Post Card
// ============================================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from '../utils/dateUtils';
import { useAuth } from '../context/AuthContext';
import { postsAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  FiArrowUp, FiMessageCircle, FiShare2, FiTrash2, FiExternalLink,
} from 'react-icons/fi';

const CATEGORIES = {
  General: '#6366f1',
  Technology: '#06b6d4',
  Science: '#10b981',
  Arts: '#ec4899',
  Sports: '#f59e0b',
  Events: '#8b5cf6',
  Questions: '#f97316',
  Announcements: '#ef4444',
};

const PostCard = ({ post, onDelete, onUpvote }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Local upvote state for instant UI feedback
  const [upvoteCount, setUpvoteCount] = useState(post.upvotes?.length || 0);
  const [hasUpvoted, setHasUpvoted] = useState(
    user ? post.upvotes?.includes(user._id) : false
  );
  const [isUpvoting, setIsUpvoting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAuthor = user?._id === post.author?._id;

  // ── Upvote Handler ─────────────────────────────────────────
  const handleUpvote = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to upvote!');
      navigate('/login');
      return;
    }

    setIsUpvoting(true);
    // Optimistic UI update
    const newHasUpvoted = !hasUpvoted;
    setHasUpvoted(newHasUpvoted);
    setUpvoteCount((c) => (newHasUpvoted ? c + 1 : c - 1));

    try {
      const res = await postsAPI.upvote(post._id);
      // Sync with actual server response
      setUpvoteCount(res.data.upvotes);
      setHasUpvoted(res.data.hasUpvoted);
      if (onUpvote) onUpvote(post._id, res.data.upvotes);
    } catch (error) {
      // Revert on error
      setHasUpvoted(!newHasUpvoted);
      setUpvoteCount((c) => (newHasUpvoted ? c - 1 : c + 1));
      toast.error('Failed to upvote. Please try again.');
    } finally {
      setIsUpvoting(false);
    }
  };

  // ── Share Handler ──────────────────────────────────────────
  const handleShare = (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/post/${post._id}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Post URL copied to clipboard!');
    });
  };

  // ── Delete Handler ─────────────────────────────────────────
  const handleDelete = async (e) => {
    e.preventDefault();
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    setIsDeleting(true);
    try {
      await postsAPI.delete(post._id);
      toast.success('Post deleted!');
      if (onDelete) onDelete(post._id);
    } catch (error) {
      toast.error('Failed to delete post.');
    } finally {
      setIsDeleting(false);
    }
  };

  const getInitials = (name) => name?.charAt(0).toUpperCase() || '?';
  const categoryColor = CATEGORIES[post.category] || '#6366f1';

  return (
    <article style={cardStyle} className="animate-fade-up">
      {/* ── Post Image ───────────────────────────── */}
      {post.image && (
        <Link to={`/post/${post._id}`} style={{ display: 'block', borderRadius: '12px 12px 0 0', overflow: 'hidden' }}>
          <img
            src={post.image}
            alt={post.title}
            style={postImageStyle}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </Link>
      )}

      <div style={{ padding: '1.25rem' }}>
        {/* ── Header: Author + Category ──────────── */}
        <div style={headerStyle}>
          <Link
            to={`/profile/${post.author?._id}`}
            style={authorStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="avatar" style={{ width: 36, height: 36, fontSize: '0.8rem' }}>
              {getInitials(post.author?.username)}
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                {post.author?.username}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {formatDistanceToNow(post.createdAt)}
              </p>
            </div>
          </Link>

          <span style={{ ...categoryBadgeStyle, background: `${categoryColor}18`, color: categoryColor, borderColor: `${categoryColor}40` }}>
            {post.category}
          </span>
        </div>

        {/* ── Title ────────────────────────────── */}
        <Link to={`/post/${post._id}`} style={{ textDecoration: 'none' }}>
          <h2 style={titleStyle}>{post.title}</h2>
        </Link>

        {/* ── Content Preview ───────────────────── */}
        <p style={contentPreviewStyle}>
          {post.content?.length > 200
            ? `${post.content.substring(0, 200)}...`
            : post.content}
        </p>

        <hr className="divider" style={{ marginTop: '1rem', marginBottom: '0.75rem' }} />

        {/* ── Actions Bar ────────────────────────── */}
        <div style={actionsStyle}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {/* Upvote Button */}
            <button
              className={`upvote-btn ${hasUpvoted ? 'upvoted' : ''}`}
              onClick={handleUpvote}
              disabled={isUpvoting}
              title={hasUpvoted ? 'Remove upvote' : 'Upvote'}
            >
              <FiArrowUp size={15} />
              <span>{upvoteCount}</span>
            </button>

            {/* Comment Count */}
            <Link
              to={`/post/${post._id}`}
              className="upvote-btn"
              style={{ textDecoration: 'none' }}
              title="View comments"
            >
              <FiMessageCircle size={15} />
              <span>{post.comments?.length || 0}</span>
            </Link>

            {/* Share Button */}
            <button className="btn btn-ghost" onClick={handleShare} title="Copy link" style={{ padding: '0.35rem 0.65rem' }}>
              <FiShare2 size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {/* View Post */}
            <Link
              to={`/post/${post._id}`}
              className="btn btn-ghost"
              style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
              title="Read full post"
            >
              <FiExternalLink size={14} />
            </Link>

            {/* Delete (author only) */}
            {isAuthor && (
              <button
                className="btn btn-ghost"
                onClick={handleDelete}
                disabled={isDeleting}
                title="Delete post"
                style={{ color: '#f87171', padding: '0.35rem 0.65rem' }}
              >
                <FiTrash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

// ── Styles ─────────────────────────────────────────────────
const cardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-lg)',
  overflow: 'hidden',
  transition: 'all 0.2s ease',
  boxShadow: 'var(--shadow-sm)',
};

const postImageStyle = {
  width: '100%',
  height: '220px',
  objectFit: 'cover',
  transition: 'transform 0.3s ease',
};

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '0.75rem',
  gap: '0.5rem',
};

const authorStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.6rem',
  textDecoration: 'none',
};

const titleStyle = {
  fontSize: '1.05rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  lineHeight: 1.4,
  marginBottom: '0.5rem',
  transition: 'color 0.2s ease',
};

const contentPreviewStyle = {
  fontSize: '0.875rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.6,
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

const actionsStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const categoryBadgeStyle = {
  padding: '0.2rem 0.65rem',
  borderRadius: 'var(--radius-full)',
  fontSize: '0.7rem',
  fontWeight: 700,
  border: '1px solid',
  flexShrink: 0,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

export default PostCard;
