// ============================================================
// server/routes/authRoutes.js - Authentication Routes
// ============================================================

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// POST /api/auth/register - Register a new user
router.post('/register', register);

// POST /api/auth/login - Login with email and password
router.post('/login', login);

// GET /api/auth/me - Get current logged-in user (protected)
router.get('/me', protect, getMe);

module.exports = router;
