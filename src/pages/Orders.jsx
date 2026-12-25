import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../services/api';
import { formatINR } from '../data';
import '../styles/Orders.css';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const data = await get('/orders/my-orders');
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'status-pending';
      case 'processing':
        return 'status-processing';
      case 'shipped':
        return 'status-shipped';
      case 'delivered':
        return 'status-delivered';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  };

  const getPaymentStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'payment-paid';
      case 'pending':
        return 'payment-pending';
      case 'failed':
        return 'payment-failed';
      default:
        return '';
    }
  };

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="orders-page">
      <div className="orders-container">
        <h1 className="orders-title">My Orders</h1>
        
        {orders.length === 0 ? (
          <div className="no-orders">
            <p>You haven't placed any orders yet.</p>
            <Link to="/products" className="start-shopping-btn">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-id">
                    <span className="label">Order ID:</span>
                    <span className="value">#{order.id}</span>
                  </div>
                  <div className="order-date">
                    <span className="label">Date:</span>
                    <span className="value">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="order-status">
                    <span className="label">Status:</span>
                    <span className={`value ${getStatusClass(order.order_status)}`}>
                      {order.order_status}
                    </span>
                  </div>
                  <div className="order-payment-status">
                    <span className="label">Payment:</span>
                    <span className={`value ${getPaymentStatusClass(order.payment_status)}`}>
                      {order.payment_status || 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="order-info">
                  <div className="info-block">
                    <h3>Shipping To</h3>
                    <p><strong>{order.customer_name}</strong></p>
                    <p>{order.shipping_address}</p>
                    <p>{order.customer_phone}</p>
                  </div>

                  <div className="info-block">
                    <h3>Order Total</h3>
                    <p className="total-amount">{formatINR(order.total_amount)}</p>
                  </div>
                </div>

                <div className="order-actions">
                  <Link to={`/order-confirmation/${order.id}`} className="view-details-btn">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
