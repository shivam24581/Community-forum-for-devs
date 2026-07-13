// ============================================================
// server/models/Post.js - Post Mongoose Schema
// ============================================================

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    // Title of the forum post
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },

    // Main content/article text
    content: {
      type: String,
      required: [true, 'Post content is required'],
      minlength: [10, 'Content must be at least 10 characters'],
    },

    // Optional image attached to the post (file path from multer)
    image: {
      type: String,
      default: '',
    },

    // Reference to the user who created this post
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Array of user IDs who upvoted (prevents duplicate upvotes)
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    // Embedded comment references (comments stored in Comment model)
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
      },
    ],

    // Category/tag for the post
    category: {
      type: String,
      default: 'General',
      enum: ['General', 'Technology', 'Science', 'Arts', 'Sports', 'Events', 'Questions', 'Announcements'],
    },
  },
  {
    timestamps: true,
  }
);

// Virtual field: upvote count (for convenience)
postSchema.virtual('upvoteCount').get(function () {
  return this.upvotes.length;
});

// Virtual field: comment count
postSchema.virtual('commentCount').get(function () {
  return this.comments.length;
});

// Ensure virtuals are included when converting to JSON
postSchema.set('toJSON', { virtuals: true });
postSchema.set('toObject', { virtuals: true });

const Post = mongoose.model('Post', postSchema);
module.exports = Post;
