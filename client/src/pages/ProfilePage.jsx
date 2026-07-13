// ============================================================
// client/src/pages/ProfilePage.jsx - User Profile
// ============================================================

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatFullDate } from '../utils/dateUtils';
import {
  FiCalendar, FiFileText, FiArrowUpCircle, FiMessageCircle,
} from 'react-icons/fi';

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();

  const [profileData, setProfileData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const isOwnProfile = currentUser?._id === id;

  // ── Fetch Profile ──────────────────────────────────────────
  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const res = await usersAPI.getProfile(id);
        setProfileData(res.data.user);
        setPosts(res.data.posts);
      } catch (err) {
        setError(err.response?.status === 404 ? 'User not found.' : 'Failed to load profile.');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchProfile();
  }, [id]);

  // ── Handle Post Deletion From Profile ─────────────────────
  const handleDelete = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
  };

  if (isLoading) return <div className="page-wrapper"><LoadingSpinner text="Loading profile..." /></div>;

  if (error) return (
    <div className="page-wrapper">
      <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😕</div>
        <h2>{error}</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Home</Link>
      </div>
    </div>
  );

  // Calculate total upvotes across all posts
  const totalUpvotes = posts.reduce((sum, post) => sum + (post.upvotes?.length || 0), 0);
  const totalComments = posts.reduce((sum, post) => sum + (post.comments?.length || 0), 0);

  return (
    <div className="page-wrapper gradient-hero">
      <div className="container">

        {/* ── Profile Header Card ─────────────────── */}
        <div style={profileCardStyle} className="animate-fade-up">
          {/* Avatar */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div
              className="avatar avatar-xl"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                fontSize: '2.5rem',
                flexShrink: 0,
                boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
              }}
            >
              {profileData?.username?.charAt(0).toUpperCase()}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 900 }}>
                  {profileData?.username}
                </h1>
                {isOwnProfile && (
                  <span style={{ padding: '0.2rem 0.65rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(99,102,241,0.15)', color: 'var(--primary-light)', border: '1px solid rgba(99,102,241,0.3)' }}>
                    You
                  </span>
                )}
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                {profileData?.email}
              </p>

              {profileData?.bio && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', maxWidth: 500 }}>
                  {profileData.bio}
                </p>
              )}

              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FiCalendar size={13} />
                Joined {formatFullDate(profileData?.createdAt)}
              </p>
            </div>
          </div>

          {/* ── Stats Row ──────────────────────────── */}
          <hr className="divider" />
          <div style={statsRowStyle}>
            <StatBadge icon={<FiFileText size={18} />} value={posts.length} label="Posts" />
            <StatBadge icon={<FiArrowUpCircle size={18} />} value={totalUpvotes} label="Upvotes Received" />
            <StatBadge icon={<FiMessageCircle size={18} />} value={totalComments} label="Comments Received" />
          </div>
        </div>

        {/* ── Posts Section ────────────────────────── */}
        <div style={{ marginTop: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiFileText />
            {isOwnProfile ? 'Your Posts' : `${profileData?.username}'s Posts`}
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginLeft: '0.25rem' }}>
              ({posts.length})
            </span>
          </h2>

          {posts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📝</div>
              <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>No posts yet</h3>
              {isOwnProfile && (
                <>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    Share something with the community!
                  </p>
                  <Link to="/create" className="btn btn-primary">Create Your First Post</Link>
                </>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
              {posts.map((post) => (
                <PostCard key={post._id} post={post} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Stat Badge Component ────────────────────────────────────
const StatBadge = ({ icon, value, label }) => (
  <div style={statBadgeStyle}>
    <div style={{ color: 'var(--primary-light)', display: 'flex' }}>{icon}</div>
    <div>
      <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
        {label}
      </div>
    </div>
  </div>
);

// ── Styles ──────────────────────────────────────────────────
const profileCardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xl)',
  padding: '2rem',
  boxShadow: 'var(--shadow-md)',
};

const statsRowStyle = {
  display: 'flex',
  gap: '1.5rem',
  flexWrap: 'wrap',
};

const statBadgeStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  padding: '0.75rem 1.25rem',
  background: 'var(--bg-glass)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  flex: '1',
  minWidth: '130px',
};

export default ProfilePage;
