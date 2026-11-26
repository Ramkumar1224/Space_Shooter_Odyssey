import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from './Navbar';

export default function MainLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--text-muted)' }}>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;

  return (
    <div>
      <Navbar />
      <main className="container" style={{ paddingTop: 24, paddingBottom: 40 }}>
        <Outlet />
      </main>
    </div>
  );
}
