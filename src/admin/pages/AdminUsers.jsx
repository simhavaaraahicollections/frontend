import { useState, useEffect } from 'react';
import { get, del, put } from '../../services/api';
import '../styles/AdminUsers.css';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    role: 'customer'
  });

  const getInitials = (name) => {
    const initials = name?.trim().split(/\s+/).map(part => part[0]).join('').slice(0, 2);
    return initials?.toUpperCase() || 'U';
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Token exists:', !!token);
      const data = await get('/users');
      console.log('Users data:', data);
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
      console.error('Error details:', err.response?.data || err.message);
      alert(`Failed to fetch users: ${err.response?.data?.message || err.message || 'Please check your authentication.'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleViewUser = async (userId) => {
    try {
      const data = await get(`/users/${userId}`);
      setSelectedUser(data);
      setShowDetailModal(true);
    } catch (err) {
      console.error('Error fetching user details:', err);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await del(`/users/${userId}`);
      fetchUsers();
      alert('User deleted successfully!');
    } catch (err) {
      alert('Error deleting user');
    }
  };

  const closeModal = () => {
    setShowDetailModal(false);
    setSelectedUser(null);
    setEditMode(false);
    setEditForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      role: 'customer'
    });
  };

  const handleEditUser = () => {
    setEditForm({
      name: selectedUser.name || '',
      email: selectedUser.email || '',
      phone: selectedUser.phone || '',
      address: selectedUser.address || '',
      role: selectedUser.role || 'customer'
    });
    setEditMode(true);
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveUser = async () => {
    try {
      await put(`/users/${selectedUser.id}`, editForm);
      fetchUsers();
      setSelectedUser({ ...selectedUser, ...editForm });
      setEditMode(false);
      alert('User updated successfully!');
    } catch (err) {
      alert('Error updating user');
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditForm({
      name: selectedUser.name || '',
      email: selectedUser.email || '',
      phone: selectedUser.phone || '',
      address: selectedUser.address || '',
      role: selectedUser.role || 'customer'
    });
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="admin-users-page">
      <div className="users-page-heading">
        <div>
          <h1 className="admin-title">Users</h1>
          <p>Manage customer accounts and access.</p>
        </div>
        <span className="users-total">{users.length} users</span>
      </div>

      <section className="admin-section users-panel">
        <div className="users-toolbar">
          <div>
            <span className="users-eyebrow">ACCOUNT MANAGEMENT</span>
            <h2>All users</h2>
            <p>View account details, update roles, or remove an account.</p>
          </div>
          <span className="users-result-count">{users.length} total</span>
        </div>
          
          {users.length === 0 ? (
            <p className="users-empty-state">No users found.</p>
          ) : (
            <div className="users-list">
              {users.map(user => (
                <article key={user.id} className="user-card">
                  <div className="user-card-heading">
                    <div className="user-identity">
                      <span className="user-avatar" aria-hidden="true">{getInitials(user.name)}</span>
                      <div className="user-name-block">
                        <h3>{user.name || 'Unnamed user'}</h3>
                        <p>{user.email}</p>
                      </div>
                    </div>
                    <span className={`role-badge ${user.role || 'customer'}`}>
                      {user.role || 'customer'}
                    </span>
                  </div>
                  
                  <div className="user-details">
                    <div>
                      <span>Phone</span>
                      <strong>{user.phone || 'Not provided'}</strong>
                    </div>
                    <div>
                      <span>Joined</span>
                      <strong>{formatDate(user.created_at)}</strong>
                    </div>
                  </div>
                  
                  <div className="user-card-footer">
                    <span className="user-id">Account #{user.id}</span>
                    <div className="user-actions">
                    <button 
                      className="view-btn"
                      onClick={() => handleViewUser(user.id)}
                    >
                      View
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      Delete
                    </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
      </section>
      {/* User Detail Modal */}
      {showDetailModal && selectedUser && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details #{selectedUser.id}</h2>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>
            
            <div className="modal-body">
              {editMode ? (
                <div className="user-detail-section">
                  <h3>Edit User</h3>
                  <div className="edit-form">
                    <div className="form-group">
                      <label>Name:</label>
                      <input
                        type="text"
                        name="name"
                        value={editForm.name}
                        onChange={handleEditChange}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Email:</label>
                      <input
                        type="email"
                        name="email"
                        value={editForm.email}
                        onChange={handleEditChange}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone:</label>
                      <input
                        type="text"
                        name="phone"
                        value={editForm.phone}
                        onChange={handleEditChange}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Address:</label>
                      <textarea
                        name="address"
                        value={editForm.address}
                        onChange={handleEditChange}
                        className="form-input"
                        rows="3"
                      />
                    </div>
                    <div className="form-group">
                      <label>Role:</label>
                      <select
                        name="role"
                        value={editForm.role}
                        onChange={handleEditChange}
                        className="form-input"
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div className="form-actions">
                      <button className="save-btn" onClick={handleSaveUser}>Save</button>
                      <button className="cancel-btn" onClick={handleCancelEdit}>Cancel</button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="user-detail-section">
                  <h3>User Information</h3>
                  <p><strong>Name:</strong> {selectedUser.name || 'N/A'}</p>
                  <p><strong>Email:</strong> {selectedUser.email}</p>
                  <p><strong>Phone:</strong> {selectedUser.phone || 'N/A'}</p>
                  <p><strong>Address:</strong> {selectedUser.address || 'N/A'}</p>
                  <p><strong>Role:</strong> {selectedUser.role}</p>
                  <p><strong>Registered:</strong> {formatDate(selectedUser.created_at)}</p>
                  <button className="edit-btn" onClick={handleEditUser}>Edit User</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
