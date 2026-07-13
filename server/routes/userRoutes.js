// ============================================================
// server/routes/userRoutes.js - User Profile Routes
// ============================================================

const express = require('express');
const router = express.Router();
const { getUserProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// GET /api/users/:id - Get user profile + their posts (public)
router.get('/:id', getUserProfile);

// PUT /api/users/profile - Update logged-in user's profile (protected)
router.put('/profile', protect, updateProfile);

module.exports = router;
