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
  const [selected, setSelected] = useState(null);
  const [clock, setClock] = useState('');
  const [comments, setComments] = useState([]);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    tick();
    const t = setInterval(tick, 30000);
    supabase
      .from('articles')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => data && setArticles(data));
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!selected) return;
    supabase
      .from('comments')
      .select('*')
      .eq('article_id', selected.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => data && setComments(data));
  }, [selected]);

  async function postComment(e) {
    e.preventDefault();
    if (!author.trim() || !text.trim() || !selected) return;
    setSubmitting(true);
    const { data } = await supabase
      .from('comments')
      .insert([
        {
          article_id: selected.id,
          author_name: author.trim(),
          comment_text: text.trim(),
        },
      ])
      .select();
    if (data && data[0]) {
      setComments([data[0], ...comments]);
      setText('');
    }
    setSubmitting(false);
  }

  const fmt = (iso) =>
    new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const filtered = articles.filter((a) => {
    if (category !== 'All' && a.category !== category) return false;
    const q = search.toLowerCase();
    if (
      q &&
      !a.title.toLowerCase().includes(q) &&
      !a.summary.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (dateFilter === 'Today') {
      return new Date(a.created_at).toDateString() === new Date().toDateString();
    }
    if (dateFilter === 'Yesterday') {
      return (
        new Date(a.created_at).toDateString() ===
        new Date(Date.now() - 86400000).toDateString()
      );
    }
    return true;
  });

  const box = {
    backgroundColor: '#0f172a',
    padding: '24px',
    borderRadius: '14px',
    border: '1px solid #1e293b',
  };

  const ad = {
    backgroundColor: '#0f172a',
    border: '1px dashed #334155',
    borderRadius: '12px',
    padding: '14px 18px',
    marginBottom: '22px',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#070b14',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Top Breaking Ticker + Live Clock */}
      <div
        style={{
          backgroundColor: '#0f172a',
          borderBottom: '1px solid #1e293b',
          padding: '8px 20px',
          fontSize: '13px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>
          <span
            style={{
              backgroundColor: '#ef4444',
              color: '#fff',
              fontWeight: '700',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              marginRight: '10px',
            }}
          >
            LIVE AI DESK
          </span>
          <span style={{ color: '#cbd5e1' }}>
            {articles[0]?.title || 'Tracking global AI breakthroughs & tools...'}
          </span>
        </div>
        <span style={{ color: '#38bdf8', fontWeight: '500' }}>{clock}</span>
      </div>

      <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '22px 20px' }}>
        {/* Header & Category Navigation */}
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #1e293b',
            paddingBottom: '18px',
            marginBottom: '18px',
            gap: '14px',
          }}
        >
          <div
            onClick={() => {
              setSelected(null);
              setCategory('All');
            }}
            style={{ cursor: 'pointer' }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: '28px',
                fontWeight: '800',
                color: '#38bdf8',
              }}
            >
              WALL AI ACADEMY
            </h1>
            <p style={{ margin: '2px 0 0', color: '#94a3b8', fontSize: '13px' }}>
              Build your AI Knowledge brick by brick
            </p>
          </div>
          <nav style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['All', 'AI News', 'AI Tutorials', 'Top AI Tools'].map((t) => (
              <button
                key={t}
                onClick={() => {
                  setCategory(t);
                  setSelected(null);
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '99px',
                  border:
                    category === t ? '1px solid #38bdf8' : '1px solid #1e293b',
                  cursor: 'pointer',
                  fontWeight: '600',
                  backgroundColor: category === t ? '#1e293b' : '#0f172a',
                  color: category === t ? '#38bdf8' : '#cbd5e1',
                }}
              >
                {t}
              </button>
            ))}
          </nav>
        </header>

        {/* AD SPACE 1: Top Leaderboard Banner */}
        <div
          style={{
            ...ad,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '10px',
                color: '#64748b',
                display: 'block',
                letterSpacing: '0.5px',
              }}
            >
              SPONSORED PARTNER • AD SPACE 1
            </span>
            <strong>
              Automate Your Business with AI Workflows — Start Free on Make.com
            </strong>
          </div>
          <a
            href="https://www.make.com"
            target="_blank"
            rel="noreferrer"
            style={{
              backgroundColor: '#38bdf8',
              color: '#0f172a',
              padding: '8px 14px',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '13px',
              textDecoration: 'none',
            }}
          >
            Start Free →
          </a>
        </div>

        {/* Main Content + Sidebar Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '26px',
          }}
        >
          <main style={{ gridColumn: 'span 2' }}>
            {selected ? (
              <div style={{ display: 'grid', gap: '20px' }}>
                <article style={box}>
                  <button
                    onClick={() => setSelected(null)}
                    style={{
                      background: 'none',
                      border: '1px solid #334155',
                      color: '#38bdf8',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      marginBottom: '16px',
                    }}
                  >
                    ← Back to Feed
                  </button>
                  <div
                    style={{
                      fontSize: '13px',
                      color: '#94a3b8',
                      marginBottom: '8px',
                    }}
                  >
                    <strong style={{ color: '#38bdf8' }}>
                      {selected.category}
                    </strong>{' '}
                    • {fmt(selected.created_at)} •{' '}
                    {selected.read_time || '2 min read'}
                  </div>
                  <h2 style={{ fontSize: '26px', margin: '6px 0 16px' }}>
                    {selected.title}
                  </h2>
                  {selected.key_takeaway && (
                    <div
                      style={{
                        backgroundColor: '#1e293b',
                        borderLeft: '4px solid #38bdf8',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        marginBottom: '18px',
                      }}
                    >
                      <strong
                        style={{
                          color: '#38bdf8',
                          fontSize: '12px',
                          display: 'block',
                          marginBottom: '4px',
                        }}
                      >
                        🧱 KEY KNOWLEDGE BRICK
                      </strong>
                      {selected.key_takeaway}
                    </div>
                  )}
                  <div
                    style={{
                      lineHeight: '1.8',
                      color: '#cbd5e1',
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {selected.content}
                  </div>
                  {selected.affiliate_link && (
                    <a
                      href={selected.affiliate_link}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-block',
                        marginTop: '22px',
                        backgroundColor: '#38bdf8',
                        color: '#0f172a',
                        padding: '10px 18px',
                        borderRadius: '8px',
                        fontWeight: '700',
                        textDecoration: 'none',
                      }}
                    >
                      {selected.affiliate_label || 'Try Featured Tool →'}
                    </a>
                  )}
                </article>

                {/* AD SPACE 2: In-Article Banner */}
                <div style={{ ...ad, textAlign: 'center', marginBottom: 0 }}>
                  <span
                    style={{
                      fontSize: '10px',
                      color: '#64748b',
                      display: 'block',
                      marginBottom: '4px',
                    }}
                  >
                    ADVERTISEMENT • AD SPACE 2
                  </span>
                  <span style={{ fontSize: '14px', color: '#cbd5e1' }}>
                    Your Google AdSense or Sponsor Banner Here
                  </span>
                </div>

                {/* Reader Discussion & Comments */}
                <section style={box}>
                  <h3 style={{ marginTop: 0 }}>
                    💬 Discussion ({comments.length})
                  </h3>
                  <form
                    onSubmit={postComment}
                    style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}
                  >
                    <input
                      placeholder="Your Name"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      required
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #334155',
                        backgroundColor: '#070b14',
                        color: '#fff',
                      }}
                    />
                    <textarea
                      rows={3}
                      placeholder="Share your thoughts or ask a question..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      required
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid #334155',
                        backgroundColor: '#070b14',
                        color: '#fff',
                        fontFamily: 'inherit',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        width: 'fit-content',
                        backgroundColor: '#38bdf8',
                        color: '#0f172a',
                        border: 'none',
                        padding: '9px 18px',
                        borderRadius: '8px',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      {submitting ? 'Posting...' : 'Post Comment'}
                    </button>
                  </form>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {comments.length === 0 ? (
                      <p style={{ color: '#64748b', margin: 0 }}>
                        No comments yet. Be the first to share your thoughts!
                      </p>
                    ) : (
                      comments.map((c) => (
                        <div
                          key={c.id}
                          style={{
                            backgroundColor: '#070b14',
                            padding: '12px',
                            borderRadius: '8px',
                            border: '1px solid #1e293b',
                          }}
                        >
                          <div style={{ fontSize: '12px', marginBottom: '4px' }}>
                            <strong style={{ color: '#38bdf8' }}>
                              {c.author_name}
                            </strong>{' '}
                            •{' '}
                            <span style={{ color: '#64748b' }}>
                              {fmt(c.created_at)}
                            </span>
                          </div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: '14px',
                              color: '#cbd5e1',
                            }}
                          >
                            {c.comment_text}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '18px' }}>
                {filtered.length === 0 ? (
                  <div style={box}>No articles match this filter yet.</div>
                ) : (
                  filtered.map((art, i) => (
                    <div
                      key={art.id}
                      onClick={() => setSelected(art)}
                      style={{
                        ...box,
                        border:
                          i === 0 ? '1px solid #38bdf8' : '1px solid #1e293b',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          marginBottom: '8px',
                        }}
                      >
                        <span style={{ color: '#38bdf8', fontWeight: '600' }}>
                          {i === 0 ? '★ LATEST • ' : ''}
                          {art.category}
                        </span>
                        <span style={{ color: '#64748b' }}>
                          {fmt(art.created_at)}
                        </span>
                      </div>
                      <h3 style={{ margin: '0 0 8px', fontSize: '20px' }}>
                        {art.title}
                      </h3>
                      <p
                        style={{
                          margin: '0 0 10px',
                          color: '#94a3b8',
                          fontSize: '14px',
                        }}
                      >
                        {art.summary}
                      </p>
                      {art.key_takeaway && (
                        <div
                          style={{
                            fontSize: '13px',
                            backgroundColor: '#070b14',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            borderLeft: '3px solid #818cf8',
                          }}
                        >
                          <strong>Key Brick:</strong> {art.key_takeaway}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </main>

          {/* Right Sidebar: Search, Date Archive & Ad Space 3 */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={box}>
              <h3 style={{ marginTop: 0, fontSize: '15px', color: '#38bdf8' }}>
                🔍 Search Academy
              </h3>
              <input
                placeholder="Search AI news & tools..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#070b14',
                  color: '#fff',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={box}>
              <h3 style={{ marginTop: 0, fontSize: '15px', color: '#38bdf8' }}>
                📅 Browse Archive
              </h3>
              <div style={{ display: 'grid', gap: '8px' }}>
                {['All', 'Today', 'Yesterday'].map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setDateFilter(d);
                      setSelected(null);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border:
                        dateFilter === d
                          ? '1px solid #38bdf8'
                          : '1px solid #1e293b',
                      cursor: 'pointer',
                      backgroundColor:
                        dateFilter === d ? '#1e293b' : '#070b14',
                      color: dateFilter === d ? '#38bdf8' : '#cbd5e1',
                    }}
                  >
                    {d === 'All' ? 'All Time Archive' : `${d}'s Updates`}
                  </button>
                ))}
              </div>
            </div>

            {/* AD SPACE 3: Sidebar Sponsor */}
            <div style={{ ...box, border: '1px solid #312e81' }}>
              <span
                style={{
                  fontSize: '10px',
                  color: '#94a3b8',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                FEATURED PARTNER • AD SPACE 3
              </span>
              <h3 style={{ marginTop: 0, fontSize: '16px', color: '#c084fc' }}>
                ⚡ AI Builder Stack
              </h3>
              <p style={{ fontSize: '13px', color: '#cbd5e1', margin: '0 0 12px' }}>
                Automate your workflows without coding using Make.com.
              </p>
              <a
                href="https://www.make.com"
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'block',
                  textAlign: 'center',
                  backgroundColor: '#818cf8',
                  color: '#0f172a',
                  padding: '9px',
                  borderRadius: '8px',
                  fontWeight: '700',
                  textDecoration: 'none',
                  fontSize: '13px',
                }}
              >
                Try Make.com Free →
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
