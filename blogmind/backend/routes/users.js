const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Blog = require('../models/Blog');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/users/profile/:id
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -salt');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const blogs = await Blog.find({ createdBy: req.params.id, status: 'published' })
      .sort({ createdAt: -1 }).limit(10);
    res.json({ user, blogs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/profile - update own profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { fullName, profileImageURL } = req.body;
    const user = await User.findById(req.user._id);
    if (fullName) user.fullName = fullName;
    if (profileImageURL) user.profileImageURL = profileImageURL;
    await user.save();
    res.json({ fullName: user.fullName, profileImageURL: user.profileImageURL });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users - admin: all users
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password -salt').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/users/:id - admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
