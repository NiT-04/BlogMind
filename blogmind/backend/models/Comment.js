const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  content:   { type: String, required: true },
  blogId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Blog', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sentimentLabel: { type: String, enum: ['positive', 'negative', 'neutral', 'pending'], default: 'pending' },
  sentimentPolarity: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
