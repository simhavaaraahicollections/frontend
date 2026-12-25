import { useState, useEffect } from 'react';
import { get } from '../services/api';
import { formatINR } from '../data';
import '../styles/Favorites.css';

function Favorites({ wish, onWish, onAdd }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [wish]);

  const fetchProducts = async () => {
    try {
      const data = await get('/products');
      const favoritedProducts = data.filter(p => wish.has(p.id));
      setProducts(favoritedProducts);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateDiscount = (price, originalPrice) => {
    if (!originalPrice || !price) return 0;
    return Math.round((1 - price / originalPrice) * 100);
  };

  if (loading) {
    return <div className="loading">Loading favorites...</div>;
  }

  return (
    <div className="favorites-page">
      <div className="favorites-container">
        <h1 className="favorites-title">My Favorites</h1>
        
        {products.length === 0 ? (
          <div className="empty-favorites">
            <p>No favorites yet. Start adding products you love!</p>
          </div>
        ) : (
          <div className="favorites-grid">
            {products.map(product => {
              const discount = calculateDiscount(product.price, product.original_price);
              return (
                <div key={product.id} className="favorite-card">
                  <div className="favorite-image-wrapper">
                    {product.image && (
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="favorite-image"
                      />
                    )}
                    {discount > 0 && (
                      <div className="discount-badge">
                        <span className="discount-icon">%</span>
                        <span className="discount-text">{discount}% OFF</span>
                      </div>
                    )}
                    <button 
                      className={`heart-btn ${wish.has(product.id) ? 'on' : ''}`}
                      onClick={() => onWish(product.id)}
                      aria-label="Remove from favorites"
                    >
                      ♡
                    </button>
                  </div>
                  <div className="favorite-info">
                    <h3 className="favorite-name">{product.name}</h3>
                    <p className="favorite-description">{product.description}</p>
                    <div className="favorite-price">
                      <span className="current-price">{formatINR(product.price)}</span>
                      {product.original_price && (
                        <span className="original-price">{formatINR(product.original_price)}</span>
                      )}
                    </div>
                    <button 
                      className="add-to-cart-btn"
                      onClick={() => onAdd(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorites;
