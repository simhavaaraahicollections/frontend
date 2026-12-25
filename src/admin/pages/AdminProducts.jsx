import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { post, get, put, del, uploadMultiple } from '../../services/api';
import '../styles/AdminProducts.css';

function AdminProducts() {
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    original_price: '',
    category: 'Silk Sarees',
    badge: '',
    fabric: '',
    images: [],
    colors: [],
    stock: '10'
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [colors, setColors] = useState([]);
  const [newColor, setNewColor] = useState({ name: '', code: '#000000', stock: 10 });
  const [params] = useSearchParams();
  const query = (params.get('search') || '').toLowerCase();
  const visibleProducts = products.filter(product => product.name?.toLowerCase().includes(query));

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleMultipleImages = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(files);
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const uploadMultipleImages = async () => {
    if (imageFiles.length === 0) return [];
    
    const data = await uploadMultiple('/upload/multiple', imageFiles);
    return data.urls.map((url, index) => ({ url, is_primary: index === 0 }));
  };

  const addColor = () => {
    if (newColor.name && newColor.code) {
      setColors([...colors, { ...newColor }]);
      setNewColor({ name: '', code: '#000000', stock: 10 });
    }
  };

  const removeColor = (index) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('📝 Submitting form...');
      console.log('Editing ID:', editingId);
      console.log('Form data:', form);
      console.log('Colors:', colors);

      const uploadedImages = await uploadMultipleImages();

      const productData = {
        ...form,
        images: uploadedImages.length > 0 ? uploadedImages : form.images,
        colors: colors
      };

      console.log('Submitting product data:', productData);

      if (editingId) {
        console.log('🔄 Updating product ID:', editingId);
        const response = await put(`/products/${editingId}`, productData);
        console.log('Update response:', response);
        alert('Product updated!');
      } else {
        const response = await post('/products', productData);
        console.log('Add response:', response);
        alert('Product added!');
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      console.error('❌ Error saving product:', err);
      console.error('Error response:', err.response?.data);
      alert(`Error saving product: ${err.response?.data?.message || err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      price: '',
      original_price: '',
      category: 'Silk Sarees',
      badge: '',
      fabric: '',
      images: [],
      colors: [],
      stock: '10'
    });
    setImageFiles([]);
    setImagePreviews([]);
    setColors([]);
    setNewColor({ name: '', code: '#000000', stock: 10 });
    setEditingId(null);
  };

  const handleEdit = (product) => {
    console.log('📝 Editing product:', product);
    setImageFiles([]);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      original_price: product.original_price || '',
      category: product.category || 'Silk Sarees',
      badge: product.badge || '',
      fabric: product.fabric || '',
      images: product.images || [],
      colors: product.colors || [],
      stock: product.stock || '10'
    });
    setEditingId(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product.images && product.images.length > 0) {
      setImagePreviews(product.images.map(img => img.image_url));
    }
    setColors(product.colors || []);
    console.log('✅ Form set for editing');
  };

  const fetchProducts = async () => {
    try {
      const data = await get('/products');
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    
    try {
      await del(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert('Error deleting product');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="admin-products-page">
      <div className="products-page-heading">
        <div>
          <h1 className="admin-title">Products</h1>
          <p>Manage your collection and product inventory.</p>
        </div>
        <span className="products-total">{products.length} products</span>
      </div>
        
        <section className="admin-section product-form-section">
          <div className="product-section-heading">
            <div>
              <span className="product-eyebrow">PRODUCT DETAILS</span>
              <h2>{editingId ? 'Update Product' : 'Add Product'}</h2>
            </div>
            <span className="product-form-status">{editingId ? `Editing #${editingId}` : 'New listing'}</span>
          </div>
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Product Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} className="form-input" required />
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} className="form-input" />
            </div>
            
            <div className="form-group">
              <label>Price</label>
              <input type="number" name="price" value={form.price} onChange={handleChange} className="form-input" required />
            </div>
            
            <div className="form-group">
              <label>Original Price</label>
              <input type="number" name="original_price" value={form.original_price} onChange={handleChange} className="form-input" />
            </div>
            
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="form-input">
                <option>Silk Sarees</option>
                <option>Linen Sarees</option>
                <option>Tissue Sarees</option>
                <option>Party Wear</option>
                <option>New Arrivals</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Badge</label>
              <select name="badge" value={form.badge} onChange={handleChange} className="form-input">
                <option value="">None</option>
                <option>New</option>
                <option>Bestseller</option>
                <option>Sale</option>
              </select>
            </div>

            <div className="form-group">
              <label>Fabric</label>
              <select name="fabric" value={form.fabric} onChange={handleChange} className="form-input">
                <option value="">Select Fabric</option>
                <option>Cotton</option>
                <option>Linen Cotton</option>
                <option>Silk</option>
                <option>Tissue</option>
                <option>Benaras</option>
                <option>Pattu</option>
                <option>Ho Crape</option>
                <option>Crepe Silk</option>
                <option>Jakata Silk</option>
                <option>Lenin Cotton</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Product Images (Multiple)</label>
              <input 
                type="file" 
                accept="image/*"
                multiple
                onChange={handleMultipleImages}
                className="form-input"
              />
              {imagePreviews.length > 0 && (
                <div className="image-previews">
                  {imagePreviews.map((preview, index) => (
                    <img key={index} src={preview} alt={`Preview ${index}`} className="preview-img" />
                  ))}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label>Colors</label>
              <div className="color-picker">
                <input
                  type="text"
                  placeholder="Color name (e.g., Red)"
                  value={newColor.name}
                  onChange={(e) => setNewColor({ ...newColor, name: e.target.value })}
                  className="color-input"
                />
                <input
                  type="color"
                  value={newColor.code}
                  onChange={(e) => setNewColor({ ...newColor, code: e.target.value })}
                  className="color-picker-input"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={newColor.stock}
                  onChange={(e) => setNewColor({ ...newColor, stock: parseInt(e.target.value) || 0 })}
                  className="color-stock-input"
                />
                <button type="button" onClick={addColor} className="add-color-btn">Add Color</button>
              </div>
              {colors.length > 0 && (
                <div className="color-list">
                  {colors.map((color, index) => (
                    <div key={index} className="color-item">
                      <span 
                        className="color-swatch" 
                        style={{ backgroundColor: color.code }}
                      ></span>
                      <span className="color-name">{color.name}</span>
                      <span className="color-stock">Stock: {color.stock}</span>
                      <button type="button" onClick={() => removeColor(index)} className="remove-color-btn">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="form-group">
              <label>Stock</label>
              <input type="number" name="stock" value={form.stock} onChange={handleChange} className="form-input" />
            </div>
            
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Saving...' : (editingId ? 'Update Product' : 'Add Product')}
            </button>
            
            {editingId && (
              <button type="button" onClick={resetForm} className="cancel-btn">
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="admin-section products-panel">
          <div className="products-toolbar">
            <div>
              <h2>Product catalogue</h2>
              <p>Browse and manage items in your store.</p>
            </div>
            <span className="products-result-count">
              {visibleProducts.length} {visibleProducts.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <div className="products-list">
            {visibleProducts.length === 0 && (
              <p className="products-empty-state">
                {query ? 'No products match your search.' : 'No products added yet.'}
              </p>
            )}
            {visibleProducts.map(product => (
              <article key={product.id} className="product-item">
                <div className="product-image-wrap">
                {product.images && product.images.length > 0 ? (
                  <img className="product-image" src={product.images[0].image_url} alt={product.name} />
                ) : (
                  <div className="product-image-placeholder">Image unavailable</div>
                )}
                {product.badge && <span className="product-badge">{product.badge}</span>}
                </div>
                <div className="product-card-content">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="price">₹{Number(product.price).toLocaleString('en-IN')}</p>
                  <div className="product-meta">
                    <span>{product.category || 'Uncategorized'}</span>
                    <span className="product-stock">{product.stock ?? 0} in stock</span>
                  </div>
                {product.colors && product.colors.length > 0 && (
                  <div className="product-colors">
                    {product.colors.map((color, index) => (
                      <span key={index} className="color-dot" style={{ backgroundColor: color.code }} title={color.name}></span>
                    ))}
                  </div>
                )}
                <div className="product-actions">
                  <Link to={`/products/${product.id}`} className="view-btn">View</Link>
                  <button onClick={() => handleEdit(product)} className="edit-btn">Edit</button>
                  <button onClick={() => deleteProduct(product.id)} className="delete-btn">Delete</button>
                </div>
                </div>
              </article>
            ))}
          </div>
        </section>
    </div>
  );
}

export default AdminProducts;