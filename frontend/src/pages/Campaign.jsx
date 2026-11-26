import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import missionService from '../services/missionService';

const sectorColors = {
  'orion-frontier': '#43D9F2',
  'crimson-nebula': '#FF647C',
  'frozen-expanse': '#AAB6D0',
  'rift-territory': '#9A7BFF',
  'void-citadel': '#D66BFF',
};

export default function Campaign() {
  const [sectors, setSectors] = useState([]);
  const [activeSector, setActiveSector] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    missionService.getMissions()
      .then(r => {
        setSectors(r.data);
        if (r.data.length > 0) setActiveSector(r.data[0].id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading sectors...</div>;

  const current = sectors.find(s => s.id === activeSector);
  const color = sectorColors[activeSector] || 'var(--energy-cyan)';

  const statusIcon = (status) => {
    if (status === 'COMPLETED') return '⭐';
    if (status === 'AVAILABLE') return '🔓';
    return '🔒';
  };

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 24 }}>Campaign</h1>

      {/* Sector Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {sectors.map(s => (
          <button key={s.id} onClick={() => setActiveSector(s.id)} style={{
            padding: '10px 20px',
            borderRadius: 'var(--radius-control)',
            background: activeSector === s.id ? sectorColors[s.id] || 'var(--energy-cyan)' : 'var(--space-800)',
            color: activeSector === s.id ? '#070B18' : 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: 13,
            border: '1px solid ' + (activeSector === s.id ? 'transparent' : 'var(--border-subtle)'),
            whiteSpace: 'nowrap',
          }}>{s.name}</button>
        ))}
      </div>

      {/* Mission List */}
      {current && (
        <div>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: 14 }}>{current.description}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {current.missions?.map(m => (
              <div key={m.id} onClick={() => {
                if (m.status === 'AVAILABLE' || m.status === 'COMPLETED') {
                  navigate('/play', { state: { missionId: m.id, missionName: m.name, shipId: null } });
                }
              }} style={{
                background: 'var(--space-800)',
                border: `1px solid ${m.status === 'AVAILABLE' ? color : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-card)',
                padding: 16,
                cursor: m.status !== 'LOCKED' ? 'pointer' : 'default',
                opacity: m.status === 'LOCKED' ? 0.5 : 1,
                transition: 'transform 0.15s',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{statusIcon(m.status)} {m.name}</span>
                  <span style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600,
                    background: m.difficulty === 'EASY' ? 'rgba(85,214,162,0.15)' : m.difficulty === 'MEDIUM' ? 'rgba(255,190,98,0.15)' : m.difficulty === 'HARD' ? 'rgba(255,100,124,0.15)' : 'rgba(214,107,255,0.15)',
                    color: m.difficulty === 'EASY' ? 'var(--success)' : m.difficulty === 'MEDIUM' ? 'var(--warning)' : m.difficulty === 'HARD' ? 'var(--danger)' : 'var(--ion-magenta)',
                  }}>{m.difficulty}</span>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 8 }}>{m.description}</div>
                {m.bestScore != null && (
                  <div style={{ fontSize: 12, color }}>Best: {m.bestScore.toLocaleString()} pts {m.bestStars ? '· ⭐'.repeat(m.bestStars) : ''}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
