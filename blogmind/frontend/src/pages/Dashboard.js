import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { sentimentAPI, blogAPI } from '../utils/api';

const COLORS = { positive: '#00b894', negative: '#d63031', neutral: '#636e72', pending: '#fdcb6e' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [myBlogs, setMyBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([sentimentAPI.dashboard(), blogAPI.getMy()])
      .then(([sRes, bRes]) => {
        setStats(sRes.data);
        setMyBlogs(bRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  const blogPieData = stats ? Object.entries(stats.blogSentiment)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: k, value: v })) : [];

  const commentPieData = stats ? Object.entries(stats.commentSentiment)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: k, value: v })) : [];

  const barData = stats?.recentBlogs?.map(b => ({
    name: b.title.substring(0, 15) + '...',
    views: b.views,
    likes: b.likes
  })) || [];

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>📊 My Dashboard</h2>
        <Link to="/create" className="btn btn-primary">✍️ New Blog</Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-value">{stats?.totalBlogs || 0}</div><div className="stat-label">Total Blogs</div></div>
        <div className="stat-card"><div className="stat-value">{stats?.totalComments || 0}</div><div className="stat-label">Comments</div></div>
        <div className="stat-card"><div className="stat-value">{stats?.totalViews || 0}</div><div className="stat-label">Total Views</div></div>
        <div className="stat-card"><div className="stat-value">{stats?.totalLikes || 0}</div><div className="stat-label">Total Likes</div></div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {blogPieData.length > 0 && (
          <div className="card">
            <div className="card-body">
              <h4 style={{ marginBottom: '1rem' }}>Blog Sentiment Distribution</h4>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={blogPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {blogPieData.map((entry) => <Cell key={entry.name} fill={COLORS[entry.name] || '#888'} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {commentPieData.length > 0 && (
          <div className="card">
            <div className="card-body">
              <h4 style={{ marginBottom: '1rem' }}>Comment Sentiment Distribution</h4>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={commentPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {commentPieData.map((entry) => <Cell key={entry.name} fill={COLORS[entry.name] || '#888'} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {barData.length > 0 && (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card-body">
              <h4 style={{ marginBottom: '1rem' }}>Blog Performance (Views & Likes)</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="views" fill="#6c5ce7" />
                  <Bar dataKey="likes" fill="#00b894" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* My blogs table */}
      <div className="card">
        <div className="card-body">
          <h4 style={{ marginBottom: '1rem' }}>My Blogs</h4>
          {myBlogs.length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>No blogs yet. <Link to="/create">Create your first!</Link></p>
            : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left' }}>
                      <th style={{ padding: '0.5rem' }}>Title</th>
                      <th style={{ padding: '0.5rem' }}>Sentiment</th>
                      <th style={{ padding: '0.5rem' }}>Views</th>
                      <th style={{ padding: '0.5rem' }}>Likes</th>
                      <th style={{ padding: '0.5rem' }}>Status</th>
                      <th style={{ padding: '0.5rem' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myBlogs.map(b => (
                      <tr key={b._id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.6rem 0.5rem' }}><Link to={`/blog/${b._id}`}>{b.title.substring(0, 40)}</Link></td>
                        <td style={{ padding: '0.6rem 0.5rem' }}><span className={`sentiment sentiment-${b.sentimentScore}`}>{b.sentimentScore}</span></td>
                        <td style={{ padding: '0.6rem 0.5rem' }}>{b.views}</td>
                        <td style={{ padding: '0.6rem 0.5rem' }}>{b.likes?.length || 0}</td>
                        <td style={{ padding: '0.6rem 0.5rem' }}><span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 20, background: b.status === 'published' ? '#d4edda' : '#fff3cd', color: b.status === 'published' ? '#155724' : '#856404' }}>{b.status}</span></td>
                        <td style={{ padding: '0.6rem 0.5rem' }}>
                          <Link to={`/edit/${b._id}`} className="btn btn-outline btn-sm" style={{ marginRight: '0.4rem' }}>Edit</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
}
