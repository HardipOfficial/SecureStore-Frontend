import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, User, UserPlus, LogIn } from 'lucide-react';

const LoginRegister = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { login, register, user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // If user is already authenticated, redirect them to dashboard
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear validation error when editing
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

    if (!isLogin && !formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please provide a valid email';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (isLogin) {
        const result = await login(formData.email, formData.password);
        addToast(result.message || 'Login successful!', 'success');
        if (result.data.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/profile');
        }
      } else {
        const result = await register(formData.name, formData.email, formData.password);
        addToast(result.message || 'Registration successful!', 'success');
        navigate('/profile');
      }
    } catch (err) {
      console.error(err);
      addToast(err.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
    setFormData({ name: '', email: '', password: '', confirmPassword: '' });
    setFormErrors({});
  };

  return (
    <div style={styles.container} className="animate-fade-in">
      <div style={styles.card} className="glass-card">
        <div style={styles.header}>
          <h2 style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p style={styles.subtitle}>
            {isLogin
              ? 'Enter your credentials to access your secure store account.'
              : 'Join us today to manage your secure dashboard.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {!isLogin && (
            <div className="input-group">
              <label htmlFor="reg-name" className="input-label">Full Name</label>
              <div className="input-wrapper">
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="input-field"
                  style={formErrors.name ? styles.inputErrorBorder : {}}
                />
                <User />
              </div>
              {formErrors.name && <span style={styles.errorText}>{formErrors.name}</span>}
            </div>
          )}

          <div className="input-group">
            <label htmlFor="auth-email" className="input-label">Email Address</label>
            <div className="input-wrapper">
              <input
                id="auth-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="input-field"
                style={formErrors.email ? styles.inputErrorBorder : {}}
              />
              <Mail />
            </div>
            {formErrors.email && <span style={styles.errorText}>{formErrors.email}</span>}
          </div>

          <div className="input-group">
            <label htmlFor="auth-pass" className="input-label">Password</label>
            <div className="input-wrapper">
              <input
                id="auth-pass"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="input-field"
                style={formErrors.password ? styles.inputErrorBorder : {}}
              />
              <Lock />
            </div>
            {formErrors.password && <span style={styles.errorText}>{formErrors.password}</span>}
          </div>

          {!isLogin && (
            <div className="input-group">
              <label htmlFor="reg-confirm-pass" className="input-label">Confirm Password</label>
              <div className="input-wrapper">
                <input
                  id="reg-confirm-pass"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="input-field"
                  style={formErrors.confirmPassword ? styles.inputErrorBorder : {}}
                />
                <Lock />
              </div>
              {formErrors.confirmPassword && (
                <span style={styles.errorText}>{formErrors.confirmPassword}</span>
              )}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? (
              <div className="spinner" style={styles.spinner}></div>
            ) : isLogin ? (
              <>
                <LogIn size={18} />
                <span>Sign In</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Sign Up</span>
              </>
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button onClick={toggleMode} style={styles.toggleBtn}>
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '40px 24px',
    flexGrow: 1,
    minHeight: 'calc(100vh - 120px)',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    padding: '40px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  header: {
    textAlign: 'center',
  },
  title: {
    fontSize: '28px',
    marginBottom: '8px',
    background: 'linear-gradient(135deg, #ffffff 0%, #a855f7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: '14px',
    lineHeight: '1.4',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  submitBtn: {
    marginTop: '10px',
    width: '100%',
    height: '48px',
  },
  spinner: {
    width: '20px',
    height: '20px',
    borderWidth: '2px',
  },
  footer: {
    textAlign: 'center',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px',
  },
  footerText: {
    fontSize: '14px',
    margin: 0,
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--primary)',
    fontWeight: 600,
    cursor: 'pointer',
    marginLeft: '6px',
    padding: 0,
    fontFamily: 'var(--font-sans)',
  },
  errorText: {
    color: 'var(--danger)',
    fontSize: '12px',
    marginTop: '4px',
    fontWeight: 500,
  },
  inputErrorBorder: {
    borderColor: 'var(--danger)',
  },
};

export default LoginRegister;
