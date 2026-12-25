import { useState, useEffect } from 'react';
import { get, del, put } from '../services/api';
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

  const fetchUsers = async () => {
    try {
      const data = await get('/users');
      setUsers(data);
    } catch (err) {
      console.error('Error fetching users:', err);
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

  const getRoleColor = (role) => {
    return role === 'admin' ? '#d4af37' : '#666';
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
    <div className="admin-page">
      <div className="admin-container">
        <h1 className="admin-title">Admin Users</h1>
        
        <div className="admin-section">
          <h2>All Users ({users.length})</h2>
          
          {users.length === 0 ? (
            <p className="no-users">No users found</p>
          ) : (
            <div className="users-list">
              {users.map(user => (
                <div key={user.id} className="user-card">
                  <div className="user-header">
                    <h3>User #{user.id}</h3>
                    <span 
                      className="role-badge"
                      style={{ backgroundColor: getRoleColor(user.role) }}
                    >
                      {user.role}
                    </span>
                  </div>
                  
                  <div className="user-info">
                    <p><strong>Name:</strong> {user.name || 'N/A'}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Phone:</strong> {user.phone || 'N/A'}</p>
                    <p><strong>Registered:</strong> {formatDate(user.created_at)}</p>
                  </div>
                  
                  <div className="user-actions">
                    <button 
                      className="view-btn"
                      onClick={() => handleViewUser(user.id)}
                    >
                      View Details
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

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
