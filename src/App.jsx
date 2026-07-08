import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginRegister from './pages/LoginRegister';
import ProfileDashboard from './pages/ProfileDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { Shield, Users, Activity, Lock, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="container animate-slide-up" style={landingStyles.container}>
      <div style={landingStyles.heroSection}>
        <div style={landingStyles.glowCircle}></div>
        <h1 style={landingStyles.heroTitle}>
          Secure Account Management & <br />
          <span style={{ background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Administrative Panel
          </span>
        </h1>
        <p style={landingStyles.heroSubtitle}>
          An enterprise-ready platform providing role-based user dashboards, administrative operations, and real-time backend API telemetry.
        </p>

        <div style={landingStyles.ctaContainer}>
          {user ? (
            <Link to={user.role === 'admin' ? '/admin' : '/profile'} className="btn btn-primary" style={landingStyles.ctaBtn}>
              <span>Enter Dashboard</span>
              <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary" style={landingStyles.ctaBtn}>
                <span>Get Started</span>
                <ArrowRight size={18} />
              </Link>
              <a href="#features" className="btn btn-secondary" style={landingStyles.ctaBtnSecondary}>
                Explore Features
              </a>
            </>
          )}
        </div>
      </div>

      <div id="features" style={landingStyles.featuresGrid} className="grid-cols-3">
        <div className="glass-card" style={landingStyles.featureCard}>
          <div style={landingStyles.featureIcon}>
            <Lock size={20} />
          </div>
          <h3 style={landingStyles.featureTitle}>Role-Based Access</h3>
          <p style={landingStyles.featureDesc}>
            Robust session control with JWT verification guarding private profiles and administrator privileges.
          </p>
        </div>

        <div className="glass-card" style={landingStyles.featureCard}>
          <div style={landingStyles.featureIcon}>
            <Users size={20} style={{ color: 'var(--secondary)' }} />
          </div>
          <h3 style={landingStyles.featureTitle}>Management Tools</h3>
          <p style={landingStyles.featureDesc}>
            Fully-fledged admin console to search, filter, register, edit, and safely delete user accounts.
          </p>
        </div>

        <div className="glass-card" style={landingStyles.featureCard}>
          <div style={landingStyles.featureIcon}>
            <Activity size={20} style={{ color: 'var(--success)' }} />
          </div>
          <h3 style={landingStyles.featureTitle}>System Telemetry</h3>
          <p style={landingStyles.featureDesc}>
            Continuous backend health-checks monitoring database connectivity status and API response latency.
          </p>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginRegister />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </>
  );
}

const landingStyles = {
  container: {
    padding: '80px 24px 40px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  heroSection: {
    position: 'relative',
    maxWidth: '800px',
    marginBottom: '80px',
    zIndex: 1,
  },
  glowCircle: {
    position: 'absolute',
    top: '-40px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'rgba(99, 102, 241, 0.15)',
    filter: 'blur(80px)',
    zIndex: -1,
  },
  heroTitle: {
    fontSize: '52px',
    lineHeight: '1.15',
    fontWeight: 800,
    marginBottom: '20px',
    letterSpacing: '-0.03em',
    '@media (max-width: 768px)': {
      fontSize: '36px',
    },
  },
  heroSubtitle: {
    fontSize: '18px',
    lineHeight: '1.6',
    color: 'var(--text-secondary)',
    marginBottom: '36px',
    padding: '0 20px',
    '@media (max-width: 768px)': {
      fontSize: '16px',
    },
  },
  ctaContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  },
  ctaBtn: {
    padding: '14px 28px',
    fontSize: '16px',
    gap: '10px',
  },
  ctaBtnSecondary: {
    padding: '14px 28px',
    fontSize: '16px',
  },
  featuresGrid: {
    width: '100%',
    maxWidth: '1100px',
    marginTop: '20px',
  },
  featureCard: {
    padding: '32px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  featureIcon: {
    padding: '12px',
    background: 'rgba(99, 102, 241, 0.08)',
    border: '1px solid rgba(99, 102, 241, 0.15)',
    borderRadius: '10px',
    color: 'var(--primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  featureTitle: {
    fontSize: '18px',
    marginBottom: '12px',
  },
  featureDesc: {
    fontSize: '14px',
    lineHeight: '1.5',
    margin: 0,
  },
};

export default App;
