import { useState, useEffect } from 'react';
import shipService from '../services/shipService';

export default function Hangar() {
  const [ships, setShips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    shipService.getShips()
      .then(r => setShips(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSelect = async (id) => {
    try {
      await shipService.selectShip(id);
      setMsg('Ship selected!');
      load();
    } catch (e) { setMsg(e.response?.data?.message || 'Failed'); }
  };

  const handleUnlock = async (id) => {
    try {
      await shipService.unlockShip(id);
      setMsg('Ship unlocked!');
      load();
    } catch (e) { setMsg(e.response?.data?.message || 'Not enough credits'); }
  };

  const parseStat = (json, key) => {
    try { return JSON.parse(json)[key] || 0; } catch { return 0; }
  };

  const bar = (label, value, max = 20, color = 'var(--energy-cyan)') => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 60 }}>{label}</span>
      <div style={{ flex: 1, height: 6, background: 'var(--space-700)', borderRadius: 3 }}>
        <div style={{ height: '100%', width: `${Math.min((value / max) * 100, 100)}%`, background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 11, color: 'var(--text-secondary)', width: 24, textAlign: 'right' }}>{value}</span>
    </div>
  );

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading ships...</div>;

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 24 }}>Ship Hangar</h1>
      {msg && <div style={{ background: 'rgba(67,217,242,0.1)', border: '1px solid var(--energy-cyan)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: 'var(--energy-cyan)', fontSize: 13 }}>{msg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {ships.map(s => (
          <div key={s.id} style={{
            background: 'var(--space-800)',
            border: `2px solid ${s.selected ? 'var(--energy-cyan)' : 'var(--border-subtle)'}`,
            borderRadius: 'var(--radius-card)',
            padding: 20,
            position: 'relative',
          }}>
            {s.selected && <div style={{ position: 'absolute', top: 10, right: 10, fontSize: 11, background: 'var(--energy-cyan)', color: '#070B18', padding: '2px 8px', borderRadius: 20, fontWeight: 700 }}>SELECTED</div>}

            <div style={{ fontSize: 20, marginBottom: 4 }}>🚀</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{s.name}</h3>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>{s.classType} Class</div>

            {bar('Damage', parseStat(s.baseStats, 'weaponDamage'))}
            {bar('Speed', parseStat(s.baseStats, 'speed'), 10, 'var(--success)')}
            {bar('Health', parseStat(s.baseStats, 'health'), 200, 'var(--warning)')}
            {bar('Shield', parseStat(s.baseStats, 'shield'), 100, 'var(--plasma-violet)')}

            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              {s.owned ? (
                <>
                  {!s.selected && <button onClick={() => handleSelect(s.id)} style={{ flex: 1, padding: '8px', background: 'var(--energy-cyan)', color: '#070B18', fontWeight: 700, fontSize: 13, borderRadius: 'var(--radius-control)' }}>Select</button>}
                </>
              ) : (
                <button onClick={() => handleUnlock(s.id)} style={{ flex: 1, padding: '8px', background: 'var(--plasma-violet)', color: '#fff', fontWeight: 700, fontSize: 13, borderRadius: 'var(--radius-control)' }}>
                  Unlock — {Number(s.unlockCostCredits).toLocaleString()} Credits
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
