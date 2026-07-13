// ============================================================
// server/controllers/userController.js - User Profile Logic
// ============================================================

const User = require('../models/User');
const Post = require('../models/Post');

// ── Get User Profile ─────────────────────────────────────────
/**
 * GET /api/users/:id
 * Public route - returns user profile + their posts
 */
const getUserProfile = async (req, res) => {
  try {
    // Find user by ID, exclude password
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get all posts by this user, sorted by newest
    const posts = await Post.find({ author: req.params.id })
      .populate('author', 'username profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      user,
      posts,
      postCount: posts.length,
    });
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching profile' });
  }
};

// ── Update User Profile ──────────────────────────────────────
/**
 * PUT /api/users/profile
 * Protected route - updates bio for logged-in user
 */
const updateProfile = async (req, res) => {
  try {
    const { bio, username } = req.body;
    const updates = {};

    if (bio !== undefined) updates.bio = bio;
    if (username) {
      // Check if username is taken by another user
      const existing = await User.findOne({ username, _id: { $ne: req.user._id } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Username already taken' });
      }
      updates.username = username;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Update profile error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

module.exports = { getUserProfile, updateProfile };
