import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Trophy, Heart, Star, Users, Zap, ChevronRight, Check } from 'lucide-react';
import { getCharities, getLatestDraw } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const MeshBackground = () => (
  <div className="mesh-bg">
    <div className="mesh-orb mesh-orb-1" />
    <div className="mesh-orb mesh-orb-2" />
    <div className="mesh-orb mesh-orb-3" />
  </div>
);

const CountUp = ({ target, suffix = '' }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const increment = target / 60;
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev >= target) { clearInterval(timer); return target; }
        return Math.min(prev + increment, target);
      });
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{Math.floor(count).toLocaleString()}{suffix}</span>;
};

const Home = () => {
  const { user } = useAuth();
  const [featuredCharities, setFeaturedCharities] = useState([]);
  const [latestDraw, setLatestDraw] = useState(null);

  useEffect(() => {
    getCharities({ featured: true }).then(r => setFeaturedCharities(r.data.charities?.slice(0, 3) || [])).catch(() => {});
    getLatestDraw().then(r => setLatestDraw(r.data.draw)).catch(() => {});
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <MeshBackground />

      {/* ===== HERO ===== */}
      <section className="hero-section" style={{ paddingTop: '72px' }}>
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '900px', margin: '0 auto', padding: '80px 24px' }}>
          {/* Eyebrow */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 20px', borderRadius: '999px', background: 'rgba(74, 222, 128, 0.08)', border: '1px solid rgba(74, 222, 128, 0.2)', marginBottom: '32px', animation: 'fadeIn 0.6s ease-out' }}>
            <Heart size={14} style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Golf that gives back
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '24px', animation: 'fadeIn 0.7s ease-out 0.1s both' }}>
            Play golf.{' '}
            <span className="gradient-text">Win big.</span>
            <br />
            Change lives.
          </h1>

          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'var(--color-text-muted)', maxWidth: '620px', margin: '0 auto 40px', animation: 'fadeIn 0.7s ease-out 0.2s both' }}>
            Subscribe, enter your Stableford scores, and participate in monthly prize draws — 
            while every subscription supports the charity you love.
          </p>

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', animation: 'fadeIn 0.7s ease-out 0.3s both' }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Go to Dashboard <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary btn-lg pulse-glow">
                  Start Playing <ArrowRight size={18} />
                </Link>
                <Link to="/how-it-works" className="btn btn-outline btn-lg">
                  How It Works
                </Link>
              </>
            )}
          </div>

          {/* Social proof */}
          <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', marginTop: '56px', flexWrap: 'wrap', animation: 'fadeIn 0.7s ease-out 0.4s both' }}>
            {[
              { stat: 2847, label: 'Active Players', suffix: '+' },
              { stat: 48500, label: 'Prize Pool This Month', prefix: '£', suffix: '' },
              { stat: 12, label: 'Charities Supported', suffix: '+' },
            ].map(({ stat, label, prefix = '', suffix }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-text)' }}>
                  {prefix}<CountUp target={stat} suffix={suffix} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginTop: '2px' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', color: 'var(--color-text-dim)' }}>
          <span style={{ fontSize: '0.75rem', letterSpacing: '0.1em' }}>SCROLL</span>
          <div style={{ width: '1px', height: '40px', background: 'linear-gradient(to bottom, var(--color-primary), transparent)', animation: 'pulse-glow 2s infinite' }} />
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="section" id="how-it-works" style={{ position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <div className="badge badge-purple" style={{ marginBottom: '16px' }}>Simple Process</div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', marginBottom: '16px' }}>
              From tee to <span className="gradient-text">triumph</span>
            </h2>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: '500px', margin: '0 auto' }}>
              Everything you need to play, give, and win — in four simple steps.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
            {[
              { step: '01', icon: '⛳', title: 'Subscribe', desc: 'Choose your monthly or annual plan. A portion goes straight to your chosen charity.', color: 'var(--color-primary)' },
              { step: '02', icon: '📊', title: 'Log Scores', desc: 'Enter your Stableford scores (1–45). We keep your latest 5 on record.', color: 'var(--color-accent)' },
              { step: '03', icon: '🎯', title: 'Draw Day', desc: 'Monthly draw matches your scores against 5 numbers. 3, 4, or 5 matches wins.', color: 'var(--color-gold)' },
              { step: '04', icon: '🏆', title: 'Win & Give', desc: 'Claim your prize. Your charity contribution supports causes that matter.', color: 'var(--color-primary)' },
            ].map(({ step, icon, title, desc, color }) => (
              <div key={step} className="glass glass-hover" style={{ padding: '32px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: color, letterSpacing: '0.1em', marginBottom: '16px' }}>{step}</div>
                <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>{icon}</div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', color: 'var(--color-text)' }}>{title}</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRIZE POOL ===== */}
      <section className="section" style={{ position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <div className="badge badge-gold" style={{ marginBottom: '16px' }}>Prize Structure</div>
              <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', marginBottom: '20px' }}>
                Real prizes.<br /><span className="gradient-text-gold">Real stakes.</span>
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', lineHeight: 1.8, marginBottom: '32px' }}>
                Every subscription feeds the prize pool. Three match tiers — each with guaranteed payouts. 
                The jackpot rolls over if unclaimed, growing every month.
              </p>
              <Link to="/signup" className="btn btn-primary">
                Join the Draw <ArrowRight size={16} />
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { match: '5 Numbers', prize: '40%', label: 'Jackpot', rollover: true, color: 'var(--color-gold)', gradient: 'var(--gradient-gold)' },
                { match: '4 Numbers', prize: '35%', label: 'Major Prize', rollover: false, color: 'var(--color-primary)', gradient: 'var(--gradient-primary)' },
                { match: '3 Numbers', prize: '25%', label: 'Prize Win', rollover: false, color: 'var(--color-accent)', gradient: 'var(--gradient-accent)' },
              ].map(({ match, prize, label, rollover, color, gradient }) => (
                <div key={match} className="glass" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Trophy size={24} style={{ color: '#080f0a' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>{match}</span>
                      {rollover && <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>Jackpot Rolls</span>}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{label}</div>
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{prize}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== CHARITIES ===== */}
      <section className="section" style={{ position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div className="badge badge-green" style={{ marginBottom: '16px' }}>Charity Partners</div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', marginBottom: '16px' }}>
              Your game, their <span className="gradient-text">future</span>
            </h2>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: '500px', margin: '0 auto' }}>
              Choose from our verified charity partners. Minimum 10% of your subscription goes directly to your chosen cause.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }}>
            {featuredCharities.length > 0 ? featuredCharities.map((charity) => (
              <div key={charity._id} className="charity-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                  <img src={charity.logo} alt={charity.name} style={{ width: '56px', height: '56px', borderRadius: '12px', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-text)' }}>{charity.name}</div>
                    <span className="badge badge-purple" style={{ fontSize: '0.65rem', marginTop: '4px' }}>{charity.category}</span>
                  </div>
                </div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>
                  {charity.shortDescription || charity.description?.slice(0, 100)}...
                </p>
              </div>
            )) : [1, 2, 3].map(i => (
              <div key={i} className="charity-card" style={{ animation: 'pulse 2s infinite' }}>
                <div style={{ height: '120px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }} />
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link to="/charities" className="btn btn-outline">
              View All Charities <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== LATEST DRAW ===== */}
      {latestDraw && (
        <section className="section" style={{ position: 'relative', zIndex: 1 }}>
          <div className="container">
            <div className="glass" style={{ padding: '48px', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
              <div className="badge badge-gold" style={{ marginBottom: '16px' }}>Last Draw Result</div>
              <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>March 2026 Draw Numbers</h2>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px' }}>
                {latestDraw.totalParticipants} participants · {latestDraw.winners?.length || 0} winners
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '32px' }}>
                {latestDraw.drawNumbers?.map((n) => (
                  <div key={n} className="draw-ball draw-ball-lg">{n}</div>
                ))}
              </div>
              <Link to="/draw-results" className="btn btn-primary">
                See Full Results <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ===== PRICING ===== */}
      <section className="section" style={{ position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', marginBottom: '16px' }}>
              Simple, transparent <span className="gradient-text">pricing</span>
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', maxWidth: '700px', margin: '0 auto' }}>
            {[
              {
                name: 'Monthly', price: '£15', period: '/month', savings: null,
                features: ['Full platform access', '5-score rolling entry', 'Monthly draw entry', 'Charity contribution (min 10%)', 'Winner verification access'],
                cta: 'Start Monthly', plan: 'monthly', accent: false,
              },
              {
                name: 'Yearly', price: '£150', period: '/year', savings: 'Save £30',
                features: ['Everything in Monthly', 'Priority draw entry', 'Annual member badge', 'Early draw results', 'Dedicated support'],
                cta: 'Start Yearly', plan: 'yearly', accent: true,
              },
            ].map(({ name, price, period, savings, features, cta, plan, accent }) => (
              <div key={name} className="glass" style={{
                padding: '36px', position: 'relative',
                border: accent ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                boxShadow: accent ? 'var(--shadow-glow)' : 'none'
              }}>
                {accent && (
                  <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: 'var(--gradient-primary)', color: '#080f0a', padding: '4px 16px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700 }}>
                    MOST POPULAR
                  </div>
                )}
                {savings && <div className="badge badge-gold" style={{ marginBottom: '16px' }}>{savings}</div>}
                <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '8px' }}>{name}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '3rem', fontWeight: 800, color: accent ? 'var(--color-primary)' : 'var(--color-text)' }}>{price}</span>
                  <span style={{ color: 'var(--color-text-dim)' }}>{period}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '32px' }}>
                  {features.map(f => (
                    <div key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                      <Check size={14} style={{ color: 'var(--color-primary)', marginTop: '2px', flexShrink: 0 }} />
                      {f}
                    </div>
                  ))}
                </div>
                <Link to={user ? '/dashboard' : '/signup'} className={`btn ${accent ? 'btn-primary' : 'btn-outline'}`} style={{ width: '100%', justifyContent: 'center' }}>
                  {cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section style={{ padding: '80px 0', position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{
            padding: '56px 48px', borderRadius: '24px', textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%)',
            border: '1px solid rgba(74, 222, 128, 0.2)',
          }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', marginBottom: '16px' }}>
              Ready to make every round matter?
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '32px', maxWidth: '500px', margin: '0 auto 32px' }}>
              Join thousands of golfers who play with purpose. Your next round could change someone's life.
            </p>
            <Link to="/signup" className="btn btn-primary btn-lg pulse-glow">
              Join Golf For Good Today <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--color-border)', padding: '40px 0', position: 'relative', zIndex: 1 }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ color: 'var(--color-text-dim)', fontSize: '0.85rem' }}>
            © 2026 GolfForGood. Built with ❤️ by Digital Heroes.
          </div>
          <div style={{ display: 'flex', gap: '24px' }}>
            {['Charities', 'Draw Results', 'Privacy', 'Terms'].map(item => (
              <span key={item} style={{ color: 'var(--color-text-dim)', fontSize: '0.85rem', cursor: 'pointer' }}>{item}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
