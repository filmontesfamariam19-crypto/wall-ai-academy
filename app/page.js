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
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }) +
          ' • ' +
          now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })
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
      .insert([
        {
          article_id: selectedArticle.id,
          author_name: authorName.trim(),
          comment_text: commentText.trim(),
        },
      ])
      .select();

    if (!error && data) {
      setComments([data[0], ...comments]);
      setCommentText('');
    }
    setSubmitting(false);
  }

  const formatDateTime = (iso) => {
    const d = new Date(iso);
    return (
      d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }) +
      ' at ' +
      d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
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
      <div
        style={{
          backgroundColor: '#0f172a',
          borderBottom: '1px solid #1e293b',
          padding: '8px 20px',
          fontSize: '13px',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                backgroundColor: '#ef4444',
                color: '#fff',
                fontWeight: '700',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '11px',
              }}
            >
              LIVE AI DESK
            </span>
            <span style={{ color: '#cbd5e1' }}>
              {articles[0]
                ? articles[0].title
                : 'Tracking global AI breakthroughs & tools...'}
            </span>
          </div>
          <span style={{ color: '#38bdf8', fontWeight: '500' }}>{nowText}</span>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 20px' }}>
        {/* Main Header */}
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #1e293b',
            paddingBottom: '22px',
            marginBottom: '20px',
            gap: '16px',
          }}
        >
          <div
            onClick={() => {
              setSelectedArticle(null);
              setCategory('All');
            }}
            style={{ cursor: 'pointer' }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: '30px',
                fontWeight: '800',
                background: 'linear-gradient(90deg, #38bdf8, #818cf8, #c084fc)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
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
                onClick={() => {
                  setCategory(tab);
                  setSelectedArticle(null);
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '999px',
                  border:
                    category === tab ? '1px solid #38bdf8' : '1px solid #1e293b',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  backgroundColor:
                    category === tab ? 'rgba(56, 189, 248, 0.15)' : '#0f172a',
                  color: category === tab ? '#38bdf8' : '#cbd5e1',
                }}
              >
                {tab}
              </button>
            ))}
          </nav>
        </header>

        {/* AD SLOT 1: Top Leaderboard Banner */}
        <div
          style={{
            backgroundColor: '#0f172a',
            border: '1px dashed #334155',
            borderRadius: '12px',
            padding: '14px 20px',
            marginBottom: '28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                color: '#64748b',
                display: 'block',
                marginBottom: '2px',
              }}
            >
              Sponsored Partner • Ad Space 1
            </span>
            <strong style={{ color: '#e2e8f0', fontSize: '15px' }}>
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
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '13px',
              textDecoration: 'none',
            }}
          >
            Claim Free Account →
          </a>
        </div>

        {/* Main Content + Sidebar Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '30px',
          }}
        >
          <main style={{ gridColumn: 'span 2' }}>
            {selectedArticle ? (
              <div>
                <article
                  style={{
                    backgroundColor: '#0f172a',
                    padding: '32px',
                    borderRadius: '16px',
                    border: '1px solid #1e293b',
                    marginBottom: '24px',
                  }}
                >
                  <button
                    onClick={() => setSelectedArticle(null)}
                    style={{
                      background: 'none',
                      border: '1px solid #334155',
                      color: '#38bdf8',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      marginBottom: '20px',
                      fontSize: '13px',
                      fontWeight: '600',
                    }}
                  >
                    ← Back to Feed
                  </button>

                  <div
                    style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      marginBottom: '12px',
                      fontSize: '13px',
                    }}
                  >
                    <span
                      style={{
                        backgroundColor: 'rgba(56, 189, 248, 0.15)',
                        color: '#38bdf8',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontWeight: '600',
                      }}
                    >
                      {selectedArticle.category}
                    </span>
                    <span style={{ color: '#94a3b8' }}>
                      Published {formatDateTime(selectedArticle.created_at)}
                    </span>
                    <span style={{ color: '#64748b' }}>
                      • {selectedArticle.read_time || '2 min read'}
                    </span>
                  </div>

                  <h2
                    style={{
                      fontSize: '28px',
                      lineHeight: '1.3',
                      marginTop: '8px',
                      marginBottom: '18px',
                    }}
                  >
                    {selectedArticle.title}
                  </h2>

                  {selectedArticle.key_takeaway && (
                    <div
                      style={{
                        backgroundColor: '#1e293b',
                        borderLeft: '4px solid #38bdf8',
                        padding: '14px 18px',
                        borderRadius: '8px',
                        marginBottom: '22px',
                      }}
                    >
                      <strong
                        style={{
                          color: '#38bdf8',
                          fontSize: '12px',
                          textTransform: 'uppercase',
                          display: 'block',
                          marginBottom: '4px',
                        }}
                      >
                        🧱 Key Knowledge Brick
                      </strong>
                      <span style={{ color: '#f1f5f9', fontSize: '15px' }}>
                        {selectedArticle.key_takeaway}
                      </span>
                    </div>
                  )}

                  <div
                    style={{
                      lineHeight: '1.85',
                      color: '#cbd5e1',
                      fontSize: '16px',
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {selectedArticle.content}
                  </div>

                  {selectedArticle.affiliate_link && (
                    <div
                      style={{
                        marginTop: '28px',
                        padding: '20px',
                        borderRadius: '12px',
                        background:
                          'linear-gradient(135deg, rgba(56,189,248,0.12), rgba(129,140,248,0.12))',
                        border: '1px solid rgba(56,189,248,0.3)',
                      }}
                    >
                      <p
                        style={{
                          margin: '0 0 12px',
                          fontSize: '14px',
                          color: '#e2e8f0',
                          fontWeight: '600',
                        }}
                      >
                        🚀 Featured Resource from Wall AI Academy:
                      </p>
                      <a
                        href={selectedArticle.affiliate_link}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-block',
                          backgroundColor: '#38bdf8',
                          color: '#0f172a',
                          padding: '11px 20px',
                          borderRadius: '8px',
                          fontWeight: '700',
                          textDecoration: 'none',
                          fontSize: '14px',
                        }}
                      >
                        {selectedArticle.affiliate_label ||
                          'Explore Recommended Tool →'}
                      </a>
                    </div>
                  )}
                </article>

                {/* AD SLOT 2: In-Article Banner */}
                <div
                  style={{
                    backgroundColor: '#0f172a',
                    border: '1px dashed #334155',
                    borderRadius: '12px',
                    padding: '18px',
                    marginBottom: '24px',
                    textAlign: 'center',
                  }}
                >
                  <span
                    style={{
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      color: '#64748b',
                      display: 'block',
                      marginBottom: '6px',
                    }}
                  >
                    Advertisement • Ad Space 2
                  </span>
                  <p style={{ margin: 0, color: '#cbd5e1', fontSize: '14px' }}>
                    Promote your brand, AI software, or business to Wall AI
                    Academy readers.
                  </p>
                </div>

                {/* Reader Discussion & Comments Section */}
                <section
                  style={{
                    backgroundColor: '#0f172a',
                    padding: '28px',
                    borderRadius: '16px',
                    border: '1px solid #1e293b',
                  }}
                >
                  <h3
                    style={{
                      marginTop: 0,
                      fontSize: '19px',
                      marginBottom: '18px',
                    }}
                  >
                    💬 Discussion ({comments.length})
                  </h3>

                  <form
                    onSubmit={handleCommentSubmit}
                    style={{ display: 'grid', gap: '12px', marginBottom: '26px' }}
                  >
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      required
                      style={{
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #334155',
                        backgroundColor: '#070b14',
                        color: '#fff',
                        fontSize: '14px',
                      }}
                    />
                    <textarea
                      rows={3}
                      placeholder="Share your thoughts or ask a question about this lesson..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      required
                      style={{
                        padding: '11px 14px',
                        borderRadius: '8px',
                        border: '1px solid #334155',
                        backgroundColor: '#070b14',
                        color: '#fff',
                        fontSize: '14px',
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
                        padding: '10px 20px',
                        borderRadius: '8px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '14px',
                      }}
                    >
                      {submitting ? 'Posting...' : 'Post Comment'}
                    </button>
                  </form>

                  <div style={{ display: 'grid', gap: '14px' }}>
                    {comments.length === 0 ? (
                      <p
                        style={{
                          color: '#64748b',
                          fontSize: '14px',
                          margin: 0,
                        }}
                      >
                        No comments yet. Be the first to share your thoughts!
                      </p>
                    ) : (
                      comments.map((c) => (
                        <div
                          key={c.id}
                          style={{
                            backgroundColor: '#070b14',
                            padding: '14px 16px',
                            borderRadius: '10px',
                            border: '1px solid #1e293b',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              marginBottom: '6px',
                              fontSize: '13px',
                            }}
                          >
                            <strong style={{ color: '#38bdf8' }}>
                              {c.author_name}
                            </strong>
                            <span style={{ color: '#64748b' }}>
                              {formatDateTime(c.created_at)}
                            </span>
                          </div>
                          <p
                            style={{
                              margin: 0,
                              color: '#cbd5e1',
                              fontSize: '14px',
                              lineHeight: '1.6',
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
              <div style={{ display: 'grid', gap: '20px' }}>
                {filtered.length === 0 ? (
                  <div
                    style={{
                      backgroundColor: '#0f172a',
                      padding: '30px',
                      borderRadius: '14px',
                      border: '1px solid #1e293b',
                      color: '#94a3b8',
                    }}
                  >
                    No lessons match this filter yet. Try switching back to All!
                  </div>
                ) : (
                  filtered.map((art, index) => (
                    <div
                      key={art.id}
                      onClick={() => setSelectedArticle(art)}
                      style={{
                        backgroundColor: '#0f172a',
                        padding: index === 0 ? '28px' : '22px',
                        borderRadius: '16px',
                        border:
                          index === 0
                            ? '1px solid rgba(56, 189, 248, 0.45)'
                            : '1px solid #1e293b',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px',
                          fontSize: '12px',
                          marginBottom: '10px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            alignItems: 'center',
                          }}
                        >
                          {index === 0 && (
                            <span
                              style={{
                                backgroundColor: '#38bdf8',
                                color: '#0f172a',
                                fontWeight: '800',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                              }}
                            >
                              LATEST BRICK
                            </span>
                          )}
                          <span style={{ color: '#38bdf8', fontWeight: '600' }}>
                            {art.category}
                          </span>
                        </div>
                        <span style={{ color: '#64748b' }}>
                          {formatDateTime(art.created_at)} •{' '}
                          {art.read_time || '2 min read'}
                        </span>
                      </div>

                      <h3
                        style={{
                          margin: '0 0 10px',
                          fontSize: index === 0 ? '23px' : '19px',
                          color: '#f8fafc',
                          lineHeight: '1.35',
                        }}
                      >
                        {art.title}
                      </h3>
                      <p
                        style={{
                          margin: '0 0 14px',
                          color: '#94a3b8',
                          fontSize: '15px',
                          lineHeight: '1.6',
                        }}
                      >
                        {art.summary}
                      </p>

                      {art.key_takeaway && (
                        <div
                          style={{
                            fontSize: '13px',
                            color: '#cbd5e1',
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

          {/* Right Sidebar: Search, History & Ad Slot 3 */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '22px',
                borderRadius: '16px',
                border: '1px solid #1e293b',
              }}
            >
              <h3
                style={{
                  marginTop: 0,
                  fontSize: '15px',
                  color: '#38bdf8',
                  marginBottom: '12px',
                }}
              >
                🔍 Search Knowledge Base
              </h3>
              <input
                type="text"
                placeholder="Search AI tools, news, guides..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#070b14',
                  color: '#fff',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '22px',
                borderRadius: '16px',
                border: '1px solid #1e293b',
              }}
            >
              <h3
                style={{
                  marginTop: 0,
                  fontSize: '15px',
                  color: '#38bdf8',
                  marginBottom: '12px',
                }}
              >
                📅 Browse Archive
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {['All', 'Today', 'Yesterday'].map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setDateFilter(d);
                      setSelectedArticle(null);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border:
                        dateFilter === d
                          ? '1px solid #38bdf8'
                          : '1px solid #1e293b',
                      cursor: 'pointer',
                      backgroundColor:
                        dateFilter === d
                          ? 'rgba(56, 189, 248, 0.12)'
                          : '#070b14',
                      color: dateFilter === d ? '#38bdf8' : '#cbd5e1',
                      fontWeight: dateFilter === d ? '600' : '400',
                      fontSize: '14px',
                    }}
                  >
                    {d === 'All' ? 'All Time Archive' : `${d}'s Updates`}
                  </button>
                ))}
              </div>
            </div>

            {/* AD SLOT 3: Sidebar Featured Sponsor / Affiliate Box */}
            <div
              style={{
                background: 'linear-gradient(160deg, #0f172a, #1e1b4b)',
                padding: '22px',
                borderRadius: '16px',
                border: '1px solid #312e81',
              }}
            >
              <span
                style={{
                  fontSize: '10px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  color: '#94a3b8',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Featured Partner • Ad Space 3
              </span>
              <h3
                style={{
                  marginTop: 0,
                  fontSize: '16px',
                  color: '#c084fc',
                  marginBottom: '8px',
                }}
              >
                ⚡ AI Builder Stack
              </h3>
              <p
                style={{
                  fontSize: '13px',
                  color: '#cbd5e1',
                  lineHeight: '1.6',
                  margin: '0 0 14px',
                }}
              >
                Want to automate your own workflows without coding? Start with
                the exact tools powering Wall AI Academy.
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
                  padding: '10px',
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
