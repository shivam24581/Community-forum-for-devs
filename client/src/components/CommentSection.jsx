// ============================================================
// client/src/components/CommentSection.jsx
// ============================================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { commentsAPI } from '../services/api';
import { formatDistanceToNow } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import { FiSend, FiMessageCircle } from 'react-icons/fi';

const CommentSection = ({ postId }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Fetch Comments ─────────────────────────────────────────
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await commentsAPI.getAll(postId);
        setComments(res.data.comments || []);
      } catch (error) {
        console.error('Failed to load comments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (postId) fetchComments();
  }, [postId]);

  // ── Submit New Comment ─────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to comment!');
      navigate('/login');
      return;
    }

    const trimmed = newComment.trim();
    if (!trimmed) return;

    setIsSubmitting(true);
    try {
      const res = await commentsAPI.add(postId, { text: trimmed });
      // Prepend new comment to top
      setComments((prev) => [res.data.comment, ...prev]);
      setNewComment('');
      toast.success('Comment posted!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitials = (name) => name?.charAt(0).toUpperCase() || '?';

  return (
    <section style={sectionStyle}>
      {/* ── Section Header ─────────────────────── */}
      <h3 style={sectionTitleStyle}>
        <FiMessageCircle />
        Comments ({comments.length})
      </h3>

      {/* ── Comment Input Form ──────────────────── */}
      <form onSubmit={handleSubmit} style={formStyle}>
        {isAuthenticated ? (
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div className="avatar" style={{ width: 36, height: 36, fontSize: '0.8rem', flexShrink: 0 }}>
              {getInitials(user?.username)}
            </div>
            <div style={{ flex: 1 }}>
              <textarea
                className="form-input"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                style={{ resize: 'none', marginBottom: '0.5rem' }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit(e);
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Ctrl+Enter to submit
                </span>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting || !newComment.trim()}
                  style={{ fontSize: '0.85rem' }}
                >
                  {isSubmitting ? (
                    <div className="spinner spinner-sm" />
                  ) : (
                    <>
                      <FiSend size={14} /> Post
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div style={loginPromptStyle}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              💬 <button
                type="button"
                onClick={() => navigate('/login')}
                style={{ color: 'var(--primary-light)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', fontFamily: 'inherit' }}
              >
                Log in
              </button> to join the discussion.
            </p>
          </div>
        )}
      </form>

      <hr className="divider" />

      {/* ── Comments List ────────────────────────── */}
      {isLoading ? (
        <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💭</div>
          <p style={{ color: 'var(--text-muted)' }}>No comments yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {comments.map((comment) => (
            <CommentItem key={comment._id} comment={comment} />
          ))}
        </div>
      )}
    </section>
  );
};

// ── Individual Comment ──────────────────────────────────────
const CommentItem = ({ comment }) => {
  const getInitials = (name) => name?.charAt(0).toUpperCase() || '?';

  return (
    <div style={commentItemStyle} className="animate-fade-up">
      <div className="avatar" style={{ width: 36, height: 36, fontSize: '0.8rem', flexShrink: 0 }}>
        {getInitials(comment.user?.username)}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
            {comment.user?.username}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {formatDistanceToNow(comment.createdAt)}
          </span>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {comment.text}
        </p>
      </div>
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────
const sectionStyle = {
  marginTop: '2rem',
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-lg)',
  padding: '1.5rem',
};

const sectionTitleStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontSize: '1.1rem',
  fontWeight: 700,
  marginBottom: '1.25rem',
  color: 'var(--text-primary)',
};

const formStyle = {
  marginBottom: '1.25rem',
};

const loginPromptStyle = {
  background: 'var(--bg-glass)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  padding: '1rem 1.25rem',
  textAlign: 'center',
};

const commentItemStyle = {
  display: 'flex',
  gap: '0.75rem',
  padding: '0.75rem',
  borderRadius: 'var(--radius-md)',
  background: 'var(--bg-glass)',
  border: '1px solid var(--border-color)',
};

export default CommentSection;
