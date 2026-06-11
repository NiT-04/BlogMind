import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { blogAPI, commentAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || '';

function SentimentBadge({ score }) {
  return <span className={`sentiment sentiment-${score}`}>{score}</span>;
}

function AvatarCircle({ name }) {
  return (
    <div className="avatar">{name?.charAt(0).toUpperCase() || '?'}</div>
  );
}

export default function BlogDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [likeState, setLikeState] = useState({ count: 0, liked: false });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bRes, cRes] = await Promise.all([
          blogAPI.getOne(id),
          commentAPI.get(id)
        ]);
        setBlog(bRes.data);
        setComments(cRes.data);
        setLikeState({
          count: bRes.data.likes?.length || 0,
          liked: user ? bRes.data.likes?.includes(user._id) : false
        });
      } catch { navigate('/'); }
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const handleLike = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await blogAPI.like(id);
      setLikeState({ count: data.likes, liked: data.liked });
    } catch {}
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this blog?')) return;
    try {
      await blogAPI.delete(id);
      navigate('/');
    } catch {}
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await commentAPI.create(id, { content: newComment });
      setComments([data, ...comments]);
      setNewComment('');
    } catch {}
    setSubmitting(false);
  };

  const handleDeleteComment = async (cid) => {
    try {
      await commentAPI.delete(cid);
      setComments(comments.filter(c => c._id !== cid));
    } catch {}
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!blog) return null;

  const isOwner = user && (blog.createdBy?._id === user._id || user.role === 'ADMIN');
  const imgSrc = blog.coverImageURL
    ? (blog.coverImageURL.startsWith('http') ? blog.coverImageURL : `${API_BASE}${blog.coverImageURL}`)
    : null;

  return (
    <div className="container">
      <div className="blog-detail">
        {imgSrc && <img className="cover" src={imgSrc} alt={blog.title} />}

        <div className="blog-detail-meta">
          <Link to={`/profile/${blog.createdBy?._id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
            {blog.createdBy?.fullName}
          </Link>
          <span>📅 {new Date(blog.createdAt).toLocaleDateString()}</span>
          <span>👁 {blog.views} views</span>
          <SentimentBadge score={blog.sentimentScore} />
          {blog.tags?.map(t => <span key={t} className="tag">{t}</span>)}
        </div>

        <h1>{blog.title}</h1>

        <div style={{ display: 'flex', gap: '1rem', margin: '1.25rem 0', alignItems: 'center' }}>
          <button
            className={`btn btn-sm ${likeState.liked ? 'btn-primary' : 'btn-outline'}`}
            onClick={handleLike}
          >
            ❤️ {likeState.count} {likeState.liked ? 'Liked' : 'Like'}
          </button>
          {isOwner && (
            <>
              <Link to={`/edit/${blog._id}`} className="btn btn-outline btn-sm">✏️ Edit</Link>
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>🗑 Delete</button>
            </>
          )}
        </div>

        <div className="blog-body">{blog.body}</div>

        {/* Sentiment info */}
        {blog.sentimentPolarity !== undefined && (
          <div className="analyzer-box" style={{ marginTop: '2rem' }}>
            <strong>🤖 AI Sentiment Analysis</strong>
            <div className="analyzer-result">
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Overall:</span> <SentimentBadge score={blog.sentimentScore} /></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Polarity score:</span> <strong>{blog.sentimentPolarity}</strong></div>
              </div>
            </div>
          </div>
        )}

        {/* Comments */}
        <div className="comments-section">
          <h3>💬 Comments ({comments.length})</h3>

          {user ? (
            <form onSubmit={handleComment} style={{ margin: '1.25rem 0' }}>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Write a comment... (AI will analyze its sentiment)"
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                style={{ minHeight: 80 }}
              />
              <button className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }} disabled={submitting}>
                {submitting ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          ) : (
            <p style={{ margin: '1rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <Link to="/login">Login</Link> to post a comment.
            </p>
          )}

          {comments.map(c => (
            <div key={c._id} className="comment">
              <AvatarCircle name={c.createdBy?.fullName} />
              <div className="comment-content" style={{ flex: 1 }}>
                <div className="name">{c.createdBy?.fullName}</div>
                <div className="text">{c.content}</div>
                <div className="meta">
                  {new Date(c.createdAt).toLocaleDateString()} · <SentimentBadge score={c.sentimentLabel} />
                  {(user && (c.createdBy?._id === user._id || user.role === 'ADMIN')) && (
                    <button
                      style={{ marginLeft: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: '0.78rem' }}
                      onClick={() => handleDeleteComment(c._id)}
                    >Delete</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
