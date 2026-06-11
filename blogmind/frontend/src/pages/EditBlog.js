import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { blogAPI } from '../utils/api';

const CATEGORIES = ['General', 'Technology', 'Lifestyle', 'Health', 'Education', 'Travel', 'Finance', 'Entertainment'];

export default function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '', tags: '', category: 'General', status: 'published' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    blogAPI.getOne(id).then(({ data }) => {
      setForm({
        title: data.title,
        body: data.body,
        tags: data.tags?.join(', ') || '',
        category: data.category || 'General',
        status: data.status || 'published'
      });
      setFetching(false);
    }).catch(() => navigate('/'));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.keys(form).forEach(k => fd.append(k, form[k]));
      await blogAPI.update(id, fd);
      navigate(`/blog/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
    setLoading(false);
  };

  if (fetching) return <div className="loading">Loading...</div>;

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <h2 style={{ marginBottom: '1.5rem' }}>✏️ Edit Blog</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input className="form-control" required value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} />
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
          <label>Tags</label>
          <input className="form-control" value={form.tags}
            onChange={e => setForm({ ...form, tags: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Content</label>
          <textarea className="form-control" rows={12} required value={form.body}
            onChange={e => setForm({ ...form, body: e.target.value })} />
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : '💾 Save Changes'}</button>
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
