// ============================================================
// server/controllers/postController.js - Post CRUD Logic
// ============================================================

const Post = require('../models/Post');
const Comment = require('../models/Comment');

// ── Create a New Post ────────────────────────────────────────
/**
 * POST /api/posts
 * Protected: requires JWT
 * Body: { title, content, category } + optional image file
 */
const createPost = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    // Build image URL if a file was uploaded via multer
    const imageUrl = req.file
      ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
      : '';

    const post = await Post.create({
      title,
      content,
      image: imageUrl,
      category: category || 'General',
      author: req.user._id, // Set from JWT middleware
    });

    // Populate author details before returning
    const populatedPost = await Post.findById(post._id).populate(
      'author',
      'username profileImage'
    );

    res.status(201).json({
      success: true,
      message: 'Post created successfully!',
      post: populatedPost,
    });
  } catch (error) {
    console.error('Create post error:', error.message);
    res.status(500).json({ success: false, message: 'Server error creating post' });
  }
};

// ── Get All Posts (Feed) ─────────────────────────────────────
/**
 * GET /api/posts?page=1&limit=10&search=&category=
 * Public route - no auth required
 */
const getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const category = req.query.category || '';

    // Build search query
    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }
    if (category && category !== 'All') {
      query.category = category;
    }

    // Fetch posts, sorted by newest first, with author details
    const posts = await Post.find(query)
      .populate('author', 'username profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPosts = await Post.countDocuments(query);

    res.status(200).json({
      success: true,
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
    });
  } catch (error) {
    console.error('Get posts error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching posts' });
  }
};

// ── Get Single Post by ID ────────────────────────────────────
/**
 * GET /api/posts/:id
 * Public route
 */
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username profileImage bio')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'username profileImage' },
        options: { sort: { createdAt: -1 } },
      });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.status(200).json({ success: true, post });
  } catch (error) {
    console.error('Get post error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching post' });
  }
};

// ── Upvote / Un-upvote a Post ────────────────────────────────
/**
 * PUT /api/posts/:id/upvote
 * Protected: requires JWT
 * Toggles upvote (adds if not present, removes if already upvoted)
 */
const upvotePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const userId = req.user._id;
    const hasUpvoted = post.upvotes.includes(userId);

    if (hasUpvoted) {
      // Remove upvote (toggle off)
      post.upvotes = post.upvotes.filter((id) => id.toString() !== userId.toString());
    } else {
      // Add upvote
      post.upvotes.push(userId);
    }

    await post.save();

    res.status(200).json({
      success: true,
      message: hasUpvoted ? 'Upvote removed' : 'Post upvoted!',
      upvotes: post.upvotes.length,
      hasUpvoted: !hasUpvoted,
    });
  } catch (error) {
    console.error('Upvote error:', error.message);
    res.status(500).json({ success: false, message: 'Server error upvoting post' });
  }
};

// ── Delete a Post ────────────────────────────────────────────
/**
 * DELETE /api/posts/:id
 * Protected: only the post author can delete
 */
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Check ownership
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }

    // Delete all comments related to this post
    await Comment.deleteMany({ post: post._id });

    await post.deleteOne();

    res.status(200).json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting post' });
  }
};

module.exports = { createPost, getAllPosts, getPostById, upvotePost, deletePost };
