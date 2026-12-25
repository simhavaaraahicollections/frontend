import { useState, useEffect } from 'react';
import { get } from '../services/api';
import { formatINR } from '../data';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Products.css';

function Products() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [priceRange, setPriceRange] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [productsPerPage] = useState(12);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    // Read search query and category from URL
    const urlParams = new URLSearchParams(location.search);
    const searchParam = urlParams.get('search');
    const categoryParam = urlParams.get('category');
    
    if (searchParam) {
      setSearchQuery(searchParam);
    } else {
      setSearchQuery('');
    }
    if (categoryParam) {
      setFilter(categoryParam);
    } else {
      setFilter('all');
    }
    setCurrentPage(1);
    loadRecentlyViewed();
  }, [location.search]);

  useEffect(() => {
    fetchProducts();
  }, [filter, sort, priceRange, searchQuery, currentPage]);

  const fetchProducts = async () => {
    try {
      const queryParams = new URLSearchParams();
      
      if (sort) queryParams.append('sort', sort);
      if (filter !== 'all') queryParams.append('category', filter);
      if (searchQuery) queryParams.append('search', searchQuery);
      queryParams.append('page', currentPage);
      queryParams.append('limit', productsPerPage);
      
      if (priceRange === 'under2000') {
        queryParams.append('maxPrice', '2000');
      } else if (priceRange === '2000to5000') {
        queryParams.append('minPrice', '2000');
        queryParams.append('maxPrice', '5000');
      } else if (priceRange === 'above5000') {
        queryParams.append('minPrice', '5000');
      }

      const queryString = queryParams.toString();
      const data = await get(`/products${queryString ? '?' + queryString : ''}`);
      setProducts(data.products || data);
      setTotalProducts(data.total || 0);
      setTotalPages(data.totalPages || 1);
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

  const clearFilters = () => {
    setFilter('all');
    setPriceRange('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const loadRecentlyViewed = () => {
    try {
      const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      setRecentlyViewed(viewed);
    } catch (error) {
      console.error('Error loading recently viewed:', error);
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredProducts = products;

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  const startIndex = (currentPage - 1) * productsPerPage + 1;
  const endIndex = Math.min(currentPage * productsPerPage, totalProducts);

  return (
    <div className="products-page">
      <div className="products-container">
        <h1 className="products-title">Our Collection</h1>
        
        {searchQuery && (
          <p className="search-results-message">
            Showing results for: <strong>"{searchQuery}"</strong>
            <button 
              className="clear-search-btn"
              onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
            >
              Clear
            </button>
          </p>
        )}
        
        <div className="filter-bar">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => { setFilter('all'); setCurrentPage(1); }}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === 'Silk Sarees' ? 'active' : ''}`}
            onClick={() => { setFilter('Silk Sarees'); setCurrentPage(1); }}
          >
            Silk Sarees
          </button>
          <button 
            className={`filter-btn ${filter === 'Linen Sarees' ? 'active' : ''}`}
            onClick={() => { setFilter('Linen Sarees'); setCurrentPage(1); }}
          >
            Linen Sarees
          </button>
          <button 
            className={`filter-btn ${filter === 'Tissue Sarees' ? 'active' : ''}`}
            onClick={() => { setFilter('Tissue Sarees'); setCurrentPage(1); }}
          >
            Tissue Sarees
          </button>
          <button 
            className={`filter-btn ${filter === 'Party Wear' ? 'active' : ''}`}
            onClick={() => { setFilter('Party Wear'); setCurrentPage(1); }}
          >
            Party Wear
          </button>
        </div>

        <div className="sort-bar">
          <label>Sort by:</label>
          <select 
            value={sort} 
            onChange={(e) => setSort(e.target.value)}
            className="sort-select"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name A-Z</option>
          </select>
        </div>

        <div className="price-filter-bar">
          <label>Price Range:</label>
          <button 
            className={`price-filter-btn ${priceRange === 'all' ? 'active' : ''}`}
            onClick={() => { setPriceRange('all'); setCurrentPage(1); }}
          >
            All Prices
          </button>
          <button 
            className={`price-filter-btn ${priceRange === 'under2000' ? 'active' : ''}`}
            onClick={() => { setPriceRange('under2000'); setCurrentPage(1); }}
          >
            Under ₹2000
          </button>
          <button 
            className={`price-filter-btn ${priceRange === '2000to5000' ? 'active' : ''}`}
            onClick={() => { setPriceRange('2000to5000'); setCurrentPage(1); }}
          >
            ₹2000 - ₹5000
          </button>
          <button 
            className={`price-filter-btn ${priceRange === 'above5000' ? 'active' : ''}`}
            onClick={() => { setPriceRange('above5000'); setCurrentPage(1); }}
          >
            Above ₹5000
          </button>
          <button 
            className="clear-filters-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {totalProducts > 0 && (
          <p className="products-count">
            Showing {startIndex}-{endIndex} of {totalProducts} products
          </p>
        )}

        <div className="products-grid">
          {filteredProducts.map(product => {
            const discount = calculateDiscount(product.price, product.original_price);
            const imageUrl = product.images && product.images.length > 0 ? product.images[0].image_url : product.image;
            return (
              <div key={product.id} className="product-card">
                <Link to={`/products/${product.id}`} className="product-image-link">
                  <div className="product-image-wrapper">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="product-image"
                      />
                    )}
                    {discount > 0 && (
                      <div className="discount-badge">
                        <span className="discount-icon">%</span>
                        <span className="discount-text">{discount}% OFF</span>
                      </div>
                    )}
                    {product.badge && (
                      <span className={`product-badge ${product.badge === 'New' ? 'new' : 'best'}`}>
                        {product.badge}
                      </span>
                    )}
                  </div>
                </Link>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="product-price">
                    <span className="current-price">{formatINR(product.price)}</span>
                    {product.original_price && (
                      <span className="original-price">{formatINR(product.original_price)}</span>
                    )}
                  </div>
                  <div className="product-meta">
                    <span className="product-category">{product.category}</span>
                    <span className="product-stock">Stock: {product.stock}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div className="no-products">No products found</div>
        )}

        {/* Recently Viewed Section */}
        {recentlyViewed.length > 0 && (
          <div className="recently-viewed-section">
            <h2 className="recently-viewed-title">Recently Viewed</h2>
            <div className="recently-viewed-grid">
              {recentlyViewed.map(product => {
                const discount = calculateDiscount(product.price, product.original_price);
                const imageUrl = product.image;
                return (
                  <Link key={product.id} to={`/products/${product.id}`} className="recently-viewed-card">
                    <div className="recently-viewed-image-wrapper">
                      {imageUrl && (
                        <img
                          src={imageUrl}
                          alt={product.name}
                          className="recently-viewed-image"
                        />
                      )}
                      {discount > 0 && (
                        <div className="discount-badge-small">
                          <span className="discount-icon">%</span>
                          <span className="discount-text">{discount}% OFF</span>
                        </div>
                      )}
                    </div>
                    <div className="recently-viewed-info">
                      <h3 className="recently-viewed-name">{product.name}</h3>
                      <div className="recently-viewed-price">
                        <span className="current-price">{formatINR(product.price)}</span>
                        {product.original_price && (
                          <span className="original-price">{formatINR(product.original_price)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className="pagination-btn"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
                onClick={() => handlePageChange(page)}
              >
                {page}
              </button>
            ))}
            
            <button 
              className="pagination-btn"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;
