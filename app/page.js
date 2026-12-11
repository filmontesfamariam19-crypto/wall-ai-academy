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

  useEffect(() => {
    async function loadData() {
      const { data } = await supabase
        .from('articles')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });
      if (data) setArticles(data);
    }
    loadData();
  }, []);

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
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '20px' }}>
      {/* Header */}
      <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1e293b', paddingBottom: '20px', marginBottom: '30px', gap: '15px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', background: 'linear-gradient(90deg, #38bdf8, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🧱 Wall AI Academy
          </h1>
          <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '14px' }}>Build your AI Knowledge brick by brick</p>
        </div>

        {/* Category Tabs */}
        <nav style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {['All', 'AI News', 'AI Tutorials', 'Top AI Tools'].map((tab) => (
            <button
              key={tab}
              onClick={() => { setCategory(tab); setSelectedArticle(null); }}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '600',
                backgroundColor: category === tab ? '#38bdf8' : '#1e293b',
                color: category === tab ? '#0f172a' : '#e2e8f0'
              }}
            >
              {tab}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Layout: Content + History Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
        <main style={{ gridColumn: 'span 2' }}>
          {selectedArticle ? (
            <article style={{ backgroundColor: '#111827', padding: '30px', borderRadius: '14px', border: '1px solid #1e293b' }}>
              <button onClick={() => setSelectedArticle(null)} style={{ background: 'none', border: '1px solid #38bdf8', color: '#38bdf8', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', marginBottom: '20px' }}>
                ← Back to All Lessons
              </button>
              <span style={{ display: 'inline-block', backgroundColor: '#1e293b', color: '#38bdf8', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', marginBottom: '10px' }}>
                {selectedArticle.category} • {new Date(selectedArticle.created_at).toLocaleDateString()}
              </span>
              <h2 style={{ fontSize: '26px', marginTop: '5px' }}>{selectedArticle.title}</h2>
              <div style={{ lineHeight: '1.8', color: '#cbd5e1', whiteSpace: 'pre-line', marginTop: '20px' }}>
                {selectedArticle.content}
              </div>
              {selectedArticle.affiliate_link && (
                <a href={selectedArticle.affiliate_link} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '25px', backgroundColor: '#38bdf8', color: '#0f172a', padding: '12px 22px', borderRadius: '8px', fontWeight: 'bold', textDecoration: 'none' }}>
                  {selectedArticle.affiliate_label || 'Try Featured AI Tool →'}
                </a>
              )}
            </article>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {filtered.length === 0 ? (
                <p style={{ color: '#94a3b8' }}>No articles match this filter yet. Check back soon!</p>
              ) : (
                filtered.map((art) => (
                  <div key={art.id} onClick={() => setSelectedArticle(art)} style={{ backgroundColor: '#111827', padding: '22px', borderRadius: '14px', border: '1px solid #1e293b', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#38bdf8', marginBottom: '8px' }}>
                      <span>{art.category}</span>
                      <span style={{ color: '#64748b' }}>{new Date(art.created_at).toLocaleDateString()}</span>
                    </div>
                    <h3 style={{ margin: '0 0 10px', fontSize: '20px', color: '#f8fafc' }}>{art.title}</h3>
                    <p style={{ margin: 0, color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>{art.summary}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </main>

        {/* Right Sidebar: Search & Date Archive */}
        <aside style={{ backgroundColor: '#111827', padding: '22px', borderRadius: '14px', border: '1px solid #1e293b', height: 'fit-content' }}>
          <h3 style={{ marginTop: 0, fontSize: '16px', color: '#38bdf8' }}>🔍 Search Academy</h3>
          <input
            type="text"
            placeholder="Search AI tools, news..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0b0f19', color: '#fff', boxSizing: 'border-box', marginBottom: '24px' }}
          />

          <h3 style={{ fontSize: '16px', color: '#38bdf8' }}>📅 Browse History</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {['All', 'Today', 'Yesterday'].map((d) => (
              <button
                key={d}
                onClick={() => { setDateFilter(d); setSelectedArticle(null); }}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #1e293b',
                  cursor: 'pointer',
                  backgroundColor: dateFilter === d ? '#1e293b' : 'transparent',
                  color: dateFilter === d ? '#38bdf8' : '#cbd5e1'
                }}
              >
                {d === 'All' ? 'All Time Archive' : `${d}'s Updates`}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
