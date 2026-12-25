import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { get } from '../services/api';
import { formatINR } from '../data';
import '../styles/OrderConfirmation.css';

function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const data = await get(`/orders/${id}`);
      setOrder(data.order);
      setItems(data.items);
    } catch (err) {
      console.error('Error fetching order:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="order-confirmation-page">
        <div className="confirmation-container">
          <h1>Order not found</h1>
          <Link to="/products" className="continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-confirmation-page">
      <div className="confirmation-container">
        <div className="success-icon">✓</div>
        <h1 className="confirmation-title">Order Placed Successfully!</h1>
        <p className="confirmation-message">
          Thank you for your purchase. Your order has been received and is being processed.
        </p>

        <div className="order-details-card">
          <h2>Order Details</h2>
          
          <div className="order-info-grid">
            <div className="info-item">
              <span className="info-label">Order ID:</span>
              <span className="info-value">#{order.id}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Order Date:</span>
              <span className="info-value">
                {new Date(order.created_at).toLocaleDateString()}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Status:</span>
              <span className={`info-value status-${order.order_status}`}>
                {order.order_status}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Payment Status:</span>
              <span className={`info-value payment-${order.payment_status}`}>
                {order.payment_status || 'Pending'}
              </span>
            </div>
          </div>

          <div className="shipping-info">
            <h3>Shipping Information</h3>
            <p><strong>Name:</strong> {order.customer_name}</p>
            <p><strong>Email:</strong> {order.customer_email}</p>
            <p><strong>Phone:</strong> {order.customer_phone}</p>
            <p><strong>Address:</strong> {order.shipping_address}</p>
          </div>

          <div className="order-items-list">
            <h3>Order Items</h3>
            {items.map((item, index) => (
              <div key={index} className="order-item-row">
                <div className="item-image">
                  {item.product_image ? (
                    <img src={item.product_image} alt={item.product_name} />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>
                <div className="item-details">
                  <h4>{item.product_name}</h4>
                  <p>Qty: {item.quantity}</p>
                  {item.color_name && (
                    <p>Color: {item.color_name}</p>
                  )}
                </div>
                <div className="item-price">
                  {formatINR(item.subtotal)}
                </div>
              </div>
            ))}
          </div>

          <div className="order-totals">
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatINR(order.total_amount)}</span>
            </div>
            <div className="total-row">
              <span>Shipping</span>
              <span>FREE</span>
            </div>
            <div className="total-row grand-total">
              <span>Total</span>
              <span>{formatINR(order.total_amount)}</span>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <Link to="/products" className="continue-shopping-btn">
            Continue Shopping
          </Link>
          <Link to="/orders" className="view-orders-btn">
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
