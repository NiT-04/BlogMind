import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogAPI, sentimentAPI } from '../utils/api';

const CATEGORIES = ['General', 'Technology', 'Lifestyle', 'Health', 'Education', 'Travel', 'Finance', 'Entertainment'];

export default function CreateBlog() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '', tags: '', category: 'General', status: 'published' });
  const [coverImage, setCoverImage] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [sentimentPreview, setSentimentPreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setCoverImage(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const analyzePreview = async () => {
    if (!form.body.trim()) return;
    setAnalyzing(true);
    try {
      const { data } = await sentimentAPI.analyze(form.body);
      setSentimentPreview(data);
    } catch {}
    setAnalyzing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.body) return setError('Title and content are required');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.keys(form).forEach(k => fd.append(k, form[k]));
      if (coverImage) fd.append('coverImage', coverImage);
      const { data } = await blogAPI.create(fd);
      navigate(`/blog/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create blog');
    }
    setLoading(false);
  };

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <h2 style={{ marginBottom: '1.5rem' }}>✍️ Write a New Blog</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title *</label>
          <input className="form-control" required
            value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="Enter blog title..." />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Category</label>
            <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select className="form-control" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Tags (comma separated)</label>
          <input className="form-control" placeholder="e.g. AI, technology, tutorial"
            value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
        </div>

        <div className="form-group">
          <label>Cover Image</label>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          {preview && <img src={preview} alt="Preview" style={{ marginTop: '0.5rem', maxHeight: 180, borderRadius: 8, objectFit: 'cover', width: '100%' }} />}
        </div>

        <div className="form-group">
          <label>Content *</label>
          <textarea className="form-control" required rows={12}
            placeholder="Write your blog content here..."
            value={form.body}
            onChange={e => { setForm({ ...form, body: e.target.value }); setSentimentPreview(null); }}
          />
        </div>

        {/* Live sentiment preview */}
        <div className="analyzer-box" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>🤖 Preview Sentiment</strong>
            <button type="button" className="btn btn-outline btn-sm" onClick={analyzePreview} disabled={analyzing}>
              {analyzing ? 'Analyzing...' : 'Analyze Now'}
            </button>
          </div>
          {sentimentPreview && (
            <div className="analyzer-result">
              <p>Label: <span className={`sentiment sentiment-${sentimentPreview.label}`}>{sentimentPreview.label}</span></p>
              <p style={{ marginTop: '0.4rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Polarity: {sentimentPreview.polarity} · Subjectivity: {sentimentPreview.subjectivity}
              </p>
              {sentimentPreview.keywords?.length > 0 && (
                <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>
                  Keywords: {sentimentPreview.keywords.join(', ')}
                </p>
              )}
            </div>
          )}
          {!sentimentPreview && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Click "Analyze Now" to preview AI sentiment before publishing.</p>}
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Publishing...' : '🚀 Publish Blog'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
