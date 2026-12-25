import { Link, useLocation } from 'react-router-dom';
import './AdminSidebar.css';

function AdminSidebar({ open, onClose }) {
  const location = useLocation();

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: '▦' },
    { path: '/admin/products', label: 'Products', icon: '▣' },
    { path: '/admin/orders', label: 'Orders', icon: '▤' },
    { path: '/admin/users', label: 'Users', icon: '♙' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
      <div className="admin-sidebar-header">
        <Link to="/admin" className="admin-logo-link">
          <img src="/images/logo.png" alt="Simha Varahi" className="admin-logo-img" />
          <div className="admin-logo-text">
            <h2>Simha Varahi</h2>
            <p>Admin Panel</p>
          </div>
        </Link>
      </div>
      <nav className="admin-sidebar-nav">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={`admin-sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="admin-sidebar-icon">{item.icon}</span>
            <span className="admin-sidebar-label">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <button onClick={handleLogout} className="sidebar-logout-btn">
          <span className="logout-icon">🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
