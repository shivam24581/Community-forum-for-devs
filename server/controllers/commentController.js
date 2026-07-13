// ============================================================
// server/controllers/commentController.js - Comment Logic
// ============================================================

const Comment = require('../models/Comment');
const Post = require('../models/Post');

// ── Add a Comment to a Post ──────────────────────────────────
/**
 * POST /api/posts/:id/comments
 * Protected: requires JWT
 * Body: { text }
 */
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const postId = req.params.id;

    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    // Check if the post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Create the comment
    const comment = await Comment.create({
      text: text.trim(),
      user: req.user._id,
      post: postId,
    });

    // Add comment reference to the post
    post.comments.push(comment._id);
    await post.save();

    // Populate user details and return
    const populatedComment = await Comment.findById(comment._id).populate(
      'user',
      'username profileImage'
    );

    res.status(201).json({
      success: true,
      message: 'Comment added!',
      comment: populatedComment,
    });
  } catch (error) {
    console.error('Add comment error:', error.message);
    res.status(500).json({ success: false, message: 'Server error adding comment' });
  }
};

// ── Get All Comments for a Post ──────────────────────────────
/**
 * GET /api/posts/:id/comments
 * Public route
 */
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .populate('user', 'username profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      comments,
      count: comments.length,
    });
  } catch (error) {
    console.error('Get comments error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching comments' });
  }
};

module.exports = { addComment, getComments };
