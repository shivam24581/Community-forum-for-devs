// ============================================================
// server/routes/commentRoutes.js - Comment Routes (nested under posts)
// ============================================================

const express = require('express');
const router = express.Router();
const { addComment, getComments } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// GET  /api/posts/:id/comments - Get all comments for a post (public)
// POST /api/posts/:id/comments - Add a comment to a post (protected)
router
  .route('/:id/comments')
  .get(getComments)
  .post(protect, addComment);

module.exports = router;
