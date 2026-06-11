const express = require('express');
const router = express.Router();
const axios = require('axios');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');

// POST /api/sentiment/analyze - analyze any text
router.post('/analyze', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Text required' });
    const response = await axios.post(
      `${process.env.AI_SERVICE_URL || 'http://localhost:8000'}/analyze`,
      { text }, { timeout: 8000 }
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ message: 'AI service unavailable', error: err.message });
  }
});

// GET /api/sentiment/dashboard - analytics for logged-in user
router.get('/dashboard', protect, async (req, res) => {
  try {
    const blogs = await Blog.find({ createdBy: req.user._id });
    const blogIds = blogs.map(b => b._id);
    const comments = await Comment.find({ blogId: { $in: blogIds } });

    const blogSentiment = { positive: 0, negative: 0, neutral: 0, pending: 0 };
    blogs.forEach(b => blogSentiment[b.sentimentScore]++);

    const commentSentiment = { positive: 0, negative: 0, neutral: 0, pending: 0 };
    comments.forEach(c => commentSentiment[c.sentimentLabel]++);

    const recentBlogs = blogs.slice(-7).map(b => ({
      title: b.title.substring(0, 30),
      sentiment: b.sentimentScore,
      polarity: b.sentimentPolarity,
      views: b.views,
      likes: b.likes.length,
      date: b.createdAt
    }));

    res.json({
      totalBlogs: blogs.length,
      totalComments: comments.length,
      totalViews: blogs.reduce((sum, b) => sum + b.views, 0),
      totalLikes: blogs.reduce((sum, b) => sum + b.likes.length, 0),
      blogSentiment,
      commentSentiment,
      recentBlogs
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
