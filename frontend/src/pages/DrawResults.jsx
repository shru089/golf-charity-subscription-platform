import { useState, useEffect } from 'react';
import { Trophy, Users, Calendar } from 'lucide-react';
import { getDrawResults } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DrawResults = () => {
  const { user } = useAuth();
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchDraws = async () => {
      setLoading(true);
      try {
        const { data } = await getDrawResults(page);
        setDraws(data.draws || []);
        setTotalPages(data.pages || 1);
      } catch {}
      setLoading(false);
    };
    fetchDraws();
  }, [page]);

  const userScoreValues = user?.scores?.map(s => s.value) || [];

  return (
    <div style={{ paddingTop: '96px', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: '900px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div className="badge badge-gold" style={{ marginBottom: '16px' }}>Monthly Draws</div>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, marginBottom: '16px' }}>
            Draw <span className="gradient-text">Results</span>
          </h1>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: '480px', margin: '0 auto' }}>
            Every month we draw 5 numbers from 1–45. Match 3, 4, or 5 to win. Jackpot rolls over if unclaimed.
          </p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
            <div className="spinner" />
          </div>
        ) : draws.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {draws.map((draw, i) => {
              const userMatches = userScoreValues.filter(v => draw.drawNumbers?.includes(v));
              return (
                <div key={draw._id} className="glass" style={{ padding: '32px', border: i === 0 ? '1px solid rgba(251, 191, 36, 0.25)' : '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      {i === 0 && <div className="badge badge-gold" style={{ marginBottom: '10px' }}>Latest Draw</div>}
                      <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '4px' }}>
                        {new Date(draw.drawDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                      </h2>
                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Users size={12} /> {draw.totalParticipants} players
                        </span>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={12} /> {new Date(draw.drawDate).toLocaleDateString('en-GB')}
                        </span>
                        <span style={{ fontSize: '0.82rem', color: 'var(--color-gold)', fontWeight: 600 }}>
                          Pool: £{draw.prizePool?.total?.toFixed(0)}
                        </span>
                      </div>
                    </div>
                    <span className="badge badge-gray">{draw.drawType}</span>
                  </div>

                  {/* Draw balls */}
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
                    {draw.drawNumbers?.map(n => {
                      const isMatch = userScoreValues.includes(n);
                      return (
                        <div key={n} className="draw-ball draw-ball-lg" style={{
                          background: isMatch ? 'var(--gradient-gold)' : 'var(--gradient-primary)',
                          boxShadow: isMatch ? '0 0 24px rgba(251, 191, 36, 0.5)' : '0 0 20px rgba(74, 222, 128, 0.4)',
                        }}>
                          {n}
                        </div>
                      );
                    })}
                  </div>

                  {/* User match indicator */}
                  {user && (
                    <div style={{ padding: '12px 16px', borderRadius: '8px', background: userMatches.length >= 3 ? 'rgba(74, 222, 128, 0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${userMatches.length >= 3 ? 'rgba(74, 222, 128, 0.2)' : 'var(--color-border)'}`, marginBottom: '20px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: userMatches.length >= 3 ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                        {userMatches.length === 0 ? 'You had 0 matches in this draw' : userMatches.length >= 5 ? '🏆 Jackpot! You matched all 5!' : userMatches.length >= 4 ? `🥇 You matched 4 numbers! (${userMatches.join(', ')})` : userMatches.length >= 3 ? `🎯 You matched 3 numbers! (${userMatches.join(', ')})` : `You matched ${userMatches.length} number${userMatches.length !== 1 ? 's' : ''}`}
                      </span>
                    </div>
                  )}

                  {/* Prize pool breakdown */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                    {[
                      { label: '5 Match (40%)', value: draw.prizePool?.fiveMatch, color: 'var(--color-gold)', match: 5 },
                      { label: '4 Match (35%)', value: draw.prizePool?.fourMatch, color: 'var(--color-primary)', match: 4 },
                      { label: '3 Match (25%)', value: draw.prizePool?.threeMatch, color: 'var(--color-accent)', match: 3 },
                    ].map(({ label, value, color, match }) => {
                      const tierWinners = draw.winners?.filter(w => w.matchCount === match);
                      return (
                        <div key={label} style={{ padding: '14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginBottom: '6px' }}>{label}</div>
                          <div style={{ fontSize: '1.1rem', fontWeight: 800, color }}>£{value?.toFixed(0) || '—'}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-dim)', marginTop: '2px' }}>
                            {tierWinners?.length || 0} winner{tierWinners?.length !== 1 ? 's' : ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Winners */}
                  {draw.winners?.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        <Trophy size={12} style={{ display: 'inline', marginRight: '4px' }} />
                        Winners
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {draw.winners.slice(0, 5).map((w, j) => (
                          <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)', fontSize: '0.85rem' }}>
                            <span className={`badge ${w.matchCount === 5 ? 'badge-gold' : w.matchCount === 4 ? 'badge-green' : 'badge-purple'}`} style={{ fontSize: '0.65rem' }}>
                              {w.matchCount}-Match
                            </span>
                            <span style={{ color: 'var(--color-text)' }}>{w.userName || w.userId?.name || 'Anonymous'}</span>
                            <span style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--color-gold)' }}>£{w.prizeAmount?.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', padding: '16px 0' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
                <span style={{ padding: '8px 16px', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Page {page} of {totalPages}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
              </div>
            )}
          </div>
        ) : (
          <div className="glass" style={{ padding: '64px', textAlign: 'center' }}>
            <Trophy size={56} style={{ color: 'var(--color-text-dim)', marginBottom: '16px', opacity: 0.3 }} />
            <h3 style={{ margin: '0 0 8px' }}>No draws yet</h3>
            <p style={{ color: 'var(--color-text-muted)' }}>The first draw will happen at end of this month. Stay tuned!</p>
          </div>
        )}

        <div style={{ height: '80px' }} />
      </div>
    </div>
  );
};

export default DrawResults;
