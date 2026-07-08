import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Shield, Activity } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.nav}>
      <div className="container" style={styles.navContainer}>
        <Link to="/" style={styles.logo}>
          <Activity size={24} style={styles.logoIcon} />
          <span style={styles.logoText}>Secure<span style={{ color: 'var(--primary)' }}>Store</span></span>
        </Link>

        <div style={styles.navLinks}>
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  style={{
                    ...styles.link,
                    ...(isActive('/admin') ? styles.activeLink : {}),
                  }}
                >
                  <Shield size={16} />
                  Admin Panel
                </Link>
              )}
              
              <Link
                to="/profile"
                style={{
                  ...styles.link,
                  ...(isActive('/profile') ? styles.activeLink : {}),
                }}
              >
                <User size={16} />
                Profile
              </Link>

              <div style={styles.userSection}>
                <span style={styles.userName}>
                  Hi, {user.name.split(' ')[0]}
                </span>
                <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`} style={styles.roleBadge}>
                  {user.role}
                </span>
              </div>

              <button onClick={handleLogout} className="btn btn-secondary" style={styles.logoutBtn}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary" style={styles.loginBtn}>
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    height: '72px',
    background: 'rgba(17, 22, 34, 0.7)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border-color)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
  },
  navContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: 800,
    fontSize: '20px',
    fontFamily: 'var(--font-heading)',
    letterSpacing: '-0.03em',
    color: '#ffffff',
  },
  logoIcon: {
    color: 'var(--secondary)',
  },
  logoText: {
    background: 'linear-gradient(to right, #ffffff, #9ca3af)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: 600,
    fontFamily: 'var(--font-heading)',
    color: 'var(--text-secondary)',
    padding: '8px 12px',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
  },
  activeLink: {
    color: '#ffffff',
    background: 'rgba(99, 102, 241, 0.1)',
    border: '1px solid rgba(99, 102, 241, 0.15)',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    paddingLeft: '12px',
    borderLeft: '1px solid var(--border-color)',
    '@media (max-width: 600px)': {
      display: 'none',
    },
  },
  userName: {
    fontSize: '14px',
    fontWeight: 500,
    color: 'var(--text-primary)',
  },
  roleBadge: {
    fontSize: '10px',
    padding: '2px 8px',
  },
  logoutBtn: {
    padding: '8px 16px',
    fontSize: '14px',
    gap: '6px',
  },
  loginBtn: {
    padding: '8px 20px',
    fontSize: '14px',
  },
};

export default Navbar;
