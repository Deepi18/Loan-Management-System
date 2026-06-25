import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, FileText, PlusCircle, ShieldCheck } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated || !user) return null;

  return (
    <nav className="glass-nav" style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 2rem',
      margin: '1.5rem 1.5rem 0',
      background: 'rgba(255, 255, 255, 0.02)',
      backdropFilter: 'blur(12px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '12px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <Link to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} style={{
          textDecoration: 'none',
          color: '#ffffff',
          fontWeight: 800,
          fontSize: '1.25rem',
          letterSpacing: '-0.03em',
          background: 'linear-gradient(135deg, #ffffff 0%, #a78bfa 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <ShieldCheck size={24} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
          <span>LOS Portal</span>
        </Link>

        <div style={{ display: 'flex', gap: '1.25rem' }}>
          {user.role === 'CUSTOMER' && (
            <>
              <Link to="/dashboard" style={{
                color: 'var(--color-text-muted)',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}>
                <FileText size={16} /> Dashboard
              </Link>
              <Link to="/apply" style={{
                color: 'var(--color-text-muted)',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}>
                <PlusCircle size={16} /> Apply Loan
              </Link>
            </>
          )}
          {user.role === 'ADMIN' && (
            <Link to="/admin" style={{
              color: 'var(--color-text-muted)',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}>
              <ShieldCheck size={16} /> Admin Portal
            </Link>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={18} style={{ color: 'var(--color-text-muted)' }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-main)' }}>{user.username}</span>
          <span className={`status-badge ${user.role === 'ADMIN' ? 'approved' : 'pending'}`} style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', lineHeight: 1 }}>
            {user.role}
          </span>
        </div>

        <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
