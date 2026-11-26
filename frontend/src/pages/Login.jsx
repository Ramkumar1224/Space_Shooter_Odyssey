import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GAME_NAME } from '../config/game';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 20%, #121B35 0%, #070B18 70%)' }}>
      <div style={{ background: 'var(--space-800)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', padding: 40, width: '100%', maxWidth: 420 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--energy-cyan)', fontSize: 22, textAlign: 'center', marginBottom: 8 }}>{GAME_NAME}</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14, marginBottom: 32 }}>Sign in to continue your mission</p>

        {error && <div style={{ background: 'rgba(255,100,124,0.1)', border: '1px solid var(--danger)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: 'var(--danger)', fontSize: 13 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: 13, marginBottom: 6 }}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
            style={{ width: '100%', padding: '10px 14px', background: 'var(--space-900)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-control)', color: 'var(--text-primary)', fontSize: 14, marginBottom: 16 }} />

          <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: 13, marginBottom: 6 }}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
            style={{ width: '100%', padding: '10px 14px', background: 'var(--space-900)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-control)', color: 'var(--text-primary)', fontSize: 14, marginBottom: 24 }} />

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '12px', background: 'var(--energy-cyan)', color: '#070B18', fontWeight: 700, fontSize: 15, borderRadius: 'var(--radius-control)', opacity: loading ? 0.6 : 1
          }}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: 13 }}>
          No account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}
