const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title:   { type: String, required: true, trim: true },
  body:    { type: String, required: true },
  coverImageURL: { type: String, default: '' },
  tags:    [{ type: String }],
  category: { type: String, default: 'General' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['draft', 'published'], default: 'published' },
  views:  { type: Number, default: 0 },
  likes:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sentimentScore: { type: String, enum: ['positive', 'negative', 'neutral', 'pending'], default: 'pending' },
  sentimentPolarity: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Blog', blogSchema);
