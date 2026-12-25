import { useState, useEffect } from 'react';
import { get, put } from '../services/api';
import { formatINR } from '../data';
import '../styles/AdminOrders.css';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchOrders = async () => {
    try {
      const data = await get('/orders');
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      confirmed: '#2196f3',
      processing: '#ff5722',
      shipped: '#9c27b0',
      delivered: '#4caf50',
      cancelled: '#f44336'
    };
    return colors[status] || '#999';
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await put(`/orders/${orderId}/status`, { order_status: newStatus });
      fetchOrders();
      alert('Order status updated!');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const handleViewOrder = async (orderId) => {
    try {
      const data = await get(`/orders/${orderId}`);
      setSelectedOrder(data);
      setShowDetailModal(true);
    } catch (err) {
      console.error('Error fetching order details:', err);
    }
  };

  const closeModal = () => {
    setShowDetailModal(false);
    setSelectedOrder(null);
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setStartDate('');
    setEndDate('');
    setSearchTerm('');
  };

  const filteredOrders = orders.filter(order => {
    // Status filter
    if (statusFilter !== 'all' && order.order_status !== statusFilter) {
      return false;
    }
    
    // Date range filter
    if (startDate && new Date(order.created_at) < new Date(startDate)) {
      return false;
    }
    if (endDate && new Date(order.created_at) > new Date(endDate)) {
      return false;
    }
    
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesId = order.id.toString().includes(searchLower);
      const matchesName = order.customer_name?.toLowerCase().includes(searchLower);
      const matchesEmail = order.customer_email?.toLowerCase().includes(searchLower);
      if (!matchesId && !matchesName && !matchesEmail) {
        return false;
      }
    }
    
    return true;
  });

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        <h1 className="admin-title">Admin Orders</h1>
        
        <div className="admin-section">
          <h2>All Orders ({orders.length})</h2>
          
          {/* Filters */}
          <div className="filters-container">
            <div className="filter-group">
              <label>Status:</label>
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            
            <div className="filter-group">
              <label>From:</label>
              <input
                type="date"
                className="filter-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            
            <div className="filter-group">
              <label>To:</label>
              <input
                type="date"
                className="filter-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            
            <div className="filter-group">
              <label>Search:</label>
              <input
                type="text"
                className="filter-input"
                placeholder="ID, name, or email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <button className="clear-filters-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
          
          <p className="filtered-count">Showing {filteredOrders.length} of {orders.length} orders</p>
          
          {filteredOrders.length === 0 ? (
            <p className="no-orders">No orders found matching filters</p>
          ) : (
            <div className="orders-list">
              {filteredOrders.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <h3>Order #{order.id}</h3>
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(order.order_status) }}
                    >
                      {order.order_status}
                    </span>
                  </div>
                  
                  <div className="order-info">
                    <p><strong>Customer:</strong> {order.customer_name}</p>
                    <p><strong>Email:</strong> {order.customer_email}</p>
                    <p><strong>Phone:</strong> {order.customer_phone}</p>
                    <p><strong>Total:</strong> {formatINR(order.total_amount)}</p>
                    <p><strong>Date:</strong> {formatDate(order.created_at)}</p>
                  </div>
                  
                  <div className="order-actions">
                    <button 
                      className="view-btn"
                      onClick={() => handleViewOrder(order.id)}
                    >
                      View Details
                    </button>
                    <select
                      className="status-select"
                      value={order.order_status}
                      onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {showDetailModal && selectedOrder && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Details #{selectedOrder.order.id}</h2>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="order-detail-section">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> {selectedOrder.order.customer_name}</p>
                <p><strong>Email:</strong> {selectedOrder.order.customer_email}</p>
                <p><strong>Phone:</strong> {selectedOrder.order.customer_phone}</p>
                <p><strong>Address:</strong> {selectedOrder.order.shipping_address}</p>
              </div>
              
              <div className="order-detail-section">
                <h3>Order Information</h3>
                <p><strong>Status:</strong> {selectedOrder.order.order_status}</p>
                <p><strong>Payment Status:</strong> {selectedOrder.order.payment_status}</p>
                <p><strong>Total:</strong> {formatINR(selectedOrder.order.total_amount)}</p>
                <p><strong>Date:</strong> {formatDate(selectedOrder.order.created_at)}</p>
              </div>
              
              <div className="order-detail-section">
                <h3>Order Items</h3>
                {selectedOrder.items.map(item => (
                  <div key={item.id} className="order-item">
                    {item.product_image && (
                      <img src={item.product_image} alt={item.product_name} className="item-image" />
                    )}
                    <div className="item-details">
                      <h4>{item.product_name}</h4>
                      {item.color_name && (
                        <p className="item-color">
                          Color: <span 
                            className="color-swatch" 
                            style={{ backgroundColor: item.color_code }}
                          ></span>
                          {item.color_name}
                        </p>
                      )}
                      <p>Price: {formatINR(item.price)} × {item.quantity} = {formatINR(item.subtotal)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
