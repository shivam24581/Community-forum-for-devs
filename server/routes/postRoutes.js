// ============================================================
// server/routes/postRoutes.js - Post Routes
// ============================================================

const express = require('express');
const router = express.Router();
const {
  createPost,
  getAllPosts,
  getPostById,
  upvotePost,
  deletePost,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET  /api/posts        - Get all posts (public, with pagination + search)
// POST /api/posts        - Create a new post (protected, with image upload)
router
  .route('/')
  .get(getAllPosts)
  .post(protect, upload.single('image'), createPost);

// GET    /api/posts/:id  - Get single post by ID (public)
// DELETE /api/posts/:id  - Delete a post (protected, author only)
router
  .route('/:id')
  .get(getPostById)
  .delete(protect, deletePost);

// PUT /api/posts/:id/upvote - Toggle upvote on a post (protected)
router.put('/:id/upvote', protect, upvotePost);

module.exports = router;
