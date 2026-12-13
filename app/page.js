'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function WallAIAcademy() {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [nowText, setNowText] = useState('');

  const [comments, setComments] = useState([]);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowText(
        now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) +
        ' • ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function loadArticles() {
      const { data } = await supabase
        .from('articles')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });
      if (data) setArticles(data);
    }
    loadArticles();
  }, []);

  useEffect(() => {
    if (!selectedArticle) return;
    async function loadComments() {
      const { data } = await supabase
        .from('comments')
        .select('*')
        .eq('article_id', selectedArticle.id)
        .order('created_at', { ascending: false });
      if (data) setComments(data);
    }
    loadComments();
  }, [selectedArticle]);

  async function handleCommentSubmit(e) {
    e.preventDefault();
    if (!authorName.trim() || !commentText.trim() || !selectedArticle) return;
    setSubmitting(true);
    const { data, error } = await supabase
      .from('comments')
      .insert([{ article_id: selectedArticle.id, author_name: authorName.trim(), comment_text: commentText.trim() }])
      .select();

    if (!error && data) {
      setComments([data[0], ...comments]);
      setCommentText('');
    }
    setSubmitting(false);
  }

  const formatDateTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' at ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const filtered = articles.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.summary.toLowerCase().includes(search.toLowerCase());
    if (!matchesCat || !matchesSearch) return false;

    if (dateFilter === 'All') return true;
    const itemDate = new Date(item.created_at).toDateString();
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (dateFilter === 'Today') return itemDate === today;
    if (dateFilter === 'Yesterday') return itemDate === yesterday;
    return true;
  });

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#070b14', color: '#f8fafc' }}>
      {/* Top Breaking Bar + Live Date/Time */}
      <div style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #1e293b', padding: '8px 20px', fontSize: '13px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ backgroundColor: '#ef4444', color: '#fff', fontWeight: '700', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>
              LIVE AI DESK
            </span>
            <span style={{ color: '#cbd5e1' }}>
              {articles[0] ? articles[0].title : 'Tracking global AI breakthroughs & tools...'}
            </span>
          </div>
          <span style={{ color: '#38bdf8', fontWeight: '500' }}>{nowText}</span>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 20px' }}>
        {/* Main Header */}
        <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '22px', marginBottom: '20px', gap: '16px' }}>
          <div onClick={() => { setSelectedArticle(null); setCategory('All'); }} style={{ cursor: 'pointer' }}>
            <h1 style={{ margin: 0, fontSize: '30px', fontWeight: '800', background: 'linear-gradient(90deg, #38bdf8, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              WALL AI ACADEMY
            </h1>
            <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '13px' }}>
              Build your AI Knowledge brick by brick
            </p>
          </div>

          <nav style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['All', 'AI News', 'AI Tutorials', 'Top AI Tools'].map((tab) => (
              <button
                key={tab}
                onClick={() => { setCategory(tab); setSelectedArticle(null); }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '999px',
                  border: category === tab ? '1px solid #38bdf8' : '1px solid #1e293b',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  backgroundColor: category === tab ? 'rgba(56, 189, 248, 0.15)' : '#0f172a',
                  color: category === tab ? '#38bdf8' : '#cbd5e1'
                }}
              >
                {tab}
              </button>
            ))}
          </nav>
        </header>

        {/* AD SLOT 1: Top Leaderboard Banner */}
        <div style={{ backgroundColor: '#0f172a', border: '1px dashed #334155', borderRadius: '12px', padding: '14px 20px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: '#64748b', display: 'block', marginBottom: '2px' }}>
              Sponsored Partner • Ad Space 1
            </span>
            <strong style={{ color: '#e2e8f0', fontSize: '15px' }}>
              Automate Your Business with AI Workflows — Start Free on Make.com
            </strong>
          </div>
          <a
            href="https://make.com"
            target="_blank"
            rel="noreferrer"
            style={{ backgroundColor: '#38bdf8', color: '#0f172a', padding: '8px 16px', borderRadius: '8px', fontWeight: '700', fontSize: '13px', textDecoration: 'none' }}
          >
            Claim Free Account →
          </a>
        </div>

        {/* Main Content + Sidebar Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          <main style={{ gridColumn: 'span 2' }}>
            {selectedArticle ? (
              <div>
                <article style={{ backgroundColor: '#0f172a', padding: '32px', borderRadius: '16px', border: '1px solid #1e293b', marginBottom: '24px' }}>
                  <button
                    onClick={() => setSelectedArticle(null)}
                    style={{ background: 'none', border: '1px solid #334155', color: '#38bdf8', padding: '7px 14px', borderRadius: '8px', cursor: 'pointer', marginBottom: '20px', fontSize: '13px', fontWeight: '600' }}
                  >
                    ← Back to Feed
                  </button>

                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '12px', fontSize: '13px' }}>
                    <span style={{ backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '4px 10px', borderRadius: '6px', fontWeight: '600' }}>
                      {selectedArticle.category}
                    </span>
                    <span style={{ color: '#94a3b8' }}>Published {formatDateTime(selectedArticle.created_at)}</span>
                    <span style={{ color: '#64748b' }}>• {selectedArticle.read_time || '2 min read'}</span>
                  </div>

                  <h2 style={{ fontSize: '28px', lineHeight: '1.3', marginTop: '8px', marginBottom: '18px' }}>{selectedArticle.title}</h2>

                  {selectedArticle.key_takeaway && (
                    <div style={{ backgroundColor: '#1e293b', borderLeft: '4px solid #38bdf8', padding: '14px 18px', borderRadius: '8px', marginBottom: '22px' }}>
                      <strong style={{ color: '#38bdf8', fontSize: '12px', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                        🧱 Key Knowledge Brick
                      </strong>
                      <span style={{ color: '#f1f5f9', fontSize: '15px' }}>{selectedArticle.key_takeaway}</span>
                    </div>
                  )}

                  <div style={{ lineHeight: '1.85', color: '#cbd5e1', fontSize: '16px', whiteSpace: 'pre-line' }}>
                    {selectedArticle.content}
                  </div>

                  {selectedArticle.affiliate_link && (
                    <div style={{ marginTop: '28px', padding: '20px', borderRadius: '12px', background: 'linear-gradient(135deg, rgba(56,189,248,0.12), rgba(129,140,248,0.12))', border: '1px solid rgba(56,189,248,0.3)' }}>
                      <p style={{ margin: '0 0 12px', fontSize: '14px', color: '#e2e8f0', fontWeight: '600' }}>
