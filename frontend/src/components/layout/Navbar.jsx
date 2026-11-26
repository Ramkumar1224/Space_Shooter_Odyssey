import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GAME_NAME } from '../../config/game';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkStyle = ({ isActive }) => ({
    color: isActive ? 'var(--energy-cyan)' : 'var(--text-secondary)',
    fontWeight: isActive ? 600 : 400,
    padding: '8px 16px',
    borderRadius: 'var(--radius-control)',
    background: isActive ? 'rgba(67,217,242,0.1)' : 'transparent',
    transition: 'all 0.2s',
  });

  return (
    <nav style={{
      background: 'var(--space-900)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '0 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 60,
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--energy-cyan)', letterSpacing: '0.05em' }}>
          {GAME_NAME}
        </span>
        <NavLink to="/dashboard" style={linkStyle}>Dashboard</NavLink>
        <NavLink to="/campaign" style={linkStyle}>Campaign</NavLink>
        <NavLink to="/hangar" style={linkStyle}>Hangar</NavLink>
        <NavLink to="/play" style={linkStyle}>▶ Play</NavLink>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {user && <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{user.displayName}</span>}
        <button onClick={handleLogout} style={{
          background: 'transparent',
          color: 'var(--text-muted)',
          fontSize: 13,
          padding: '6px 12px',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}>Logout</button>
      </div>
    </nav>
  );
}
