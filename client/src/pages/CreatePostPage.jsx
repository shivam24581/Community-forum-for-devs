// ============================================================
// client/src/pages/CreatePostPage.jsx - New Post Form
// ============================================================

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  FiUploadCloud, FiX, FiSend, FiFileText, FiImage, FiTag,
} from 'react-icons/fi';

const CATEGORIES = ['General', 'Technology', 'Science', 'Arts', 'Sports', 'Events', 'Questions', 'Announcements'];

const CreatePostPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'General',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // ── Image Handling ─────────────────────────────────────────
  const handleImageSelect = (file) => {
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPEG, PNG, GIF, and WebP images are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB.');
      return;
    }

    setImageFile(file);
    // Generate a local preview URL
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e) => {
    handleImageSelect(e.target.files[0]);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Drag & Drop ────────────────────────────────────────────
  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleImageSelect(e.dataTransfer.files[0]);
  };

  // ── Validation ─────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    else if (formData.title.length < 5) newErrors.title = 'Title must be at least 5 characters';
    if (!formData.content.trim()) newErrors.content = 'Content is required';
    else if (formData.content.length < 10) newErrors.content = 'Content must be at least 10 characters';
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
      // Use FormData for multipart upload (handles text + file)
      const postFormData = new FormData();
      postFormData.append('title', formData.title.trim());
      postFormData.append('content', formData.content.trim());
      postFormData.append('category', formData.category);
      if (imageFile) postFormData.append('image', imageFile);

      const res = await postsAPI.create(postFormData);
      toast.success('Post published! 🎉');
      navigate(`/post/${res.data.post._id}`);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create post.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const charCount = formData.content.length;

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '780px' }}>
        <div className="animate-fade-up">

          {/* ── Page Title ─────────────────────────── */}
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.4rem' }}>
              ✏️ Create a Post
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Share something with the Devs Forum community</p>
          </div>

          {/* ── Form Card ──────────────────────────── */}
          <div style={formCardStyle}>
            <form onSubmit={handleSubmit} noValidate>

              {/* Title */}
              <div className="form-group">
                <label className="form-label" htmlFor="post-title">
                  <FiFileText size={13} style={{ display: 'inline', marginRight: 4 }} />
                  Post Title *
                </label>
                <input
                  id="post-title"
                  className="form-input"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Give your post a compelling title..."
                  maxLength={200}
                  style={errors.title ? { borderColor: '#ef4444' } : {}}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  {errors.title && <span style={errorStyle}>{errors.title}</span>}
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                    {formData.title.length}/200
                  </span>
                </div>
              </div>

              {/* Category */}
              <div className="form-group">
                <label className="form-label" htmlFor="post-category">
                  <FiTag size={13} style={{ display: 'inline', marginRight: 4 }} />
                  Category
                </label>
                <select
                  id="post-category"
                  className="form-input"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Content */}
              <div className="form-group">
                <label className="form-label" htmlFor="post-content">
                  Content *
                </label>
                <textarea
                  id="post-content"
                  className="form-input"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write your post content here. Share your thoughts, questions, or ideas..."
                  rows={8}
                  maxLength={5000}
                  style={{ resize: 'vertical', minHeight: '160px', ...(errors.content ? { borderColor: '#ef4444' } : {}) }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {errors.content && <span style={errorStyle}>{errors.content}</span>}
                  <span style={{ fontSize: '0.75rem', color: charCount > 4500 ? '#f59e0b' : 'var(--text-muted)', marginLeft: 'auto' }}>
                    {charCount}/5000
                  </span>
                </div>
              </div>

              {/* Image Upload */}
              <div className="form-group">
                <label className="form-label">
                  <FiImage size={13} style={{ display: 'inline', marginRight: 4 }} />
                  Post Image (Optional)
                </label>

                {imagePreview ? (
                  /* Image Preview */
                  <div style={imagePreviewContainerStyle}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      style={removeImageButtonStyle}
                      title="Remove image"
                    >
                      <FiX size={16} />
                    </button>
                    <div style={{ padding: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {imageFile?.name} ({(imageFile?.size / 1024 / 1024).toFixed(2)} MB)
                    </div>
                  </div>
                ) : (
                  /* Drop Zone */
                  <div
                    style={dropZoneStyle(isDragging)}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <FiUploadCloud size={36} style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }} />
                    <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      Drop an image here, or <span style={{ color: 'var(--primary-light)' }}>click to browse</span>
                    </p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      JPEG, PNG, GIF, WebP • Max 5MB
                    </p>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleFileInputChange}
                  style={{ display: 'none' }}
                  id="post-image-input"
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate(-1)}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                  style={{ minWidth: '140px', justifyContent: 'center' }}
                >
                  {isLoading ? (
                    <><div className="spinner spinner-sm" /> Publishing...</>
                  ) : (
                    <><FiSend size={16} /> Publish Post</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────
const formCardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-xl)',
  padding: '2rem',
  boxShadow: 'var(--shadow-md)',
};

const errorStyle = {
  color: '#f87171',
  fontSize: '0.8rem',
};

const dropZoneStyle = (isDragging) => ({
  border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--border-color)'}`,
  borderRadius: 'var(--radius-md)',
  padding: '2.5rem 1.5rem',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  background: isDragging ? 'rgba(99, 102, 241, 0.05)' : 'var(--bg-input)',
});

const imagePreviewContainerStyle = {
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-md)',
  overflow: 'hidden',
  position: 'relative',
};

const removeImageButtonStyle = {
  position: 'absolute',
  top: '0.5rem',
  right: '0.5rem',
  background: 'rgba(0,0,0,0.7)',
  border: 'none',
  borderRadius: '50%',
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  color: 'white',
};

export default CreatePostPage;
