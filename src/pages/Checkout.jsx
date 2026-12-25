import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { post } from '../services/api';
import { formatINR } from '../data';
import '../styles/Checkout.css';

function Checkout({ cart, onClearCart }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');
  const user = token ? JSON.parse(localStorage.getItem('user') || 'null') : null;

  // Pre-fill form if user is logged in
  useState(() => {
    if (user) {
      setForm({
        customer_name: user.name || '',
        customer_email: user.email || '',
        customer_phone: user.phone_number || '',
        shipping_address: ''
      });
    }
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (cart.length === 0) {
      setError('Your cart is empty');
      setLoading(false);
      return;
    }

    try {
      const orderData = {
        customer_name: form.customer_name,
        customer_email: form.customer_email,
        customer_phone: form.customer_phone,
        shipping_address: form.shipping_address,
        cart: cart,
        total_amount: calculateTotal()
      };

      const response = await post('/orders', orderData);
      
      // Clear cart
      onClearCart();
      
      // Navigate to order confirmation
      navigate(`/order-confirmation/${response.order_id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <h1>Your cart is empty</h1>
          <button onClick={() => navigate('/products')} className="continue-shopping-btn">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <h1 className="checkout-title">Checkout</h1>
        
        {error && <p className="error-message">{error}</p>}
        
        <div className="checkout-content">
          {/* Shipping Form */}
          <div className="shipping-form-section">
            <h2>Shipping Information</h2>
            <form onSubmit={handleSubmit} className="checkout-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Enter your full name"
                />
              </div>
              
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="customer_email"
                  value={form.customer_email}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Enter your email"
                />
              </div>
              
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="customer_phone"
                  value={form.customer_phone}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Enter your phone number"
                />
              </div>
              
              <div className="form-group">
                <label>Shipping Address *</label>
                <textarea
                  name="shipping_address"
                  value={form.shipping_address}
                  onChange={handleChange}
                  required
                  className="form-textarea"
                  placeholder="Enter your complete shipping address"
                  rows="4"
                />
              </div>
              
              <button type="submit" className="place-order-btn" disabled={loading}>
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="order-summary-section">
            <h2>Order Summary</h2>
            <div className="order-items">
              {cart.map((item, index) => (
                <div key={index} className="order-item">
                  <div className="order-item-image">
                    <img 
                      src={item.selectedImage || item.image} 
                      alt={item.name} 
                    />
                  </div>
                  <div className="order-item-details">
                    <h3>{item.name}</h3>
                    <p className="order-item-quantity">Qty: {item.qty}</p>
                    {item.selectedColor && (
                      <p className="order-item-color">
                        Color: {item.selectedColor.name}
                      </p>
                    )}
                  </div>
                  <div className="order-item-price">
                    {formatINR(item.price * item.qty)}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="order-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>{formatINR(calculateTotal())}</span>
              </div>
              <div className="total-row">
                <span>Shipping</span>
                <span>FREE</span>
              </div>
              <div className="total-row grand-total">
                <span>Total</span>
                <span>{formatINR(calculateTotal())}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
