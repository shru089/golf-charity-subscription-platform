import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import { signup as signupAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Signup = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const passwordStrength = () => {
    const p = form.password;
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await signupAPI({ name: form.name.trim(), email: form.email, password: form.password });
      login(data.user, data.token);
      toast.success('Account created! Welcome aboard 🎉');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Signup failed. Please try again.';
      toast.error(msg);
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordStrength();
  const strengthColors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#22c55e'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', paddingTop: '96px', position: 'relative' }}>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: 'var(--color-primary)', filter: 'blur(120px)', opacity: 0.05, top: '-100px', right: '-100px' }} />
      </div>

      <div style={{ width: '100%', maxWidth: '480px', position: 'relative', animation: 'fadeIn 0.5s ease-out' }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '24px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>⛳</div>
            <span style={{ fontWeight: 800, fontSize: '1.3rem', color: 'var(--color-text)' }}>Golf<span className="gradient-text">For</span>Good</span>
          </Link>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>Create your account</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Join thousands of golfers making a difference</p>
        </div>

        <div className="glass" style={{ padding: '36px' }}>
          {errors.general && (
            <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', fontSize: '0.88rem', marginBottom: '20px' }}>
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label className="label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
                <input id="signup-name" type="text" className={`input ${errors.name ? 'input-error' : ''}`} style={{ paddingLeft: '40px' }} placeholder="James Wilson" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} autoComplete="name" />
              </div>
              {errors.name && <div style={{ color: '#f87171', fontSize: '0.8rem', marginTop: '4px' }}>{errors.name}</div>}
            </div>

            <div>
              <label className="label">Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
                <input id="signup-email" type="email" className={`input ${errors.email ? 'input-error' : ''}`} style={{ paddingLeft: '40px' }} placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} autoComplete="email" />
              </div>
              {errors.email && <div style={{ color: '#f87171', fontSize: '0.8rem', marginTop: '4px' }}>{errors.email}</div>}
            </div>

            <div>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
                <input id="signup-password" type={showPwd ? 'text' : 'password'} className={`input ${errors.password ? 'input-error' : ''}`} style={{ paddingLeft: '40px', paddingRight: '40px' }} placeholder="At least 6 characters" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPwd(p => !p)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--color-text-dim)', cursor: 'pointer' }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.password && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} style={{ flex: 1, height: '3px', borderRadius: '999px', background: i <= strength ? strengthColors[strength] : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
                    ))}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: strengthColors[strength] }}>{strengthLabels[strength]}</div>
                </div>
              )}
              {errors.password && <div style={{ color: '#f87171', fontSize: '0.8rem', marginTop: '4px' }}>{errors.password}</div>}
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-dim)' }} />
                <input id="signup-confirm-password" type={showPwd ? 'text' : 'password'} className={`input ${errors.confirmPassword ? 'input-error' : ''}`} style={{ paddingLeft: '40px' }} placeholder="Repeat password" value={form.confirmPassword} onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))} autoComplete="new-password" />
                {form.confirmPassword && form.password === form.confirmPassword && (
                  <Check size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-primary)' }} />
                )}
              </div>
              {errors.confirmPassword && <div style={{ color: '#f87171', fontSize: '0.8rem', marginTop: '4px' }}>{errors.confirmPassword}</div>}
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-dim)', lineHeight: 1.6 }}>
              By creating an account, you agree to our Terms of Service and Privacy Policy. Your subscription includes a minimum 10% charity contribution.
            </p>

            <button id="signup-submit" type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
              {loading ? <><div className="spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }} />Creating account...</> : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
