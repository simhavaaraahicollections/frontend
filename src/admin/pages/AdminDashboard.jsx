import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../../services/api';
import { CATEGORIES } from '../../data';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: '—',
    totalOrders: '—',
    totalUsers: '—',
    totalRevenue: null
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchRecentOrders();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await get('/orders/stats/admin');
      if (data) {
        setStats({
          totalProducts: data.totalProducts ?? 0,
          totalOrders: data.totalOrders ?? 0,
          totalUsers: data.totalUsers ?? 0,
          totalRevenue: data.totalSales ?? 0
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchRecentOrders = async () => {
    try {
      const data = await get('/orders/recent/admin');
      setRecentOrders(data || []);
    } catch (error) {
      console.error('Error fetching recent orders:', error);
      setRecentOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => (
    '₹' + Number(amount).toLocaleString('en-IN')
  );

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard-content">
      <h1 className="admin-title">Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <span aria-hidden="true">▣</span>
          <h3>Total Products</h3>
          <p className="stat-value">{stats.totalProducts}</p>
        </div>
        <div className="stat-card">
          <span aria-hidden="true">▤</span>
          <h3>Total Orders</h3>
          <p className="stat-value">{stats.totalOrders}</p>
        </div>
        <div className="stat-card">
          <span aria-hidden="true">♙</span>
          <h3>Total Customers</h3>
          <p className="stat-value">{stats.totalUsers}</p>
        </div>
        <div className="stat-card">
          <span aria-hidden="true">₹</span>
          <h3>Total Revenue</h3>
          <p className="stat-value">
            {stats.totalRevenue === null ? '—' : formatCurrency(stats.totalRevenue)}
          </p>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel table-wrap">
          <h2>Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <p className="no-data">No orders yet</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.slice(0, 5).map(order => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.customer || 'Customer'}</td>
                    <td className={`status ${(order.status || 'pending').toLowerCase()}`}>
                      {order.status || 'Pending'}
                    </td>
                    <td>{order.date || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <h2>Top Categories</h2>
          <div className="categories-grid">
            {CATEGORIES.map(category => (
              <div key={category.name} className="category-card">
                <img src={category.img} alt={category.name} />
                <span>{category.name}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link to="/admin/products" className="action-btn">Add Product</Link>
          <Link to="/admin/orders" className="action-btn">View Orders</Link>
          <Link to="/admin/users" className="action-btn">View Customers</Link>
          <Link to="/admin/products" className="action-btn">View Products</Link>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
