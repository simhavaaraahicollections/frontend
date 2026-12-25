import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "./Icon";
import { NAV } from "../data";

export default function Header({ cartCount, wishCount, onSearch }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [q, setQ] = useState("");

  const token = localStorage.getItem('token');
  const user = token ? JSON.parse(localStorage.getItem('user') || 'null') : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) {
      navigate(`/products?search=${encodeURIComponent(q.trim())}`);
    }
  };

  const toggleDropdown = (label) => {
    setDropdownOpen(dropdownOpen === label ? null : label);
  };

  return (
    <>
      <div className="announce">
        <span>✦ New Collection</span><span className="sep">|</span>
        <span>Complimentary Shipping on Orders Above ₹2,000</span><span className="sep">|</span>
        <span>Handcrafted with Love ✦</span>
      </div>
      <header>
        <div className="head-main">
          <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
            <Icon name="menu" />
          </button>
          <Link to="/" className="logo" aria-label="Simha Varahi Collection">
            <img src="/images/logo.png" alt="Simha Varahi Collection" className="logo-img" />
            <div><b>Simha Varahi</b><small>COLLECTION</small></div>
          </Link>
          <form className="search" onSubmit={submit} role="search">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search for sarees, collections..." aria-label="Search" />
            <button type="submit" aria-label="Search"><Icon name="search" /></button>
          </form>
          <div className="icons">
            {token ? (
              // Logged in - show user info and role-based navigation
              <>
                <span className="user-welcome">Welcome, {user?.name}</span>
                {user?.role === 'admin' ? (
                  // Admin - show Admin Panel link
                  <Link to="/admin" className="dashboard-btn admin-btn">Admin Panel</Link>
                ) : (
                  // Customer - show Dashboard link
                  <Link to="/dashboard" className="dashboard-btn">Dashboard</Link>
                )}
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </>
            ) : (
              // Not logged in - show login/register
              <>
                <Link to="/login" className="icon-btn"><Icon name="user" /><small>Login</small></Link>
                <Link to="/register" className="icon-btn"><Icon name="user" /><small>Register</small></Link>
              </>
            )}
            {user?.role !== 'admin' && (
              <>
                <Link to="/favorites" className="icon-btn"><Icon name="heart" /><small>Wishlist</small>
                  <span className="badge-count">{wishCount}</span></Link>
                <Link to="/cart" className="icon-btn"><Icon name="cart" /><small>Cart</small>
                  <span className="badge-count">{cartCount}</span></Link>
              </>
            )}
          </div>
        </div>
        {user?.role !== 'admin' && (
          <nav className={open ? "open" : ""}>
            <ul>
              {NAV.map((item, index) => {
                const [label, href] = item;
                const isDropdown = Array.isArray(href);
                
                if (isDropdown) {
                  return (
                    <li key={index} className="nav-dropdown">
                      <button 
                        className="nav-dropdown-btn"
                        onClick={() => toggleDropdown(label)}
                      >
                        {label} <Icon name="chev-d" />
                      </button>
                      <ul className={`nav-dropdown-menu ${dropdownOpen === label ? 'open' : ''}`}>
                        {href.map(([subLabel, subHref], subIndex) => (
                          <li key={subIndex}>
                            {typeof subHref === 'string' && subHref.startsWith("/") ? (
                              <Link to={subHref} onClick={() => { setOpen(false); setDropdownOpen(null); }}>{subLabel}</Link>
                            ) : (
                              <Link to={subHref.startsWith('#') ? `/${subHref}` : subHref} onClick={() => { setOpen(false); setDropdownOpen(null); }}>{subLabel}</Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                }
                
                return (
                  <li key={index}>
                    {typeof href === 'string' && href.startsWith("/") ? (
                      <Link to={href} onClick={() => setOpen(false)}>{label}</Link>
                    ) : (
                      <Link to={href.startsWith('#') ? `/${href}` : href} onClick={() => setOpen(false)}>{label}</Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
