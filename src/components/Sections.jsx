import { Icon } from "./Icon";
import { Link } from "react-router-dom";
import { CATEGORIES, formatINR } from "../data";
import { get } from "../services/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function Benefits() {
  const items = [
    ["truck", "Free Shipping", "On orders above ₹2,000"],
    ["shield", "Secure Payments", "100% safe and trusted"],
    ["box", "Easy Returns", "7-day return policy"],
    ["headset", "Customer Support", "Mon – Sat, 9 AM – 7 PM"],
  ];
  return (
    <div className="benefits">
      <div className="wrap">
        {items.map(([icon, t, s]) => (
          <div className="benefit" key={t}>
            <Icon name={icon} />
            <div><b>{t}</b><span>{s}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Categories() {
  const sareeCategories = ['Silk Sarees', 'Linen Sarees', 'Tissue Sarees'];
  
  return (
    <section className="block" id="categories">
      <div className="wrap">
        <div className="title"><h2>Shop by Category</h2><p>Explore our curated saree collections</p></div>
        <div className="cats">
          {CATEGORIES.map((c) => {
            const isSareeCategory = sareeCategories.includes(c.name);
            const categoryParam = c.name === 'New Arrivals' ? '' : `?category=${encodeURIComponent(c.name)}`;
            return (
              <Link to={`/products${categoryParam}`} className={`cat ${isSareeCategory ? 'cat-saree-highlight' : ''}`} key={c.name}>
                <div className="ph">
                  <img 
                    src={c.img} 
                    alt={c.name} 
                    loading="lazy"
                  />
                </div>
                <div className="lbl">{c.name} <Icon name="arrow-r" /></div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ProductCard({ p, wished, onWish, onAdd }) {
  const off = p.original_price ? Math.round((1 - p.price / p.original_price) * 100) : 0;
  const imageUrl = p.images && p.images.length > 0 ? p.images[0].image_url : p.image;
  return (
    <article className="card">
      <Link to={`/products/${p.id}`} className="img-link">
        <div className="img">
          <img 
            src={imageUrl || ''} 
            alt={p.name || 'Product'} 
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.style.background = `linear-gradient(160deg,${p.grad || '#f5f5f5,#e0e0e0'})`;
            }}
          />
          {p.badge && <span className={`tag ${p.badge === "New" ? "new" : "best"}`}>{p.badge}</span>}
        </div>
      </Link>
      <button className={`heart ${wished ? "on" : ""}`} onClick={() => onWish(p.id)} aria-label="Add to wishlist">
        <Icon name="heart" />
      </button>
      <div className="info">
        <h3>{p.name}</h3>
        <div className="price"><b>{formatINR(p.price)}</b>{p.original_price && <s>{formatINR(p.original_price)}</s>}{off > 0 && <em>({off}% Off)</em>}</div>
        <button className="add" onClick={() => onAdd(p)}>Add to Cart</button>
      </div>
    </article>
  );
}

export function NewArrivals({ wish, onWish, onAdd }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await get('/products');
      // Handle both array and object with products property format
      const productsArray = Array.isArray(data) ? data : (data.products || data.rows || []);
      setProducts(productsArray);
    } catch (err) {
      console.error('Error fetching products:', err);
      setProducts([]);
    }
  };

  return (
    <div className="wrap">
      <div className="title"><h2>New Arrivals</h2><p>Fresh designs for your special moments</p></div>
      <div className="grid">
        {products && products.length > 0 ? (
          products.map((p) => (
            <ProductCard key={p.id} p={p} wished={wish.has(p.id)} onWish={onWish} onAdd={onAdd} />
          ))
        ) : (
          <p>Loading products...</p>
        )}
      </div>
    </div>
  );
}

export function FestiveBanner() {
  const lamp = { stroke: "var(--gold)", strokeWidth: 1 };
  return (
    <div className="banner">
      <Icon name="lamp" className="i diya l" style={lamp} />
      <div className="in">
        <small>— FESTIVE SPECIAL —</small>
        <h2>Up to 30% Off</h2>
        <p>On Select Collections</p>
        <Link to="/products" className="btn">Shop Now <Icon name="arrow-r" /></Link>
      </div>
      <Icon name="lamp" className="i diya r" style={lamp} />
    </div>
  );
}

export function Story() {
  return (
    <div className="story" id="story">
      <div className="photo" role="img" aria-label="Traditional handloom weaving" />
      <div className="txt">
        <h2>Our Story</h2>
        <p>At Simha Varahi Collection, we celebrate India's rich textile heritage by bringing you finely crafted sarees that blend tradition, artistry and modern elegance.</p>
        <Link to="/services" className="btn">Know More <Icon name="arrow-r" /></Link>
      </div>
    </div>
  );
}

export function Promise() {
  const items = [
    ["gem", "Premium Quality", "Authentic & handpicked"],
    ["lotus", "Traditional Craft", "Weavers & artisans support"],
    ["award", "Curated Collections", "For every occasion"],
    ["leaf", "Timeless Styles", "Classic yet contemporary"],
  ];
  return (
    <section className="block">
      <div className="wrap">
        <div className="title"><h2>Our Promise</h2></div>
        <div className="promise">
          {items.map(([icon, t, s]) => (
            <div key={t}><Icon name={icon} /><b>{t}</b><span>{s}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer id="contact">
      <div className="wrap fgrid">
        <div>
          <Link to="/" className="logo">
            <img src="/images/logo.png" alt="Simha Varahi Collection" className="logo-img" />
            <div><b>Simha Varahi</b><small>COLLECTION</small></div>
          </Link>
          <p>Divine Grace • Timeless Tradition. Finely crafted sarees that blend heritage, artistry and modern elegance.</p>
        </div>
        <div><h4>Quick Links</h4><ul>
          <li><Link to="/">Home</Link></li><li><Link to="/products">New Arrivals</Link></li>
          <li><Link to="/products">Best Sellers</Link></li><li><Link to="/services">Services</Link></li><li><Link to="/#story">About Us</Link></li>
          <li><Link to="/#contact">Contact</Link></li></ul></div>
        <div><h4>Saree Categories</h4><ul>
          <li><Link to="/products?category=Silk Sarees">Silk Sarees</Link></li><li><Link to="/products?category=Linen Sarees">Linen Sarees</Link></li>
          <li><Link to="/products?category=Tissue Sarees">Tissue Sarees</Link></li><li><Link to="/products?category=Party Wear">Party Wear</Link></li></ul></div>
        <div><h4>Customer Support</h4><ul>
          <li>Mon – Sat, 9 AM – 7 PM</li><li><Link to="/services">Shipping &amp; Returns</Link></li>
          <li><Link to="/services">Track Your Order</Link></li><li><Link to="/services">FAQs</Link></li></ul></div>
      </div>
      <div className="copy">© {new Date().getFullYear()} Simha Varahi Collection. All rights reserved.</div>
    </footer>
  );
}
