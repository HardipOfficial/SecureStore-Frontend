import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import API_BASE from '../config/api';
import {
  Users,
  ShieldAlert,
  Activity,
  Search,
  UserPlus,
  Edit2,
  Trash2,
  X,
  Save,
  Check,
  AlertTriangle,
  UserCheck,
  Mail,
  Lock,
  User
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, authFetch } = useAuth();
  const { addToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [healthStatus, setHealthStatus] = useState({ ok: false, checked: false });

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Selected user for editing/deleting
  const [selectedUser, setSelectedUser] = useState(null);

  // Form states
  const [addForm, setAddForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [editForm, setEditForm] = useState({ name: '', email: '', role: 'user', password: '' });
  
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [submittingDelete, setSubmittingDelete] = useState(false);

  const fetchUsers = async () => {
    try {
      const response = await authFetch('/api/admin/users');
      const result = await response.json();
      if (result.success) {
        setUsers(result.data);
      } else {
        addToast(result.message || 'Failed to retrieve users', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast(err.message || 'Network error fetching users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/health`);
      const result = await response.json();
      if (result.success) {
        setHealthStatus({ ok: true, checked: true });
      } else {
        setHealthStatus({ ok: false, checked: true });
      }
    } catch (err) {
      setHealthStatus({ ok: false, checked: true });
    }
  };

  useEffect(() => {
    fetchUsers();
    checkHealth();
    // Poll health check every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.email.trim() || !addForm.password.trim()) {
      addToast('All fields are required', 'error');
      return;
    }
    if (addForm.password.length < 6) {
      addToast('Password must be at least 6 characters', 'error');
      return;
    }

    setSubmittingAdd(true);
    try {
      const response = await authFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(addForm),
      });
      const result = await response.json();
      if (result.success) {
        addToast(result.message || 'User created successfully', 'success');
        setShowAddModal(false);
        setAddForm({ name: '', email: '', password: '', role: 'user' });
        fetchUsers(); // Refresh list
      } else {
        addToast(result.message || 'Failed to create user', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An error occurred', 'error');
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleEditClick = (u) => {
    setSelectedUser(u);
    setEditForm({
      name: u.name,
      email: u.email,
      role: u.role,
      password: '',
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.email.trim()) {
      addToast('Name and email are required', 'error');
      return;
    }

    const payload = {
      name: editForm.name,
      email: editForm.email,
      role: editForm.role,
    };
    if (editForm.password) {
      if (editForm.password.length < 6) {
        addToast('Password must be at least 6 characters', 'error');
        return;
      }
      payload.password = editForm.password;
    }

    setSubmittingEdit(true);
    try {
      const response = await authFetch(`/api/admin/users/${selectedUser._id || selectedUser.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result.success) {
        addToast(result.message || 'User updated successfully', 'success');
        setShowEditModal(false);
        setSelectedUser(null);
        fetchUsers(); // Refresh list
      } else {
        addToast(result.message || 'Failed to update user', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An error occurred', 'error');
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleDeleteClick = (u) => {
    setSelectedUser(u);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    const targetId = selectedUser._id || selectedUser.id;
    const selfId = user.id || user._id;

    if (targetId === selfId) {
      addToast('Admins cannot delete their own accounts via admin panel', 'error');
      setShowDeleteModal(false);
      return;
    }

    setSubmittingDelete(true);
    try {
      const response = await authFetch(`/api/admin/users/${targetId}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (result.success) {
        addToast(result.message || 'User deleted successfully', 'success');
        setShowDeleteModal(false);
        setSelectedUser(null);
        fetchUsers();
      } else {
        addToast(result.message || 'Failed to delete user', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An error occurred', 'error');
    } finally {
      setSubmittingDelete(false);
    }
  };

  // Computations for stats
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const standardCount = totalUsers - adminCount;

  // Search & filter matching
  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query);
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="container animate-slide-up" style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Administrative Console</h1>
          <p style={styles.subtitle}>Monitor accounts, register system users, and audit roles.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary"
          style={styles.addUserBtn}
        >
          <UserPlus size={18} />
          <span>Add New User</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid-cols-3" style={styles.statsContainer}>
        <div className="glass-card" style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <Users size={24} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={styles.statInfo}>
            <div style={styles.statValue}>{loading ? '...' : totalUsers}</div>
            <div style={styles.statLabel}>Total Registrations</div>
          </div>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <ShieldAlert size={24} style={{ color: 'var(--secondary)' }} />
          </div>
          <div style={styles.statInfo}>
            <div style={styles.statValue}>{loading ? '...' : adminCount}</div>
            <div style={styles.statLabel}>System Admins</div>
          </div>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={styles.statIconContainer}>
            <Activity
              size={24}
              style={{
                color: healthStatus.ok ? 'var(--success)' : 'var(--danger)',
                filter: `drop-shadow(0 0 8px ${healthStatus.ok ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'})`,
              }}
            />
          </div>
          <div style={styles.statInfo}>
            <div
              style={{
                ...styles.statValue,
                color: healthStatus.ok ? 'var(--success)' : 'var(--danger)',
                fontSize: '18px',
                fontWeight: 800,
                marginTop: '4px',
              }}
            >
              {healthStatus.checked ? (healthStatus.ok ? 'API ACTIVE' : 'API OFFLINE') : 'CHECKING...'}
            </div>
            <div style={styles.statLabel}>Server Health Status</div>
          </div>
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div className="glass-card" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filterWrapper}>
          <label htmlFor="role-select" style={styles.filterLabel}>Role Filter:</label>
          <select
            id="role-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-card" style={styles.tableCard}>
        {loading ? (
          <div style={styles.loadingWrapper}>
            <div className="spinner"></div>
            <p>Loading database directory...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div style={styles.emptyWrapper}>
            <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
            <h3>No users found</h3>
            <p>Try modifying your search query or role filter selection.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelf = (u._id || u.id) === (user.id || user._id);
                  return (
                    <tr key={u._id || u.id}>
                      <td style={{ fontWeight: 600, color: '#ffffff' }}>
                        {u.name} {isSelf && <span style={styles.selfLabel}>(You)</span>}
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        {new Date(u.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td style={styles.actionsCell}>
                        <button
                          onClick={() => handleEditClick(u)}
                          className="btn btn-secondary"
                          style={styles.actionBtn}
                          title="Edit User"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(u)}
                          className="btn btn-danger"
                          style={{
                            ...styles.actionBtn,
                            opacity: isSelf ? 0.3 : 1,
                            cursor: isSelf ? 'not-allowed' : 'pointer',
                          }}
                          disabled={isSelf}
                          title={isSelf ? 'Cannot delete yourself' : 'Delete User'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <form onSubmit={handleAddSubmit} className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Create User Account</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="modal-close"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={styles.modalBody}>
              <div className="input-group">
                <label htmlFor="add-name" className="input-label">Full Name</label>
                <div className="input-wrapper">
                  <input
                    id="add-name"
                    type="text"
                    required
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder="Jane Doe"
                    className="input-field"
                  />
                  <User />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="add-email" className="input-label">Email Address</label>
                <div className="input-wrapper">
                  <input
                    id="add-email"
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    placeholder="jane@example.com"
                    className="input-field"
                  />
                  <Mail />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="add-pass" className="input-label">Password</label>
                <div className="input-wrapper">
                  <input
                    id="add-pass"
                    type="password"
                    required
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="input-field"
                  />
                  <Lock />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="add-role" className="input-label">Access Role</label>
                <select
                  id="add-role"
                  value={addForm.role}
                  onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                  style={styles.modalSelect}
                >
                  <option value="user">User (Standard Access)</option>
                  <option value="admin">Admin (Full Access)</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="btn btn-secondary"
                disabled={submittingAdd}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submittingAdd}
              >
                {submittingAdd ? (
                  <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                ) : (
                  'Create User'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <form onSubmit={handleEditSubmit} className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Edit User Credentials</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="modal-close"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={styles.modalBody}>
              <div className="input-group">
                <label htmlFor="edit-name" className="input-label">Full Name</label>
                <div className="input-wrapper">
                  <input
                    id="edit-name"
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="input-field"
                  />
                  <User />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="edit-email" className="input-label">Email Address</label>
                <div className="input-wrapper">
                  <input
                    id="edit-email"
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="input-field"
                  />
                  <Mail />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="edit-role" className="input-label">Access Role</label>
                <select
                  id="edit-role"
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  style={styles.modalSelect}
                  disabled={(selectedUser._id || selectedUser.id) === (user.id || user._id)}
                >
                  <option value="user">User (Standard Access)</option>
                  <option value="admin">Admin (Full Access)</option>
                </select>
                {(selectedUser._id || selectedUser.id) === (user.id || user._id) && (
                  <span style={styles.helperText}>You cannot demote your own admin account.</span>
                )}
              </div>

              <div style={styles.divider}>
                <span style={styles.dividerText}>Override Password</span>
              </div>

              <div className="input-group">
                <label htmlFor="edit-pass" className="input-label">New Password (Optional)</label>
                <div className="input-wrapper">
                  <input
                    id="edit-pass"
                    type="password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    placeholder="Leave blank to preserve current password"
                    className="input-field"
                  />
                  <Lock />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="btn btn-secondary"
                disabled={submittingEdit}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submittingEdit}
              >
                {submittingEdit ? (
                  <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                ) : (
                  'Update User'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete User Confirm Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)' }}>
                <AlertTriangle size={20} />
                Confirm Deletion
              </h3>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="modal-close"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to delete user <strong>{selectedUser?.name}</strong> (
                {selectedUser?.email})? This action is permanent and cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn btn-secondary"
                disabled={submittingDelete}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="btn btn-danger"
                disabled={submittingDelete}
              >
                {submittingDelete ? (
                  <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                ) : (
                  'Yes, Delete User'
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
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '16px',
    },
  },
  title: {
    fontSize: '32px',
    marginBottom: '8px',
    background: 'linear-gradient(135deg, #ffffff 0%, #a855f7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: '16px',
    margin: 0,
  },
  addUserBtn: {
    height: '44px',
  },
  statsContainer: {
    marginBottom: '32px',
  },
  statCard: {
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  statIconContainer: {
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '12px',
    border: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: 800,
    color: '#ffffff',
    lineHeight: '1.2',
  },
  statLabel: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    fontWeight: 500,
  },
  filterBar: {
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '24px',
    '@media (max-width: 768px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
  },
  searchWrapper: {
    position: 'relative',
    flexGrow: 1,
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
  },
  searchInput: {
    width: '100%',
    background: 'rgba(8, 11, 17, 0.4)',
    border: '1px solid var(--border-color)',
    borderRadius: '10px',
    padding: '12px 16px 12px 42px',
    color: '#ffffff',
    outline: 'none',
    transition: 'all 0.25s ease',
    fontSize: '14px',
    '&:focus': {
      borderColor: 'var(--primary)',
      background: 'rgba(8, 11, 17, 0.6)',
    },
  },
  filterWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  filterLabel: {
    fontSize: '14px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    whiteSpace: 'nowrap',
  },
  filterSelect: {
    background: 'var(--bg-surface-elevated)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '10px 16px',
    color: '#ffffff',
    fontSize: '14px',
    outline: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font-heading)',
    fontWeight: 500,
    '&:focus': {
      borderColor: 'var(--primary)',
    },
  },
  tableCard: {
    padding: '12px 0 0 0',
  },
  loadingWrapper: {
    padding: '60px 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    color: 'var(--text-secondary)',
  },
  emptyWrapper: {
    padding: '60px 24px',
    textAlign: 'center',
    color: 'var(--text-secondary)',
  },
  selfLabel: {
    color: 'var(--primary)',
    fontSize: '12px',
    fontWeight: 500,
    marginLeft: '6px',
  },
  actionsCell: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
  },
  actionBtn: {
    padding: '8px',
    borderRadius: '6px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-color)',
    '&:hover': {
      background: 'rgba(255, 255, 255, 0.08)',
    },
  },
  modalBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  modalSelect: {
    width: '100%',
    background: 'rgba(8, 11, 17, 0.5)',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '12px 16px',
    color: '#ffffff',
    outline: 'none',
    fontSize: '14px',
    cursor: 'pointer',
    fontFamily: 'var(--font-sans)',
  },
  divider: {
    margin: '16px 0 8px 0',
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
  helperText: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    marginTop: '4px',
  },
};

export default AdminDashboard;
