import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../services/api';
import '../styles/AdminDashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalUsers: 0,
    pendingOrders: 0,
    deliveredOrders: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchRecentOrders();
  }, []);

  const fetchStats = async () => {
    setStats({
      totalSales: 125000,
      totalOrders: 45,
      totalUsers: 120,
      pendingOrders: 5,
      deliveredOrders: 38
    });
  };

  const fetchRecentOrders = async () => {
    setRecentOrders([
      { id: 1, customer: 'John Doe', amount: 3299, status: 'Pending', date: '2024-12-12' },
      { id: 2, customer: 'Jane Smith', amount: 1899, status: 'Delivered', date: '2024-12-11' },
      { id: 3, customer: 'Mike Johnson', amount: 5299, status: 'Processing', date: '2024-12-10' }
    ]);
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-sidebar">
        <h2>Admin Panel</h2>
        <nav>
          <Link to="/admin" className="active">Dashboard</Link>
          <Link to="/admin/products">Products</Link>
          <Link to="/admin/orders">Orders</Link>
          <Link to="/admin/users">Users</Link>
        </nav>
      </div>

      <div className="admin-content">
        <h1>Dashboard Overview</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Sales</h3>
            <p className="stat-value">₹{stats.totalSales.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h3>Total Orders</h3>
            <p className="stat-value">{stats.totalOrders}</p>
          </div>
          <div className="stat-card">
            <h3>Total Users</h3>
            <p className="stat-value">{stats.totalUsers}</p>
          </div>
          <div className="stat-card">
            <h3>Pending Orders</h3>
            <p className="stat-value">{stats.pendingOrders}</p>
          </div>
        </div>

        <div className="recent-section">
          <h2>Recent Orders</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(order => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customer}</td>
                  <td>₹{order.amount}</td>
                  <td className={`status ${order.status.toLowerCase()}`}>{order.status}</td>
                  <td>{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;