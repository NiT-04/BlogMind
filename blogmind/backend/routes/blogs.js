const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const axios = require('axios');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');

// Multer config for cover images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Helper: get sentiment from AI service
const getSentiment = async (text) => {
  try {
    const res = await axios.post(
      `${process.env.AI_SERVICE_URL || 'http://localhost:8000'}/analyze`,
      { text }, { timeout: 5000 }
    );
    return res.data;
  } catch {
    return { label: 'neutral', polarity: 0 };
  }
};

// GET /api/blogs - all published blogs
router.get('/', async (req, res) => {
  try {
    const { search, tag, category, page = 1, limit = 10 } = req.query;
    const query = { status: 'published' };
    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { body: { $regex: search, $options: 'i' } }
    ];
    if (tag) query.tags = tag;
    if (category) query.category = category;

    const blogs = await Blog.find(query)
      .populate('createdBy', 'fullName profileImageURL')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Blog.countDocuments(query);
    res.json({ blogs, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/blogs/:id
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('createdBy', 'fullName profileImageURL email');
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    blog.views += 1;
    await blog.save();
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/blogs - create blog
router.post('/', protect, upload.single('coverImage'), async (req, res) => {
  try {
    const { title, body, tags, category, status } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'Title and body required' });

    const coverImageURL = req.file ? `/uploads/${req.file.filename}` : '';
    const sentiment = await getSentiment(body);

    const blog = await Blog.create({
      title, body, coverImageURL,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      category: category || 'General',
      status: status || 'published',
      createdBy: req.user._id,
      sentimentScore: sentiment.label,
      sentimentPolarity: sentiment.polarity
    });

    const populated = await blog.populate('createdBy', 'fullName profileImageURL');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/blogs/:id
router.put('/:id', protect, upload.single('coverImage'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (blog.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN')
      return res.status(403).json({ message: 'Not authorized' });

    const { title, body, tags, category, status } = req.body;
    if (title) blog.title = title;
    if (body) {
      blog.body = body;
      const sentiment = await getSentiment(body);
      blog.sentimentScore = sentiment.label;
      blog.sentimentPolarity = sentiment.polarity;
    }
    if (tags) blog.tags = tags.split(',').map(t => t.trim());
    if (category) blog.category = category;
    if (status) blog.status = status;
    if (req.file) blog.coverImageURL = `/uploads/${req.file.filename}`;

    await blog.save();
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/blogs/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (blog.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN')
      return res.status(403).json({ message: 'Not authorized' });

    await blog.deleteOne();
    await Comment.deleteMany({ blogId: req.params.id });
    res.json({ message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/blogs/:id/like
router.post('/:id/like', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    const liked = blog.likes.includes(req.user._id);
    if (liked) blog.likes.pull(req.user._id);
    else blog.likes.push(req.user._id);
    await blog.save();
    res.json({ likes: blog.likes.length, liked: !liked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/blogs/user/my
router.get('/user/my', protect, async (req, res) => {
  try {
    const blogs = await Blog.find({ createdBy: req.user._id })
      .sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
