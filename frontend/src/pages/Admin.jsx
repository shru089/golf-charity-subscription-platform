import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Users, Trophy, Heart, BarChart3, Zap, ChevronRight, Check, X, Edit2,
  Play, Shield, Eye, RefreshCw, Trash2, Star, Search, Filter, DollarSign
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getAdminStats, getAdminUsers, getAdminWinners,
  getCharities, createCharity, updateCharityAdmin, deleteCharityAdmin,
  simulateDraw, publishDraw, getSimulations, getDrawResults,
  verifyWinner, markWinnerPaid
} from '../utils/api';
import toast from 'react-hot-toast';

const Admin = () => {
  const { user, isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [charities, setCharities] = useState([]);
  const [winners, setWinners] = useState([]);
  const [draws, setDraws] = useState([]);
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  // Charity form
  const [showCharityForm, setShowCharityForm] = useState(false);
  const [charityForm, setCharityForm] = useState({ name: '', description: '', shortDescription: '', category: 'sports', logo: '', website: '' });
  const [editingCharity, setEditingCharity] = useState(null);

  // Draw config
  const [drawConfig, setDrawConfig] = useState({ drawType: 'random', month: new Date().getMonth() + 1, year: new Date().getFullYear() });

  const fetchStats = useCallback(async () => {
    try { const { data } = await getAdminStats(); setStats(data); } catch {}
  }, []);

  const fetchUsers = useCallback(async (search = '') => {
    try { const { data } = await getAdminUsers({ search }); setUsers(data.users || []); } catch {}
  }, []);

  const fetchCharities = useCallback(async () => {
    try { const { data } = await getCharities(); setCharities(data.charities || []); } catch {}
  }, []);

  const fetchWinners = useCallback(async () => {
    try { const { data } = await getAdminWinners(); setWinners(data.winners || []); } catch {}
  }, []);

  const fetchDraws = useCallback(async () => {
    try {
      const [drawRes, simRes] = await Promise.all([getDrawResults(), getSimulations()]);
      setDraws(drawRes.data.draws || []);
      setSimulations(simRes.data.simulations || []);
    } catch {}
  }, []);

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchCharities();
    fetchWinners();
    fetchDraws();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchUsers(userSearch), 400);
    return () => clearTimeout(t);
  }, [userSearch]);

  // === DRAW ===
  const handleSimulate = async () => {
    setLoading(true);
    try {
      const { data } = await simulateDraw(drawConfig);
      toast.success(`Draw simulated! ${data.summary.winnerCounts.fiveMatch} jackpot, ${data.summary.winnerCounts.fourMatch} 4-match, ${data.summary.winnerCounts.threeMatch} 3-match winners`);
      await fetchDraws();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Simulation failed');
    } finally { setLoading(false); }
  };

  const handlePublish = async (drawId) => {
    if (!confirm('Publish this draw? This cannot be undone.')) return;
    setLoading(true);
    try {
      await publishDraw(drawId);
      toast.success('Draw published! Winners have been notified.');
      await fetchDraws();
      await fetchWinners();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Publish failed');
    } finally { setLoading(false); }
  };

  // === CHARITY ===
  const handleCreateCharity = async () => {
    setLoading(true);
    try {
      if (editingCharity) {
        await updateCharityAdmin(editingCharity._id, charityForm);
        toast.success('Charity updated');
      } else {
        await createCharity(charityForm);
        toast.success('Charity created');
      }
      await fetchCharities();
      setShowCharityForm(false);
      setEditingCharity(null);
      setCharityForm({ name: '', description: '', shortDescription: '', category: 'sports', logo: '', website: '' });
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save charity');
    } finally { setLoading(false); }
  };

  const handleDeleteCharity = async (id) => {
    if (!confirm('Deactivate this charity?')) return;
    try { await deleteCharityAdmin(id); toast.success('Charity deactivated'); await fetchCharities(); } catch { toast.error('Failed to delete charity'); }
  };

  // === WINNER VERIFICATION ===
  const handleVerify = async (drawId, winnerId, action) => {
    try {
      await verifyWinner(drawId, winnerId, action);
      toast.success(`Winner ${action}d`);
      await fetchWinners();
    } catch { toast.error('Verification failed'); }
  };

  const handleMarkPaid = async (drawId, winnerId) => {
    try {
      await markWinnerPaid(drawId, winnerId);
      toast.success('Marked as paid');
      await fetchWinners();
    } catch { toast.error('Failed to mark as paid'); }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'draws', label: 'Draw Engine', icon: Zap },
    { id: 'charities', label: 'Charities', icon: Heart },
    { id: 'winners', label: 'Winners', icon: Trophy },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', paddingTop: '72px' }}>
      {/* Admin Sidebar */}
      <aside className="sidebar" style={{ top: '72px', height: 'calc(100vh - 72px)', background: 'rgba(10, 15, 25, 0.95)', borderRight: '1px solid rgba(167, 139, 250, 0.15)' }}>
        <div style={{ marginBottom: '20px', padding: '16px', borderRadius: '12px', background: 'rgba(167, 139, 250, 0.06)', border: '1px solid rgba(167, 139, 250, 0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Shield size={18} style={{ color: 'var(--color-accent)' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text)' }}>Admin Panel</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--color-text-dim)' }}>{user?.name}</div>
            </div>
          </div>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)} className={`sidebar-nav-item ${activeTab === id ? 'active' : ''}`} style={activeTab === id ? { color: 'var(--color-accent)', background: 'rgba(167, 139, 250, 0.1)', borderColor: 'rgba(167, 139, 250, 0.2)' } : {}}>
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main style={{ marginLeft: '260px', flex: 1, padding: '32px', minWidth: 0 }}>

        {/* ===== OVERVIEW ===== */}
        {activeTab === 'overview' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
              <div>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '4px' }}>
                  Admin <span className="gradient-text-accent">Dashboard</span>
                </h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Platform overview and analytics</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => { fetchStats(); fetchUsers(); fetchWinners(); toast.success('Refreshed'); }}>
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {stats ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                  {[
                    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'var(--color-accent)' },
                    { label: 'Active Subscribers', value: stats.activeSubscribers, icon: Star, color: 'var(--color-primary)' },
                    { label: 'Monthly Subs', value: stats.monthlySubscribers, icon: CreditCard_icon, color: 'var(--color-primary)' },
                    { label: 'Yearly Subs', value: stats.yearlySubscribers, icon: CreditCard_icon, color: 'var(--color-accent)' },
                    { label: 'Total Draws', value: stats.totalDraws, icon: Trophy, color: 'var(--color-gold)' },
                    { label: 'Prize Distributed', value: `£${stats.totalPrizePool}`, icon: DollarSign, color: 'var(--color-gold)' },
                    { label: 'Charity Total', value: `£${stats.totalCharityContributions}`, icon: Heart, color: '#f87171' },
                    { label: 'Pending Verif.', value: stats.pendingVerifications, icon: Eye, color: '#fb923c' },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="stat-card">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon size={13} style={{ color }} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
                      </div>
                      <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{value}</div>
                    </div>
                  ))}
                </div>

                {/* Quick actions */}
                <div className="glass" style={{ padding: '24px' }}>
                  <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>Quick Actions</h3>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" onClick={() => setActiveTab('draws')}><Zap size={14} /> Run Draw</button>
                    <button className="btn btn-outline" onClick={() => setActiveTab('winners')}><Trophy size={14} /> Verify Winners</button>
                    <button className="btn btn-ghost" onClick={() => setActiveTab('charities')}><Heart size={14} /> Manage Charities</button>
                    <button className="btn btn-ghost" onClick={() => setActiveTab('users')}><Users size={14} /> View Users</button>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px' }}>
                <div className="spinner" />
              </div>
            )}
          </div>
        )}

        {/* ===== USERS ===== */}
        {activeTab === 'users' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>User Management</h2>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
                <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search users..." className="input" style={{ paddingLeft: '38px', width: '280px', padding: '10px 10px 10px 38px' }} />
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Plan</th>
                    <th>Status</th>
                    <th>Scores</th>
                    <th>Charity</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', color: '#080f0a', flexShrink: 0 }}>
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.9rem' }}>{u.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{u.subscriptionPlan ? <span className="badge badge-purple">{u.subscriptionPlan}</span> : <span style={{ color: 'var(--color-text-dim)', fontSize: '0.85rem' }}>—</span>}</td>
                      <td><span className={`badge ${u.subscriptionStatus === 'active' ? 'badge-green' : 'badge-red'}`}>{u.subscriptionStatus || 'inactive'}</span></td>
                      <td><span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{u.scores?.length || 0}/5</span></td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{u.charity?.name || '—'}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>{new Date(u.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== DRAW ENGINE ===== */}
        {activeTab === 'draws' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '24px' }}>Draw Engine</h2>

            {/* Draw Config */}
            <div className="glass" style={{ padding: '28px', marginBottom: '24px', border: '1px solid rgba(251, 191, 36, 0.15)' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Zap size={18} style={{ color: 'var(--color-gold)' }} />
                Configure Draw
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                <div>
                  <label className="label">Draw Type</label>
                  <select className="input" value={drawConfig.drawType} onChange={e => setDrawConfig(p => ({ ...p, drawType: e.target.value }))}>
                    <option value="random">Random</option>
                    <option value="algorithmic">Algorithmic</option>
                  </select>
                </div>
                <div>
                  <label className="label">Month</label>
                  <select className="input" value={drawConfig.month} onChange={e => setDrawConfig(p => ({ ...p, month: Number(e.target.value) }))}>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Year</label>
                  <input type="number" className="input" value={drawConfig.year} onChange={e => setDrawConfig(p => ({ ...p, year: Number(e.target.value) }))} min="2026" max="2030" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button id="simulate-draw-btn" className="btn btn-primary" onClick={handleSimulate} disabled={loading}>
                  <Play size={14} /> {loading ? 'Running...' : 'Run Simulation'}
                </button>
                <div style={{ padding: '10px 16px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)', fontSize: '0.82rem', color: 'var(--color-text-dim)' }}>
                  Simulation runs the draw logic without publishing. Review, then publish.
                </div>
              </div>
            </div>

            {/* Simulations list */}
            {simulations.length > 0 && (
              <div style={{ marginBottom: '32px' }}>
                <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>Simulations (Unpublished)</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {simulations.map(sim => (
                    <div key={sim._id} className="glass" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginBottom: '8px' }}>
                          {new Date(sim.drawDate).toLocaleDateString('en-GB')} · {sim.drawType} · {sim.totalParticipants} participants
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {sim.drawNumbers?.map(n => (
                            <div key={n} className="draw-ball" style={{ width: '40px', height: '40px', fontSize: '0.9rem' }}>{n}</div>
                          ))}
                        </div>
                        <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          Winners: {sim.winners?.filter(w => w.matchCount === 5).length} 5-match · {sim.winners?.filter(w => w.matchCount === 4).length} 4-match · {sim.winners?.filter(w => w.matchCount === 3).length} 3-match
                        </div>
                      </div>
                      <button id={`publish-draw-${sim._id}`} className="btn btn-primary" onClick={() => handlePublish(sim._id)} disabled={loading}>
                        <Check size={14} /> Publish Draw
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Published draws */}
            <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>Published Draws</h3>
            {draws.length > 0 ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Date</th><th>Numbers</th><th>Type</th><th>Participants</th><th>Prize Pool</th><th>Winners</th></tr>
                  </thead>
                  <tbody>
                    {draws.map(d => (
                      <tr key={d._id}>
                        <td>{new Date(d.drawDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            {d.drawNumbers?.map(n => <span key={n} style={{ background: 'rgba(74,222,128,0.1)', color: 'var(--color-primary)', borderRadius: '4px', padding: '2px 6px', fontSize: '0.8rem', fontWeight: 700 }}>{n}</span>)}
                          </div>
                        </td>
                        <td><span className="badge badge-gray">{d.drawType}</span></td>
                        <td>{d.totalParticipants}</td>
                        <td style={{ fontWeight: 600, color: 'var(--color-gold)' }}>£{d.prizePool?.total?.toFixed(0) || '0'}</td>
                        <td>{d.winners?.length || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="glass" style={{ padding: '48px', textAlign: 'center' }}>
                <Trophy size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                <p style={{ color: 'var(--color-text-muted)' }}>No published draws yet. Run a simulation to get started.</p>
              </div>
            )}
          </div>
        )}

        {/* ===== CHARITIES ===== */}
        {activeTab === 'charities' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Charity Management</h2>
              <button id="add-charity-btn" className="btn btn-primary" onClick={() => { setEditingCharity(null); setCharityForm({ name: '', description: '', shortDescription: '', category: 'sports', logo: '', website: '' }); setShowCharityForm(true); }}>
                + Add Charity
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {charities.map(c => (
                <div key={c._id} className="glass" style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    <img src={c.logo} alt={c.name} style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover' }} onError={e => { e.target.src = 'https://placehold.co/44x44/1a3a2e/4ade80?text=C'; }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700 }}>{c.name}</div>
                      <span className="badge badge-purple" style={{ fontSize: '0.65rem', marginTop: '2px' }}>{c.category}</span>
                    </div>
                    {c.isFeatured && <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>Featured</span>}
                  </div>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem', marginBottom: '16px', lineHeight: 1.6 }}>
                    {c.shortDescription || c.description?.slice(0, 80)}...
                  </p>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setEditingCharity(c); setCharityForm({ name: c.name, description: c.description, shortDescription: c.shortDescription || '', category: c.category, logo: c.logo || '', website: c.website || '' }); setShowCharityForm(true); }}>
                      <Edit2 size={12} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCharity(c._id)}>
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== WINNERS ===== */}
        {activeTab === 'winners' && (
          <div className="animate-fade-in">
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '24px' }}>Winner Management</h2>

            {winners.length > 0 ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Winner</th><th>Draw Date</th><th>Match</th><th>Prize</th><th>Status</th><th>Proof</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {winners.map((w, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600, color: 'var(--color-text)' }}>{w.userName}</td>
                        <td style={{ fontSize: '0.85rem' }}>{new Date(w.drawDate).toLocaleDateString('en-GB')}</td>
                        <td><span className="badge badge-gold">{w.matchCount}-Match</span></td>
                        <td style={{ fontWeight: 700, color: 'var(--color-gold)' }}>£{w.prizeAmount?.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${w.status === 'paid' ? 'badge-green' : w.status === 'approved' ? 'badge-purple' : w.status === 'rejected' ? 'badge-red' : w.status === 'verification' ? 'badge-gold' : 'badge-gray'}`}>
                            {w.status}
                          </span>
                        </td>
                        <td>
                          {w.proofUrl ? (
                            <a href={w.proofUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><Eye size={12} /> View</a>
                          ) : (
                            <span style={{ color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>None</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {w.status === 'verification' && (
                              <>
                                <button id={`approve-winner-${i}`} className="btn btn-primary btn-sm" onClick={() => handleVerify(w.drawId, w._id, 'approve')}><Check size={12} /></button>
                                <button className="btn btn-danger btn-sm" onClick={() => handleVerify(w.drawId, w._id, 'reject')}><X size={12} /></button>
                              </>
                            )}
                            {w.status === 'approved' && (
                              <button id={`pay-winner-${i}`} className="btn btn-primary btn-sm" onClick={() => handleMarkPaid(w.drawId, w._id)}>
                                <DollarSign size={12} /> Pay
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="glass" style={{ padding: '48px', textAlign: 'center' }}>
                <Trophy size={40} style={{ opacity: 0.3, marginBottom: '12px' }} />
                <p style={{ color: 'var(--color-text-muted)' }}>No winners yet</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Charity Form Modal */}
      {showCharityForm && (
        <div className="modal-overlay" onClick={() => setShowCharityForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowCharityForm(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            <h2 style={{ fontWeight: 800, marginBottom: '24px' }}>{editingCharity ? 'Edit Charity' : 'Add Charity'}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { key: 'name', label: 'Charity Name*', type: 'text', placeholder: 'Golf for Good' },
                { key: 'shortDescription', label: 'Short Description', type: 'text', placeholder: 'One-line summary' },
                { key: 'logo', label: 'Logo URL', type: 'url', placeholder: 'https://...' },
                { key: 'website', label: 'Website', type: 'url', placeholder: 'https://...' },
              ].map(({ key, label, type, placeholder }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <input id={`charity-${key}`} type={type} className="input" placeholder={placeholder} value={charityForm[key]} onChange={e => setCharityForm(p => ({ ...p, [key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label className="label">Category</label>
                <select id="charity-category" className="input" value={charityForm.category} onChange={e => setCharityForm(p => ({ ...p, category: e.target.value }))}>
                  {['health', 'education', 'environment', 'sports', 'community', 'animals', 'other'].map(c => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Description*</label>
                <textarea id="charity-description" className="input" placeholder="Full description of the charity..." value={charityForm.description} onChange={e => setCharityForm(p => ({ ...p, description: e.target.value }))} rows={3} style={{ resize: 'vertical' }} />
              </div>
              <button id="save-charity-form-btn" className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={handleCreateCharity} disabled={loading || !charityForm.name || !charityForm.description}>
                {loading ? 'Saving...' : editingCharity ? 'Update Charity' : 'Create Charity'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Hack for icon import in grid
const CreditCard_icon = ({ size, style }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={style}><rect width="22" height="16" x="1" y="4" rx="2" ry="2"/><path d="M1 10h22"/></svg>;

export default Admin;
