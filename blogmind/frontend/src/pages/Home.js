import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { blogAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || '';

function SentimentBadge({ score }) {
  return <span className={`sentiment sentiment-${score}`}>{score}</span>;
}

function BlogCard({ blog }) {
  const imgSrc = blog.coverImageURL
    ? (blog.coverImageURL.startsWith('http') ? blog.coverImageURL : `${API_BASE}${blog.coverImageURL}`)
    : null;

  return (
    <div className="blog-card">
      {imgSrc
        ? <img src={imgSrc} alt={blog.title} />
        : <div style={{ height: 180, background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)' }} />
      }
      <div className="blog-card-body">
        <div className="blog-card-meta">
          <span>✍️ {blog.createdBy?.fullName || 'Anonymous'}</span>
          <span>📅 {new Date(blog.createdAt).toLocaleDateString()}</span>
          <span>👁 {blog.views}</span>
          <SentimentBadge score={blog.sentimentScore} />
        </div>
        <h3 className="blog-card-title">
          <Link to={`/blog/${blog._id}`}>{blog.title}</Link>
        </h3>
        <p className="blog-card-excerpt">
          {blog.body?.replace(/<[^>]+>/g, '').substring(0, 100)}...
        </p>
        <div className="tags">
          {blog.tags?.slice(0, 3).map(t => <span key={t} className="tag">{t}</span>)}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBlogs = async (q = '', p = 1) => {
    setLoading(true);
    try {
      const { data } = await blogAPI.getAll({ search: q, page: p, limit: 9 });
      setBlogs(data.blogs);
      setTotalPages(data.pages);
    } catch {
      setBlogs([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchBlogs(search, page); }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBlogs(search, 1);
  };

  return (
    <div className="container">
      <div className="hero">
        <h1>BlogMind 🧠</h1>
        <p>AI-powered blogging with real-time sentiment analysis. Write smarter, engage better.</p>
        {!user && (
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-outline">Sign In</Link>
          </div>
        )}
        {user && (
          <div className="hero-actions">
            <Link to="/create" className="btn btn-primary">✍️ Write a Blog</Link>
            <Link to="/dashboard" className="btn btn-outline">📊 Dashboard</Link>
          </div>
        )}
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          className="form-control"
          placeholder="Search blogs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      {loading ? <div className="loading">Loading blogs...</div> : (
        <>
          {blogs.length === 0
            ? <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '3rem' }}>No blogs found.</p>
            : <div className="blog-grid">{blogs.map(b => <BlogCard key={b._id} blog={b} />)}</div>
          }
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '2rem' }}>
              <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ lineHeight: '2.2rem', color: 'var(--text-muted)' }}>{page} / {totalPages}</span>
              <button className="btn btn-outline" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
