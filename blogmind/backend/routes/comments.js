const express = require('express');
const router = express.Router();
const axios = require('axios');
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');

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

// GET /api/comments/:blogId
router.get('/:blogId', async (req, res) => {
  try {
    const comments = await Comment.find({ blogId: req.params.blogId })
      .populate('createdBy', 'fullName profileImageURL')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/comments/:blogId
router.post('/:blogId', protect, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Comment content required' });

    const sentiment = await getSentiment(content);

    const comment = await Comment.create({
      content,
      blogId: req.params.blogId,
      createdBy: req.user._id,
      sentimentLabel: sentiment.label,
      sentimentPolarity: sentiment.polarity
    });

    const populated = await comment.populate('createdBy', 'fullName profileImageURL');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/comments/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN')
      return res.status(403).json({ message: 'Not authorized' });
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
