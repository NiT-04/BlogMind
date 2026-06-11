import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userAPI } from '../utils/api';

export default function Profile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getProfile(id).then(({ data }) => { setData(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!data) return <div className="loading">User not found</div>;

  const { user, blogs } = data;

  return (
    <div className="container" style={{ maxWidth: 800 }}>
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-body" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '2rem', fontWeight: 700, flexShrink: 0 }}>
            {user.fullName?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ marginBottom: '0.25rem' }}>{user.fullName}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{user.email}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Published Blogs ({blogs.length})</h3>
      {blogs.length === 0
        ? <p style={{ color: 'var(--text-muted)' }}>No blogs published yet.</p>
        : (
          <div className="blog-grid">
            {blogs.map(b => (
              <div key={b._id} className="blog-card">
                {b.coverImageURL
                  ? <img src={b.coverImageURL} alt={b.title} />
                  : <div style={{ height: 140, background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)' }} />
                }
                <div className="blog-card-body">
                  <div className="blog-card-meta">
                    <span>📅 {new Date(b.createdAt).toLocaleDateString()}</span>
                    <span className={`sentiment sentiment-${b.sentimentScore}`}>{b.sentimentScore}</span>
                  </div>
                  <h3 className="blog-card-title"><Link to={`/blog/${b._id}`}>{b.title}</Link></h3>
                  <p className="blog-card-excerpt">{b.body?.substring(0, 80)}...</p>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}
