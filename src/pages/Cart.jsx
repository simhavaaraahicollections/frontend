import { formatINR } from '../data';
import '../styles/Cart.css';
import { Link, useNavigate } from 'react-router-dom';

function Cart({ cart, onIncrease, onDecrease, onRemove, onClearCart }) {
  const navigate = useNavigate();
  const calculateSubtotal = (price, quantity) => {
    return price * quantity;
  };

  const calculateCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.qty), 0);
  };

  const calculateDiscount = (originalPrice, price, quantity) => {
    if (!originalPrice) return 0;
    const discount = (originalPrice - price) * quantity;
    return Math.max(0, discount); // Ensure discount is never negative
  };

  const cartTotal = calculateCartTotal();
  const totalDiscount = cart.reduce((total, item) => 
    total + calculateDiscount(item.original_price, item.price, item.qty), 0
  );

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <h1 className="cart-title">Shopping Cart</h1>
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <Link to="/products" className="continue-shopping">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1 className="cart-title">Shopping Cart ({cart.length} {cart.length === 1 ? 'item' : 'items'})</h1>
        
        <div className="cart-content">
          <div className="cart-items">
            {cart.map((item, index) => (
              <div key={`${item.id}-${item.selectedColor?.id || index}`} className="cart-item">
                <div className="cart-item-image">
                  {(item.selectedImage || item.image) && <img src={item.selectedImage || item.image} alt={item.name} />}
                </div>
                
                <div className="cart-item-details">
                  <h3 className="cart-item-name">{item.name}</h3>
                  <p className="cart-item-price">{formatINR(item.price)}</p>
                  
                  {item.selectedColor && (
                    <div className="cart-item-color">
                      <span 
                        className="color-swatch" 
                        style={{ backgroundColor: item.selectedColor.code }}
                      ></span>
                      <span className="color-name">{item.selectedColor.name}</span>
                    </div>
                  )}
                  
                  <div className="quantity-controls">
                    <button 
                      className="qty-btn"
                      onClick={() => onDecrease(item.id)}
                      disabled={item.qty === 1}
                    >
                      -
                    </button>
                    <span className="qty-value">{item.qty}</span>
                    <button 
                      className="qty-btn"
                      onClick={() => onIncrease(item.id)}
                    >
                      +
                    </button>
                  </div>
                  
                  <p className="cart-item-subtotal">
                    Subtotal: {formatINR(calculateSubtotal(item.price, item.qty))}
                  </p>
                  
                  <button 
                    className="remove-btn"
                    onClick={() => onRemove(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="cart-summary">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(cartTotal)}</span>
            </div>
            
            {totalDiscount > 0 && (
              <div className="summary-row discount">
                <span>Discount</span>
                <span>-{formatINR(totalDiscount)}</span>
              </div>
            )}
            
            <div className="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatINR(cartTotal - totalDiscount)}</span>
            </div>
            
            <button className="checkout-btn" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </button>
            
            <Link to="/products" className="continue-shopping">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
