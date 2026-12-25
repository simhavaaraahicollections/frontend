import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function AdminHeader({ onMenu }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/admin/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="admin-header">
      <button className="menu-btn" aria-label="Open menu" onClick={onMenu}>☰</button>
      <form className="admin-search" onSubmit={handleSearch}>
        <span aria-hidden="true">⌕</span>
        <input
          aria-label="Search products"
          placeholder="Search products"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </form>
      <div className="admin-user-dropdown">
        <button
          className="admin-user-btn"
          aria-expanded={showDropdown}
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <span aria-hidden="true">♙</span>
          <span className="admin-user-name">{user.name || 'Admin'}</span>
          <span className="dropdown-arrow" aria-hidden="true">⌄</span>
        </button>
        {showDropdown && (
          <div className="admin-dropdown-menu" onClick={() => setShowDropdown(false)}>
            <Link to="/admin/profile">Profile</Link>
            <Link to="/admin/settings">Settings</Link>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>
    </header>
  );
}

export default AdminHeader;
