import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { get, post } from '../services/api';
import { formatINR } from '../data';
import StarRating from '../components/StarRating';
import '../styles/ProductDetail.css';

function ProductDetail({ onAdd, onWish, wish }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [colorStock, setColorStock] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState({ average_rating: 0, total_reviews: 0 });
  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchRelatedProducts();
      fetchReviews();
      fetchAverageRating();
    }
  }, [id]);

  useEffect(() => {
    // Get logged-in user
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
  }, []);

  useEffect(() => {
    if (product) {
      // Set initial image (primary or first image, or fallback to legacy image)
      if (product.images && product.images.length > 0) {
        const primary = product.images.find(img => img.is_primary);
        setSelectedImage(primary ? primary.image_url : product.images[0].image_url);
      } else if (product.image) {
        setSelectedImage(product.image);
      }

      // Set initial color and stock
      if (product.colors && product.colors.length > 0) {
        setSelectedColor(product.colors[0]);
        setColorStock(product.colors[0].stock);
      } else {
        setColorStock(product.stock || 0);
      }

      // Add to recently viewed
      addToRecentlyViewed(product);
    }
  }, [product]);

  const addToRecentlyViewed = (product) => {
    try {
      const recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      
      // Remove if already exists (to move to top)
      const filtered = recentlyViewed.filter((p) => p.id !== product.id);
      
      // Add to beginning with only essential data
      const productSummary = {
        id: product.id,
        name: product.name,
        price: product.price,
        original_price: product.original_price,
        image: product.images && product.images.length > 0 ? product.images[0].image_url : product.image,
        category: product.category
      };
      
      // Keep only last 6 viewed products
      const updated = [productSummary, ...filtered].slice(0, 6);
      
      localStorage.setItem('recentlyViewed', JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving to recently viewed:', error);
    }
  };

  const fetchProduct = async () => {
    try {
      const data = await get('/products');
      const found = data.find(p => p.id === parseInt(id));
      setProduct(found);
    } catch (err) {
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProducts = async () => {
    try {
      const data = await get(`/products/${id}/related`);
      setRelatedProducts(data);
    } catch (err) {
      console.error('Error fetching related products:', err);
    }
  };

  const fetchReviews = async () => {
    try {
      const data = await get(`/reviews/products/${id}/reviews`);
      setReviews(data);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const data = await get(`/reviews/products/${id}/average-rating`);
      setAverageRating(data);
    } catch (err) {
      console.error('Error fetching average rating:', err);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to submit a review');
      return;
    }
    if (userRating === 0) {
      alert('Please select a rating');
      return;
    }

    try {
      await post('/reviews', {
        product_id: parseInt(id),
        rating: userRating,
        review_text: reviewText
      });

      alert('Review submitted successfully!');
      setUserRating(0);
      setReviewText('');
      setShowReviewForm(false);
      fetchReviews();
      fetchAverageRating();
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('Failed to submit review. You may have already reviewed this product.');
    }
  };

  const calculateDiscount = (price, originalPrice) => {
    if (!originalPrice || !price) return 0;
    return Math.round((1 - price / originalPrice) * 100);
  };

  const handleColorSelect = (color) => {
    setSelectedColor(color);
    setColorStock(color.stock);
    setQuantity(1); // Reset quantity when color changes
  };

  const handleAddToCart = () => {
    const productWithSelection = {
      ...product,
      selectedColor: selectedColor,
      selectedImage: selectedImage
    };
    onAdd(productWithSelection);
  };

  const handleShare = async (platform) => {
    const productUrl = window.location.href;
    const productName = product.name;
    const productDescription = product.description || '';

    const shareData = {
      title: productName,
      text: productDescription,
      url: productUrl
    };

    try {
      if (navigator.share && platform === 'native') {
        await navigator.share(shareData);
        return;
      }

      let shareUrl = '';
      switch (platform) {
        case 'whatsapp':
          shareUrl = `https://wa.me/?text=${encodeURIComponent(`${productName} - ${productUrl}`)}`;
          window.open(shareUrl, '_blank');
          break;
        case 'facebook':
          shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`;
          window.open(shareUrl, '_blank', 'width=600,height=400');
          break;
        case 'twitter':
          shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(productName)}&url=${encodeURIComponent(productUrl)}`;
          window.open(shareUrl, '_blank', 'width=600,height=400');
          break;
        case 'copy':
          await navigator.clipboard.writeText(productUrl);
          alert('Link copied to clipboard!');
          break;
        default:
          if (navigator.share) {
            await navigator.share(shareData);
          }
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading product...</div>;
  }

  if (!product) {
    return <div className="product-detail-page">
      <div className="product-detail-container">
        <h1>Product not found</h1>
        <Link to="/products" className="back-btn">Back to Products</Link>
      </div>
    </div>;
  }

  const discount = calculateDiscount(product.price, product.original_price);

  return (
    <div className="product-detail-page">
      <div className="product-detail-container">
        <Link to="/products" className="back-link">← Back to Products</Link>
        
        <div className="product-detail-content">
          <div className="product-image-section">
            {selectedImage && (
              <img 
                src={selectedImage} 
                alt={product.name} 
                className="product-detail-image"
              />
            )}
            {discount > 0 && (
              <div className="discount-badge-large">
                <span className="discount-icon">%</span>
                <span className="discount-text">{discount}% OFF</span>
              </div>
            )}
            {product.badge && (
              <span className={`product-badge-large ${product.badge === 'New' ? 'new' : 'best'}`}>
                {product.badge}
              </span>
            )}
            
            {/* Image Gallery Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="image-gallery">
                {product.images.map((img, index) => (
                  <img
                    key={index}
                    src={img.image_url}
                    alt={`Thumbnail ${index}`}
                    className={`thumbnail ${selectedImage === img.image_url ? 'active' : ''}`}
                    onClick={() => setSelectedImage(img.image_url)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="product-info-section">
            <span className="product-category-detail">{product.category}</span>
            <h1 className="product-name-detail">{product.name}</h1>
            
            <div className="product-price-detail">
              <span className="current-price-detail">{formatINR(product.price)}</span>
              {product.original_price && (
                <span className="original-price-detail">{formatINR(product.original_price)}</span>
              )}
              {discount > 0 && (
                <span className="discount-text-detail">({discount}% Off)</span>
              )}
            </div>

            <p className="product-description-detail">{product.description}</p>

            {/* Color Selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="color-selector-section">
                <label htmlFor="color-select">Color:</label>
                <select
                  id="color-select"
                  className="color-dropdown"
                  value={selectedColor ? selectedColor.id : ''}
                  onChange={(e) => {
                    const color = product.colors.find(c => c.id === parseInt(e.target.value));
                    if (color) handleColorSelect(color);
                  }}
                >
                  <option value="">Select a color</option>
                  {product.colors.map((color) => (
                    <option key={color.id} value={color.id}>
                      {color.name}
                    </option>
                  ))}
                </select>
                {selectedColor && (
                  <div className="selected-color-preview">
                    <span
                      className="color-preview-swatch"
                      style={{ backgroundColor: selectedColor.code }}
                    ></span>
                    <span className="selected-color-name">
                      Selected: {selectedColor.name}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="product-meta-detail">
              <div className="meta-item">
                <span className="meta-label">Category:</span>
                <span className="meta-value">{product.category}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Stock:</span>
                <span className="meta-value">{colorStock} available</span>
              </div>
            </div>

            <div className="quantity-selector">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="quantity-btn"
                >
                  -
                </button>
                <span className="quantity-value">{quantity}</span>
                <button 
                  onClick={() => setQuantity(Math.min(colorStock, quantity + 1))}
                  className="quantity-btn"
                >
                  +
                </button>
              </div>
            </div>

            <div className="action-buttons">
              <button className="add-to-cart-btn" onClick={handleAddToCart}>Add to Cart</button>
              <button
                className={`wishlist-btn ${wish && wish.has(product.id) ? 'active' : ''}`}
                onClick={() => onWish(product.id)}
              >
                {wish && wish.has(product.id) ? '♥ In Wishlist' : '♡ Add to Wishlist'}
              </button>
            </div>

            {/* Social Share Buttons */}
            <div className="share-section">
              <span className="share-label">Share:</span>
              <div className="share-buttons">
                <button
                  className="share-btn share-btn-whatsapp"
                  onClick={() => handleShare('whatsapp')}
                  title="Share on WhatsApp"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </button>
                <button
                  className="share-btn share-btn-facebook"
                  onClick={() => handleShare('facebook')}
                  title="Share on Facebook"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </button>
                <button
                  className="share-btn share-btn-twitter"
                  onClick={() => handleShare('twitter')}
                  title="Share on X (Twitter)"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </button>
                <button
                  className="share-btn share-btn-copy"
                  onClick={() => handleShare('copy')}
                  title="Copy link"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="related-products-section">
            <h2 className="related-products-title">You may also like</h2>
            <div className="related-products-grid">
              {relatedProducts.map(relatedProduct => {
                const relatedDiscount = calculateDiscount(relatedProduct.price, relatedProduct.original_price);
                const relatedImageUrl = relatedProduct.images && relatedProduct.images.length > 0 
                  ? relatedProduct.images[0].image_url 
                  : relatedProduct.image;
                return (
                  <Link key={relatedProduct.id} to={`/products/${relatedProduct.id}`} className="related-product-card">
                    <div className="related-product-image-wrapper">
                      {relatedImageUrl && (
                        <img
                          src={relatedImageUrl}
                          alt={relatedProduct.name}
                          className="related-product-image"
                        />
                      )}
                      {relatedDiscount > 0 && (
                        <div className="discount-badge-small">
                          <span className="discount-icon">%</span>
                          <span className="discount-text">{relatedDiscount}% OFF</span>
                        </div>
                      )}
                    </div>
                    <div className="related-product-info">
                      <h3 className="related-product-name">{relatedProduct.name}</h3>
                      <div className="related-product-price">
                        <span className="current-price">{formatINR(relatedProduct.price)}</span>
                        {relatedProduct.original_price && (
                          <span className="original-price">{formatINR(relatedProduct.original_price)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Product Reviews Section */}
        <div className="reviews-section">
          <h2 className="reviews-title">Customer Reviews</h2>

          {/* Average Rating Display */}
          <div className="average-rating-display">
            <div className="rating-summary">
              <div className="average-rating-value">
                {averageRating.average_rating > 0 ? averageRating.average_rating : 'No ratings'}
              </div>
              <StarRating rating={averageRating.average_rating} size="large" />
              <div className="total-reviews">
                {averageRating.total_reviews} {averageRating.total_reviews === 1 ? 'review' : 'reviews'}
              </div>
            </div>
            {user && (
              <button
                className="write-review-btn"
                onClick={() => setShowReviewForm(!showReviewForm)}
              >
                {showReviewForm ? 'Cancel' : 'Write a Review'}
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && user && (
            <form className="review-form" onSubmit={handleSubmitReview}>
              <div className="rating-input">
                <label>Your Rating:</label>
                <StarRating
                  rating={userRating}
                  onRatingChange={setUserRating}
                  interactive={true}
                  size="large"
                />
              </div>
              <div className="review-text-input">
                <label>Your Review:</label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={4}
                  required
                />
              </div>
              <button type="submit" className="submit-review-btn">Submit Review</button>
            </form>
          )}

          {/* Reviews List */}
          <div className="reviews-list">
            {reviews.length === 0 ? (
              <p className="no-reviews">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-name">{review.user_name}</div>
                    <StarRating rating={review.rating} size="small" />
                    <div className="review-date">
                      {new Date(review.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  {review.review_text && (
                    <p className="review-text">{review.review_text}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
