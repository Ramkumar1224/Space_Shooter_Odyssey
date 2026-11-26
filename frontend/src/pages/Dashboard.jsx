import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import playerService from '../services/playerService';
import walletService from '../services/walletService';

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    playerService.getProfile().then(r => setProfile(r.data)).catch(() => {});
    walletService.getBalance().then(r => setWallet(r.data)).catch(() => {});
  }, []);

  const card = (title, value, color = 'var(--energy-cyan)') => (
    <div style={{ background: 'var(--space-800)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', padding: 20 }}>
      <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>{title}</div>
      <div style={{ color, fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{value ?? '—'}</div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 4 }}>Welcome, {user?.displayName || 'Pilot'}</h1>
        <p style={{ color: 'var(--text-muted)' }}>Your mission awaits.</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        {card('Level', profile?.playerLevel)}
        {card('XP', profile?.xpTotal?.toLocaleString())}
        {card('Credits', wallet?.credits != null ? Number(wallet.credits).toLocaleString() : '—', 'var(--warning)')}
        {card('Energy Cores', wallet?.energyCores != null ? Number(wallet.energyCores).toLocaleString() : '—', 'var(--plasma-violet)')}
        {card('Missions Done', profile?.missionsCompleted)}
        {card('Best Score', profile?.bestScore?.toLocaleString())}
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        <Link to="/play" style={{ textDecoration: 'none' }}>
          <div style={{ background: 'linear-gradient(135deg, var(--nebula-blue), var(--energy-cyan))', borderRadius: 'var(--radius-card)', padding: 28, textAlign: 'center', color: '#fff' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>▶</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>PLAY NOW</div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>Jump into battle</div>
          </div>
        </Link>

        <Link to="/campaign" style={{ textDecoration: 'none' }}>
          <div style={{ background: 'var(--space-800)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', padding: 28, textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🗺️</div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Campaign</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>5 sectors · 50 missions</div>
          </div>
        </Link>

        <Link to="/hangar" style={{ textDecoration: 'none' }}>
          <div style={{ background: 'var(--space-800)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', padding: 28, textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🚀</div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Hangar</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Ships & upgrades</div>
          </div>
        </Link>

        <div style={{ background: 'var(--space-800)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-card)', padding: 28, textAlign: 'center', opacity: 0.5 }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🏆</div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Leaderboard</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Coming soon</div>
        </div>
      </div>
    </div>
  );
}
