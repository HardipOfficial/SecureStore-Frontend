import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Shield, Calendar, Edit2, Trash2, Key, Save, AlertTriangle } from 'lucide-react';

const ProfileDashboard = () => {
  const { user, authFetch, updateProfileState, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    confirmPassword: '',
  });
  const [updating, setUpdating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!user) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      addToast('Name and email are required', 'error');
      return;
    }

    if (formData.password) {
      if (formData.password.length < 6) {
        addToast('Password must be at least 6 characters', 'error');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        addToast('Passwords do not match', 'error');
        return;
      }
    }

    setUpdating(true);
    try {
      const body = {
        name: formData.name,
        email: formData.email,
      };
      if (formData.password) {
        body.password = formData.password;
      }

      const response = await authFetch('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (result.success) {
        addToast(result.message || 'Profile updated successfully', 'success');
        updateProfileState(result.data);
        setEditMode(false);
        setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      } else {
        addToast(result.message || 'Failed to update profile', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast(err.message || 'An error occurred during update', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const response = await authFetch('/api/users/profile', {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        addToast(result.message || 'Account deleted successfully', 'success');
        logout();
        navigate('/login');
      } else {
        addToast(result.message || 'Failed to delete account', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast(err.message || 'An error occurred', 'error');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="container animate-slide-up" style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>User Dashboard</h1>
        <p style={styles.subtitle}>Manage your profile details and account security preferences.</p>
      </div>

      <div style={styles.layout}>
        {/* Profile Card View */}
        <div className="glass-card" style={styles.profileCard}>
          <div style={styles.avatarSection}>
            <div style={styles.avatar}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h3 style={styles.profileName}>{user.name}</h3>
            <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
              {user.role} Account
            </span>
          </div>

          <div style={styles.profileDetails}>
            <div style={styles.detailRow}>
              <Mail size={16} />
              <div>
                <label style={styles.detailLabel}>Email Address</label>
                <div style={styles.detailValue}>{user.email}</div>
              </div>
            </div>
            <div style={styles.detailRow}>
              <Shield size={16} />
              <div>
                <label style={styles.detailLabel}>Account Access Role</label>
                <div style={styles.detailValue}>{user.role}</div>
              </div>
            </div>
            <div style={styles.detailRow}>
              <Calendar size={16} />
              <div>
                <label style={styles.detailLabel}>Member Since</label>
                <div style={styles.detailValue}>
                  {new Date(user.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
            </div>
          </div>

          {!editMode && (
            <button
              onClick={() => setEditMode(true)}
              className="btn btn-secondary"
              style={styles.editBtn}
            >
              <Edit2 size={16} />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {/* Editor Form */}
        <div className="glass-card" style={styles.formCard}>
          {!editMode ? (
            <div style={styles.editorPlaceholder}>
              <User size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
              <h3>Profile Settings</h3>
              <p>Click "Edit Profile" to modify your personal details, email, or change your password.</p>
            </div>
          ) : (
            <form onSubmit={handleUpdate} style={styles.form}>
              <h3 style={styles.formTitle}>Edit Profile Settings</h3>
              
              <div className="input-group">
                <label htmlFor="prof-name" className="input-label">Full Name</label>
                <div className="input-wrapper">
                  <input
                    id="prof-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="input-field"
                    required
                  />
                  <User />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="prof-email" className="input-label">Email Address</label>
                <div className="input-wrapper">
                  <input
                    id="prof-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="input-field"
                    required
                  />
                  <Mail />
                </div>
              </div>

              <div style={styles.divider}>
                <span style={styles.dividerText}>Change Password (Optional)</span>
              </div>

              <div className="input-group">
                <label htmlFor="prof-pass" className="input-label">New Password</label>
                <div className="input-wrapper">
                  <input
                    id="prof-pass"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Leave blank to keep current"
                    className="input-field"
                  />
                  <Key />
                </div>
              </div>

              {formData.password && (
                <div className="input-group">
                  <label htmlFor="prof-confirm-pass" className="input-label">Confirm New Password</label>
                  <div className="input-wrapper">
                    <input
                      id="prof-confirm-pass"
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm new password"
                      className="input-field"
                      required
                    />
                    <Key />
                  </div>
                </div>
              )}

              <div style={styles.formActions}>
                <button
                  type="button"
                  onClick={() => {
                    setEditMode(false);
                    setFormData({
                      name: user.name,
                      email: user.email,
                      password: '',
                      confirmPassword: '',
                    });
                  }}
                  className="btn btn-secondary"
                  disabled={updating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updating}
                >
                  {updating ? (
                    <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass-card" style={styles.dangerZone}>
        <div style={styles.dangerHeader}>
          <AlertTriangle size={24} style={{ color: 'var(--danger)' }} />
          <div>
            <h3 style={styles.dangerTitle}>Danger Zone</h3>
            <p style={styles.dangerDesc}>Permanently delete your account and all associated data. This action is irreversible.</p>
          </div>
        </div>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="btn btn-danger"
          style={styles.deleteBtn}
        >
          <Trash2 size={16} />
          <span>Delete Account</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)' }}>
                <AlertTriangle size={20} />
                Delete Account?
              </h3>
              <button onClick={() => setShowDeleteModal(false)} className="modal-close" aria-label="Close modal">
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>Are you absolutely sure you want to delete your account? This will log you out and delete your record from the database forever.</p>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn btn-secondary"
                disabled={deleting}
              >
                No, Keep it
              </button>
              <button
                onClick={handleDeleteAccount}
                className="btn btn-danger"
                disabled={deleting}
              >
                {deleting ? (
                  <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                ) : (
                  'Yes, Delete Account'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '40px 24px',
    maxWidth: '1000px',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    marginBottom: '8px',
    background: 'linear-gradient(135deg, #ffffff 0%, #6366f1 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: '16px',
    margin: 0,
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.5fr',
    gap: '32px',
    marginBottom: '40px',
    alignItems: 'start',
    '@media (max-width: 800px)': {
      gridTemplateColumns: '1fr',
    },
  },
  profileCard: {
    padding: '32px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  avatarSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '24px',
  },
  avatar: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'var(--primary-gradient)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    fontWeight: 800,
    color: '#ffffff',
    marginBottom: '16px',
    boxShadow: 'var(--shadow-primary)',
  },
  profileName: {
    fontSize: '20px',
    marginBottom: '6px',
  },
  profileDetails: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '24px',
    textAlign: 'left',
  },
  detailRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    background: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    '& svg': {
      color: 'var(--primary)',
    },
  },
  detailLabel: {
    display: 'block',
    fontSize: '12px',
    color: 'var(--text-muted)',
    fontWeight: 600,
    fontFamily: 'var(--font-heading)',
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: '14px',
    color: 'var(--text-primary)',
    fontWeight: 500,
  },
  editBtn: {
    width: '100%',
  },
  formCard: {
    padding: '32px',
    minHeight: '400px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  editorPlaceholder: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    padding: '40px 0',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  formTitle: {
    fontSize: '20px',
    marginBottom: '20px',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px',
  },
  divider: {
    margin: '24px 0 16px 0',
    position: 'relative',
    textAlign: 'center',
    borderBottom: '1px solid var(--border-color)',
  },
  dividerText: {
    position: 'absolute',
    top: '-10px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'var(--bg-surface)',
    padding: '0 12px',
    fontSize: '12px',
    color: 'var(--text-muted)',
    fontWeight: 600,
    textTransform: 'uppercase',
  },
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '20px',
  },
  dangerZone: {
    padding: '24px',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(239, 68, 68, 0.02)',
    borderRadius: '16px',
    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '16px',
    },
  },
  dangerHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  dangerTitle: {
    fontSize: '16px',
    color: '#ffffff',
    margin: '0 0 4px 0',
  },
  dangerDesc: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    margin: 0,
  },
  deleteBtn: {
    padding: '12px 24px',
  },
};

export default ProfileDashboard;
