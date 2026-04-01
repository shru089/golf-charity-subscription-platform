import { useState, useEffect } from 'react';
import { Search, ExternalLink, Heart } from 'lucide-react';
import { getCharities } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const CATEGORIES = ['all', 'health', 'education', 'environment', 'sports', 'community', 'animals', 'other'];

const Charities = () => {
  const { user } = useAuth();
  const [charities, setCharities] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (category !== 'all') params.category = category;
        const { data } = await getCharities(params);
        setCharities(data.charities || []);
      } catch {}
      setLoading(false);
    };
    const t = setTimeout(fetch, 300);
    return () => clearTimeout(t);
  }, [search, category]);

  const featured = charities.filter(c => c.isFeatured);
  const rest = charities.filter(c => !c.isFeatured);

  return (
    <div style={{ paddingTop: '96px', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <div className="badge badge-green" style={{ marginBottom: '16px' }}>Our Partners</div>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, marginBottom: '16px' }}>
            Causes we <span className="gradient-text">champion</span>
          </h1>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: '550px', margin: '0 auto', fontSize: '1rem' }}>
            Every subscription, every subscription supports real people through verified UK and global charities. 
            Choose where your contribution goes.
          </p>
        </div>

        {/* Search + filter */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '40px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
            <input id="charity-search" className="input" placeholder="Search charities..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '40px' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button key={cat} id={`filter-${cat}`} onClick={() => setCategory(cat)} style={{
                padding: '8px 16px', borderRadius: '999px', border: 'none', cursor: 'pointer',
                fontSize: '0.82rem', fontWeight: 600, textTransform: 'capitalize',
                background: category === cat ? 'var(--gradient-primary)' : 'rgba(255,255,255,0.05)',
                color: category === cat ? '#080f0a' : 'var(--color-text-muted)',
                transition: 'var(--transition)',
              }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
            <div className="spinner" />
          </div>
        ) : (
          <>
            {/* Featured */}
            {featured.length > 0 && (category === 'all' || featured.some(c => c.category === category)) && (
              <div style={{ marginBottom: '48px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                  <div className="badge badge-gold">⭐ Featured</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
                  {featured.map(c => (
                    <CharityCard key={c._id} charity={c} large />
                  ))}
                </div>
              </div>
            )}

            {/* All charities */}
            {rest.length > 0 && (
              <div>
                {featured.length > 0 && <h2 style={{ fontWeight: 700, marginBottom: '20px', color: 'var(--color-text-muted)', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>All Charities</h2>}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                  {rest.map(c => <CharityCard key={c._id} charity={c} />)}
                </div>
              </div>
            )}

            {charities.length === 0 && (
              <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--color-text-muted)' }}>
                <Heart size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                <p>No charities found matching your search.</p>
              </div>
            )}
          </>
        )}

        {/* CTA */}
        {!user && (
          <div style={{ marginTop: '64px', padding: '48px', borderRadius: '24px', textAlign: 'center', background: 'linear-gradient(135deg, rgba(74, 222, 128, 0.06), rgba(124, 58, 237, 0.06))', border: '1px solid rgba(74, 222, 128, 0.15)' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '12px' }}>Ready to give back?</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>Subscribe to GolfForGood and start directing your contributions today.</p>
            <Link to="/signup" className="btn btn-primary btn-lg">Join Now</Link>
          </div>
        )}

        <div style={{ height: '80px' }} />
      </div>
    </div>
  );
};

const CharityCard = ({ charity, large }) => (
  <div className="charity-card" style={{ padding: large ? '32px' : '24px' }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
      <img src={charity.logo} alt={charity.name}
        style={{ width: large ? '64px' : '48px', height: large ? '64px' : '48px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }}
        onError={e => { e.target.src = 'https://placehold.co/64x64/1a3a2e/4ade80?text=C'; }}
      />
      <div style={{ flex: 1 }}>
        <h3 style={{ fontSize: large ? '1.2rem' : '1rem', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text)' }}>{charity.name}</h3>
        <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>{charity.category}</span>
      </div>
    </div>

    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', lineHeight: 1.7, marginBottom: '16px' }}>
      {charity.shortDescription || charity.description?.slice(0, large ? 150 : 100)}...
    </p>

    {charity.events?.length > 0 && (
      <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(74, 222, 128, 0.04)', border: '1px solid rgba(74, 222, 128, 0.1)', marginBottom: '16px' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)', marginBottom: '4px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Upcoming Events</div>
        {charity.events.slice(0, 1).map((e, i) => (
          <div key={i} style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
            ⛳ {e.title} · {new Date(e.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
          </div>
        ))}
      </div>
    )}

    {charity.website && (
      <a href={charity.website} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex' }}>
        <ExternalLink size={12} /> Visit Website
      </a>
    )}
  </div>
);

export default Charities;
