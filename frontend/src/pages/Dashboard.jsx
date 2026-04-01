import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trophy, Heart, Star, CreditCard, BarChart3, Zap, Plus, Edit2, Trash2,
  Check, X, Upload, LogOut, ChevronRight, AlertCircle, TrendingUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getProfile, addScore, editScore, deleteScore, updateCharity,
  subscribe, cancelSubscription, getCharities, getWinnings, uploadWinningProof, getLatestDraw
} from '../utils/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState(user);
  const [charities, setCharities] = useState([]);
  const [latestDraw, setLatestDraw] = useState(null);
  const [loading, setLoading] = useState(false);

  // Score form state
  const [scoreForm, setScoreForm] = useState({ value: '', date: new Date().toISOString().split('T')[0] });
  const [editingScore, setEditingScore] = useState(null);
  const [showScoreForm, setShowScoreForm] = useState(false);

  // Subscription modal
  const [showSubModal, setShowSubModal] = useState(false);

  // Charity modal
  const [showCharityModal, setShowCharityModal] = useState(false);
  const [charityPct, setCharityPct] = useState(user?.charityPercentage || 10);
  const [selectedCharity, setSelectedCharity] = useState(user?.charity?._id || null);

  const fetchData = useCallback(async () => {
    try {
      const [profileRes, drawRes] = await Promise.all([getProfile(), getLatestDraw()]);
      setProfile(profileRes.data.user);
      updateUser(profileRes.data.user);
      setLatestDraw(drawRes.data.draw);
    } catch {}
  }, []);

  useEffect(() => {
    fetchData();
    getCharities().then(r => setCharities(r.data.charities || [])).catch(() => {});
  }, []);

  // === SCORES ===
  const handleAddScore = async () => {
    if (!scoreForm.value || scoreForm.value < 1 || scoreForm.value > 45) {
      toast.error('Score must be between 1 and 45');
      return;
    }
    setLoading(true);
    try {
      const { data } = await addScore({ value: Number(scoreForm.value), date: scoreForm.date });
      updateUser({ scores: data.scores });
      setProfile(p => ({ ...p, scores: data.scores }));
      setShowScoreForm(false);
      setScoreForm({ value: '', date: new Date().toISOString().split('T')[0] });
      toast.success('Score added successfully');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to add score');
    } finally { setLoading(false); }
  };

  const handleEditScore = async (scoreId) => {
    setLoading(true);
    try {
      const { data } = await editScore(scoreId, { value: Number(editingScore.value), date: editingScore.date });
      updateUser({ scores: data.scores });
      setProfile(p => ({ ...p, scores: data.scores }));
      setEditingScore(null);
      toast.success('Score updated');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update score');
    } finally { setLoading(false); }
  };

  const handleDeleteScore = async (scoreId) => {
    if (!confirm('Delete this score?')) return;
    try {
      const { data } = await deleteScore(scoreId);
      updateUser({ scores: data.scores });
      setProfile(p => ({ ...p, scores: data.scores }));
      toast.success('Score deleted');
    } catch { toast.error('Failed to delete score'); }
  };

  // === SUBSCRIPTION ===
  const handleSubscribe = async (plan) => {
    setLoading(true);
    try {
      const { data } = await subscribe(plan);
      await fetchData();
      setShowSubModal(false);
      toast.success(data.message);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Subscription failed');
    } finally { setLoading(false); }
  };

  // === CHARITY ===
  const handleUpdateCharity = async () => {
    setLoading(true);
    try {
      const { data } = await updateCharity({ charityId: selectedCharity, charityPercentage: charityPct });
      await fetchData();
      setShowCharityModal(false);
      toast.success('Charity preferences updated');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update charity');
    } finally { setLoading(false); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const scores = profile?.scores || [];
  const winnings = profile?.winnings || { total: 0, history: [] };
  const isSubscribed = profile?.isSubscribed && profile?.subscriptionStatus === 'active';

  // Sidebar nav items
  const navItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'scores', label: 'My Scores', icon: Star },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'charity', label: 'My Charity', icon: Heart },
    { id: 'draws', label: 'Draw Results', icon: Trophy },
    { id: 'winnings', label: 'My Winnings', icon: Zap },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', paddingTop: '72px' }}>
      {/* Sidebar */}
      <aside className="sidebar" style={{ top: '72px', height: 'calc(100vh - 72px)' }}>
        <div style={{ marginBottom: '24px', padding: '16px', borderRadius: '12px', background: 'rgba(74, 222, 128, 0.06)', border: '1px solid rgba(74, 222, 128, 0.12)' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem', color: '#080f0a', marginBottom: '10px' }}>
            {profile?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text)' }}>{profile?.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '2px' }}>{profile?.email}</div>
          <div style={{ marginTop: '8px' }}>
            {isSubscribed ? (
              <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>Active · {profile?.subscriptionPlan}</span>
            ) : (
              <span className="badge badge-red" style={{ fontSize: '0.65rem' }}>Inactive</span>
            )}
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)} className={`sidebar-nav-item ${activeTab === id ? 'active' : ''}`}>
              <Icon size={16} />
              {label}
              {id === 'scores' && <span style={{ marginLeft: 'auto', background: 'rgba(74,222,128,0.15)', color: 'var(--color-primary)', borderRadius: '999px', padding: '1px 8px', fontSize: '0.7rem', fontWeight: 700 }}>{scores.length}/5</span>}
            </button>
          ))}
        </nav>

        <button onClick={handleLogout} className="sidebar-nav-item" style={{ color: '#f87171', marginTop: 'auto' }}>
          <LogOut size={16} />
          Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ marginLeft: '260px', flex: 1, padding: '32px', minWidth: 0 }}>

        {/* ===== OVERVIEW ===== */}
        {activeTab === 'overview' && (
          <div className="animate-fade-in">
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
              Good to see you, <span className="gradient-text">{profile?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>Here's your golf performance at a glance.</p>

            {/* Quick stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
              {[
                { label: 'Subscription', value: isSubscribed ? profile?.subscriptionPlan : 'Inactive', sub: isSubscribed ? `Renews ${new Date(profile?.subscriptionEnd).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}` : 'No active plan', color: isSubscribed ? 'var(--color-primary)' : '#f87171', icon: CreditCard },
                { label: 'Scores Logged', value: `${scores.length}/5`, sub: 'Rolling last 5', color: 'var(--color-accent)', icon: Star },
                { label: 'Total Winnings', value: `£${winnings.total?.toFixed(2) || '0.00'}`, sub: `${winnings.history?.length || 0} draw entries`, color: 'var(--color-gold)', icon: Trophy },
                { label: 'Charity %', value: `${profile?.charityPercentage || 10}%`, sub: profile?.charity?.name || 'No charity selected', color: 'var(--color-primary)', icon: Heart },
              ].map(({ label, value, sub, color, icon: Icon }) => (
                <div key={label} className="stat-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={14} style={{ color }} />
                    </div>
                  </div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color, marginBottom: '4px' }}>{value}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Subscription alert */}
            {!isSubscribed && (
              <div style={{ padding: '20px 24px', borderRadius: '12px', background: 'rgba(251, 191, 36, 0.06)', border: '1px solid rgba(251, 191, 36, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <AlertCircle size={20} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>No active subscription</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Subscribe to enter monthly draws and support charities</div>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setShowSubModal(true)}>
                  Subscribe Now
                </button>
              </div>
            )}

            {/* Latest draw + scores side by side */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              {/* Scores preview */}
              <div className="glass" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontWeight: 700 }}>Recent Scores</h3>
                  <button onClick={() => setActiveTab('scores')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    Manage <ChevronRight size={14} />
                  </button>
                </div>
                {scores.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {scores.slice(0, 3).map((s, i) => (
                      <div key={s._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: i === 0 ? 'var(--gradient-primary)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: i === 0 ? '#080f0a' : 'var(--color-text-muted)' }}>{s.value}</div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>{new Date(s.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                        </div>
                        <div style={{ height: '8px', width: `${(s.value / 45) * 80}px`, maxWidth: '80px', borderRadius: '999px', background: 'var(--gradient-primary)', opacity: 0.6 }} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '32px', color: 'var(--color-text-dim)' }}>
                    <Star size={32} style={{ marginBottom: '8px', opacity: 0.3 }} />
                    <p style={{ fontSize: '0.9rem' }}>No scores yet</p>
                    <button className="btn btn-outline btn-sm" style={{ marginTop: '12px' }} onClick={() => setActiveTab('scores')}>Add First Score</button>
                  </div>
                )}
              </div>

              {/* Latest draw */}
              <div className="glass" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontWeight: 700 }}>Latest Draw</h3>
                  <Link to="/draw-results" style={{ color: 'var(--color-primary)', fontSize: '0.8rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    All Results <ChevronRight size={14} />
                  </Link>
                </div>
                {latestDraw ? (
                  <>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginBottom: '16px' }}>
                      {new Date(latestDraw.drawDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} · {latestDraw.totalParticipants} participants
                    </p>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                      {latestDraw.drawNumbers?.map(n => (
                        <div key={n} className="draw-ball" style={{ width: '44px', height: '44px', fontSize: '0.95rem' }}>{n}</div>
                      ))}
                    </div>
                    {/* User's match result */}
                    {scores.length > 0 && (() => {
                      const drawSet = new Set(latestDraw.drawNumbers);
                      const matched = scores.filter(s => drawSet.has(s.value));
                      return matched.length > 0 ? (
                        <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(74, 222, 128, 0.08)', border: '1px solid rgba(74, 222, 128, 0.2)' }}>
                          <span style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.88rem' }}>🎉 You matched {matched.length} number{matched.length > 1 ? 's' : ''}!</span>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>Matched: {matched.map(s => s.value).join(', ')}</div>
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>No matches this draw. Keep playing!</div>
                      );
                    })()}
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '32px', color: 'var(--color-text-dim)' }}>
                    <Trophy size={32} style={{ marginBottom: '8px', opacity: 0.3 }} />
                    <p style={{ fontSize: '0.9rem' }}>No draws yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===== SCORES ===== */}
        {activeTab === 'scores' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px' }}>My Scores</h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Stableford format · Range: 1–45 · Latest 5 kept</p>
              </div>
              {scores.length < 5 && !showScoreForm && (
                <button id="add-score-btn" className="btn btn-primary" onClick={() => setShowScoreForm(true)}>
                  <Plus size={16} /> Add Score
                </button>
              )}
            </div>

            {/* Add score form */}
            {showScoreForm && (
              <div className="glass" style={{ padding: '24px', marginBottom: '24px', border: '1px solid rgba(74, 222, 128, 0.2)' }}>
                <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>Add New Score</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                  <div>
                    <label className="label">Stableford Points (1–45)</label>
                    <input id="score-value-input" type="number" min="1" max="45" className="input" placeholder="e.g. 32" value={scoreForm.value} onChange={e => setScoreForm(p => ({ ...p, value: e.target.value }))} />
                  </div>
                  <div>
                    <label className="label">Date Played</label>
                    <input id="score-date-input" type="date" className="input" value={scoreForm.date} onChange={e => setScoreForm(p => ({ ...p, date: e.target.value }))} max={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button id="save-score-btn" className="btn btn-primary" onClick={handleAddScore} disabled={loading}>
                      <Check size={16} />
                    </button>
                    <button className="btn btn-ghost" onClick={() => setShowScoreForm(false)}><X size={16} /></button>
                  </div>
                </div>
              </div>
            )}

            {scores.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {scores.map((score, index) => (
                  <div key={score._id} className="glass glass-hover" style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '60px 1fr 1fr auto', gap: '16px', alignItems: 'center' }}>
                    {/* Rank */}
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: index === 0 ? 'var(--gradient-primary)' : 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem', color: index === 0 ? '#080f0a' : 'var(--color-text)' }}>
                      {score.value}
                    </div>

                    {/* Score bar */}
                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginBottom: '4px' }}>
                        {index === 0 ? '🏆 Latest' : `#${index + 1}`}
                      </div>
                      <div className="progress-bar" style={{ width: '100%' }}>
                        <div className="progress-fill" style={{ width: `${(score.value / 45) * 100}%` }} />
                      </div>
                    </div>

                    {/* Date */}
                    {editingScore?._id === score._id ? (
                      <input type="date" className="input" style={{ fontSize: '0.85rem', padding: '8px 12px' }} value={editingScore.date?.split('T')[0] || ''} onChange={e => setEditingScore(p => ({ ...p, date: e.target.value }))} />
                    ) : (
                      <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                        {new Date(score.date).toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' })}
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {editingScore?._id === score._id ? (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={() => handleEditScore(score._id)} disabled={loading}><Check size={14} /></button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditingScore(null)}><X size={14} /></button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditingScore({ ...score, date: new Date(score.date).toISOString() })}><Edit2 size={14} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteScore(score._id)}><Trash2 size={14} /></button>
                        </>
                      )}
                    </div>
                  </div>
                ))}

                {scores.length >= 5 && (
                  <div style={{ padding: '14px 20px', borderRadius: '10px', background: 'rgba(251, 191, 36, 0.06)', border: '1px solid rgba(251, 191, 36, 0.2)', fontSize: '0.85rem', color: 'var(--color-gold)' }}>
                    ⚡ You have 5 scores logged. Adding a new one will replace your oldest score.
                  </div>
                )}

                {scores.length >= 5 && (
                  <button id="add-score-btn-max" className="btn btn-outline" style={{ alignSelf: 'flex-start' }} onClick={() => setShowScoreForm(true)}>
                    <Plus size={16} /> Add Score (Replaces Oldest)
                  </button>
                )}
              </div>
            ) : (
              <div className="glass" style={{ padding: '48px', textAlign: 'center' }}>
                <Star size={48} style={{ color: 'var(--color-text-dim)', marginBottom: '16px', opacity: 0.4 }} />
                <h3 style={{ marginBottom: '8px' }}>No scores yet</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>Add your Stableford scores to participate in monthly draws.</p>
                <button className="btn btn-primary" onClick={() => setShowScoreForm(true)}>
                  <Plus size={16} /> Add Your First Score
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===== SUBSCRIPTION ===== */}
        {activeTab === 'subscription' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '24px' }}>Subscription</h2>

            <div className="glass" style={{ padding: '32px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Status</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: isSubscribed ? 'var(--color-primary)' : '#f87171' }}>
                      {isSubscribed ? 'Active' : 'Inactive'}
                    </span>
                    {isSubscribed && <span className="badge badge-green">{profile?.subscriptionPlan}</span>}
                  </div>
                  {isSubscribed && profile?.subscriptionEnd && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '6px' }}>
                      Renews: {new Date(profile.subscriptionEnd).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </div>
                  )}
                </div>
                <div>
                  {isSubscribed ? (
                    <button className="btn btn-danger" onClick={async () => { if (confirm('Cancel subscription?')) { await cancelSubscription(); await fetchData(); toast.success('Subscription cancelled'); } }}>
                      Cancel Subscription
                    </button>
                  ) : (
                    <button id="subscribe-btn" className="btn btn-primary" onClick={() => setShowSubModal(true)}>
                      Subscribe Now
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Plan cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {[
                { plan: 'monthly', name: 'Monthly', price: '£15', period: '/month', features: ['Monthly draw entry', '5-score management', 'Charity contribution', 'Winner verification'] },
                { plan: 'yearly', name: 'Yearly', price: '£150', period: '/year', features: ['Everything in Monthly', 'Save £30 vs monthly', 'Priority support', 'Early results access'] },
              ].map(({ plan, name, price, period, features }) => (
                <div key={plan} className="glass" style={{ padding: '28px', border: profile?.subscriptionPlan === plan && isSubscribed ? '1px solid var(--color-primary)' : '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px' }}>{price}<span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--color-text-dim)' }}>{period}</span></div>
                  <div style={{ fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '20px' }}>{name} Plan</div>
                  {features.map(f => (
                    <div key={f} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', marginBottom: '8px', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                      <Check size={14} style={{ color: 'var(--color-primary)', marginTop: '1px', flexShrink: 0 }} /> {f}
                    </div>
                  ))}
                  {(!isSubscribed || profile?.subscriptionPlan !== plan) && (
                    <button className="btn btn-primary btn-sm" style={{ marginTop: '20px', width: '100%', justifyContent: 'center' }} onClick={() => handleSubscribe(plan)} disabled={loading}>
                      {isSubscribed ? 'Switch Plan' : 'Choose Plan'}
                    </button>
                  )}
                  {profile?.subscriptionPlan === plan && isSubscribed && (
                    <div className="badge badge-green" style={{ marginTop: '20px', width: '100%', justifyContent: 'center' }}>Current Plan</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== CHARITY ===== */}
        {activeTab === 'charity' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '4px' }}>My Charity</h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Your subscription supports your chosen cause</p>
              </div>
              <button className="btn btn-outline" onClick={() => { setSelectedCharity(profile?.charity?._id || null); setCharityPct(profile?.charityPercentage || 10); setShowCharityModal(true); }}>
                <Edit2 size={14} /> Edit Preferences
              </button>
            </div>

            {/* Current charity */}
            {profile?.charity ? (
              <div className="glass" style={{ padding: '28px', marginBottom: '24px', border: '1px solid rgba(74, 222, 128, 0.2)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                  <img src={profile.charity.logo} alt={profile.charity.name} style={{ width: '64px', height: '64px', borderRadius: '12px', objectFit: 'cover' }} onError={e => { e.target.src = 'https://placehold.co/64x64/1a3a2e/4ade80?text=C'; }} />
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '4px' }}>{profile.charity.name}</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>{profile.charity.description?.slice(0, 100)}...</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-primary)' }}>{profile.charityPercentage}%</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>of subscription</div>
                  </div>
                </div>

                <div style={{ marginTop: '20px', padding: '16px', borderRadius: '10px', background: 'rgba(74, 222, 128, 0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                    <span>Your monthly charity contribution</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      £{((profile.subscriptionPlan === 'yearly' ? 12.5 : 15) * (profile.charityPercentage / 100)).toFixed(2)}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${profile.charityPercentage}%` }} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass" style={{ padding: '48px', textAlign: 'center', marginBottom: '24px' }}>
                <Heart size={48} style={{ color: 'var(--color-text-dim)', marginBottom: '16px', opacity: 0.4 }} />
                <h3 style={{ marginBottom: '8px' }}>No charity selected</h3>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>Choose a charity to start directing your contributions</p>
                <button className="btn btn-primary" onClick={() => setShowCharityModal(true)}>Choose a Charity</button>
              </div>
            )}

            {/* Featured charities */}
            <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>All Charities</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
              {charities.map(c => (
                <div key={c._id} className="charity-card" onClick={() => { setSelectedCharity(c._id); setShowCharityModal(true); }}
                  style={{ border: profile?.charity?._id === c._id ? '1px solid var(--color-primary)' : '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    <img src={c.logo} alt={c.name} style={{ width: '44px', height: '44px', borderRadius: '8px' }} onError={e => { e.target.src = 'https://placehold.co/44x44/1a3a2e/4ade80?text=C'; }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{c.name}</div>
                      <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>{c.category}</span>
                    </div>
                    {profile?.charity?._id === c._id && <Check size={16} style={{ marginLeft: 'auto', color: 'var(--color-primary)' }} />}
                  </div>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>{c.shortDescription || c.description?.slice(0, 80)}...</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== DRAWS ===== */}
        {activeTab === 'draws' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px' }}>Draw Results</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>Your participation in monthly draws</p>

            {latestDraw ? (
              <div className="glass" style={{ padding: '28px', marginBottom: '24px', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
                <div className="badge badge-gold" style={{ marginBottom: '16px' }}>Latest Draw</div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
                  {latestDraw.drawNumbers?.map(n => (
                    <div key={n} className="draw-ball draw-ball-lg"
                      style={{ background: scores.some(s => s.value === n) ? 'var(--gradient-gold)' : 'var(--gradient-primary)', boxShadow: scores.some(s => s.value === n) ? '0 0 20px rgba(251, 191, 36, 0.4)' : 'none' }}>
                      {n}
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  {new Date(latestDraw.drawDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })} · {latestDraw.totalParticipants} players · 
                  Prize Pool: £{latestDraw.prizePool?.total?.toFixed(0) || '—'}
                </p>
                {scores.length > 0 && (() => {
                  const drawSet = new Set(latestDraw.drawNumbers);
                  const matched = scores.filter(s => drawSet.has(s.value));
                  return (
                    <div style={{ marginTop: '16px', padding: '14px', borderRadius: '10px', background: matched.length >= 3 ? 'rgba(74, 222, 128, 0.08)' : 'rgba(255,255,255,0.02)', border: matched.length >= 3 ? '1px solid rgba(74, 222, 128, 0.25)' : '1px solid var(--color-border)' }}>
                      <span style={{ fontWeight: 600, color: matched.length >= 3 ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                        {matched.length >= 5 ? '🏆 Jackpot Winner!' : matched.length >= 4 ? '🥇 4-Number Match!' : matched.length >= 3 ? '🎯 3-Number Match!' : `${matched.length} number${matched.length !== 1 ? 's' : ''} matched`}
                      </span>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="glass" style={{ padding: '48px', textAlign: 'center' }}>
                <Trophy size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                <p style={{ color: 'var(--color-text-muted)' }}>No draws published yet. Stay tuned!</p>
              </div>
            )}

            <Link to="/draw-results" className="btn btn-outline"><Trophy size={16} /> All Draw Results</Link>
          </div>
        )}

        {/* ===== WINNINGS ===== */}
        {activeTab === 'winnings' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '24px' }}>My Winnings</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
              <div className="stat-card">
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Won</div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-gold)' }}>£{winnings.total?.toFixed(2) || '0.00'}</div>
              </div>
              <div className="stat-card">
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Draw Entries</div>
                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{winnings.history?.length || 0}</div>
              </div>
            </div>

            {winnings.history?.length > 0 ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Draw</th>
                      <th>Match</th>
                      <th>Prize</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {winnings.history.map((w) => (
                      <tr key={w._id}>
                        <td style={{ color: 'var(--color-text)' }}>{w.drawId ? 'Monthly Draw' : '—'}</td>
                        <td><span className="badge badge-purple">{w.matchCount}-Match</span></td>
                        <td style={{ fontWeight: 700, color: 'var(--color-gold)' }}>£{w.amount?.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${w.status === 'paid' ? 'badge-green' : w.status === 'approved' ? 'badge-purple' : w.status === 'rejected' ? 'badge-red' : w.status === 'verification' ? 'badge-gold' : 'badge-gray'}`}>
                            {w.status}
                          </span>
                        </td>
                        <td>
                          {w.status === 'pending' && (
                            <button className="btn btn-primary btn-sm" onClick={() => { const url = prompt('Enter proof screenshot URL:'); if (url) uploadWinningProof(w._id, url).then(() => { toast.success('Proof submitted!'); fetchData(); }); }}>
                              <Upload size={14} /> Upload Proof
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="glass" style={{ padding: '48px', textAlign: 'center' }}>
                <Zap size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                <h3 style={{ marginBottom: '8px' }}>No winnings yet</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Participate in monthly draws to win prizes</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Subscription Modal */}
      {showSubModal && (
        <div className="modal-overlay" onClick={() => setShowSubModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowSubModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            <h2 style={{ fontWeight: 800, marginBottom: '8px' }}>Choose a Plan</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>Get access to monthly draws and support your charity</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[{ plan: 'monthly', price: '£15/month', desc: 'Flexible monthly subscription' }, { plan: 'yearly', price: '£150/year', desc: 'Save £30 vs monthly' }].map(({ plan, price, desc }) => (
                <button key={plan} id={`subscribe-${plan}`} className="btn btn-primary" style={{ justifyContent: 'space-between', padding: '20px' }} onClick={() => handleSubscribe(plan)} disabled={loading}>
                  <div style={{ textAlign: 'left' }}><div style={{ fontWeight: 700 }}>{plan.charAt(0).toUpperCase() + plan.slice(1)}</div><div style={{ fontSize: '0.8rem', opacity: 0.8 }}>{desc}</div></div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{price}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Charity Modal */}
      {showCharityModal && (
        <div className="modal-overlay" onClick={() => setShowCharityModal(false)}>
          <div className="modal" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowCharityModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            <h2 style={{ fontWeight: 800, marginBottom: '24px' }}>Select Charity</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '300px', overflowY: 'auto', marginBottom: '20px' }}>
              {charities.map(c => (
                <div key={c._id} onClick={() => setSelectedCharity(c._id)} style={{ padding: '14px 16px', borderRadius: '8px', border: selectedCharity === c._id ? '1px solid var(--color-primary)' : '1px solid var(--color-border)', cursor: 'pointer', background: selectedCharity === c._id ? 'rgba(74, 222, 128, 0.06)' : 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', gap: '12px', transition: 'var(--transition)' }}>
                  <img src={c.logo} alt={c.name} style={{ width: '36px', height: '36px', borderRadius: '8px' }} onError={e => { e.target.src = 'https://placehold.co/36x36/1a3a2e/4ade80?text=C'; }} />
                  <span style={{ fontWeight: 500 }}>{c.name}</span>
                  {selectedCharity === c._id && <Check size={16} style={{ marginLeft: 'auto', color: 'var(--color-primary)' }} />}
                </div>
              ))}
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label className="label">Charity Contribution: <span style={{ color: 'var(--color-primary)' }}>{charityPct}%</span></label>
              <input type="range" min="10" max="100" value={charityPct} onChange={e => setCharityPct(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--color-primary)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-dim)' }}><span>Min 10%</span><span>Max 100%</span></div>
            </div>
            <button id="save-charity-btn" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleUpdateCharity} disabled={loading || !selectedCharity}>
              {loading ? 'Saving...' : 'Save Charity Preferences'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
