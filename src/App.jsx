import { useState, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Sprite } from "./components/Icon";
import Header from "./components/Header";
import AdminSidebar from "./admin/components/AdminSidebar";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Favorites from "./pages/Favorites";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import Orders from "./pages/Orders";
import CustomerDashboard from "./pages/CustomerDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import AdminLayout from "./admin/components/AdminLayout";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProducts from "./admin/pages/AdminProducts";
import AdminOrders from "./admin/pages/AdminOrders";
import AdminUsers from "./admin/pages/AdminUsers";
import ProtectedRoute from "./components/ProtectedRoute";

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  const [cart, setCart] = useState([]);
  const [wish, setWish] = useState(new Set());
  const [toast, setToast] = useState("");
  const timer = useRef();

  const say = (msg) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2000);
  };

  const addToCart = (p) => {
    setCart((c) => {
      const found = c.find((x) =>
        x.id === p.id &&
        x.selectedColor?.id === p.selectedColor?.id
      );
      return found
        ? c.map((x) =>
            (x.id === p.id && x.selectedColor?.id === p.selectedColor?.id)
              ? { ...x, qty: x.qty + 1 }
              : x
          )
        : [...c, { ...p, qty: 1 }];
    });
    say(`${p.name} added to cart`);
  };

  const increaseQty = (id) => {
    setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)));
  };

  const decreaseQty = (id) => {
    setCart((c) => {
      return c
        .map((x) => {
          if (x.id === id) {
            if (x.qty > 1) {
              return { ...x, qty: x.qty - 1 };
            }
            return null;
          }
          return x;
        })
        .filter((x) => x !== null);
    });
  };

  const removeFromCart = (id) => {
    setCart((c) => c.filter((x) => x.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWish = (id) =>
    setWish((w) => {
      const next = new Set(w);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const search = (q) => {
    say(`Search for "${q}" - Use Products page to browse`);
  };

  const cartCount = cart.reduce((n, x) => n + x.qty, 0);

  return (
    <>
      <Sprite />
      {isAdmin && !isAdminRoute ? (
        // Admin logged in - show admin sidebar with normal pages
        <div className="admin-layout">
          <AdminSidebar />
          <div className="admin-main">
            <Routes>
              <Route path="/" element={<Home wish={wish} onWish={toggleWish} onAdd={addToCart} />} />
              <Route path="/services" element={<Services />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetail onAdd={addToCart} onWish={toggleWish} wish={wish} />} />
              <Route path="/favorites" element={<Favorites wish={wish} onWish={toggleWish} onAdd={addToCart} />} />
              <Route path="/cart" element={<Cart cart={cart} onIncrease={increaseQty} onDecrease={decreaseQty} onRemove={removeFromCart} onClearCart={clearCart} />} />
              <Route path="/checkout" element={<Checkout cart={cart} onClearCart={clearCart} />} />
              <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
              <Route path="/orders" element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              } />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <CustomerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/login" element={<Login/>} />
              <Route path="/register" element={<Register/>}/>
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/products" element={<AdminProducts />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/users" element={<AdminUsers />} />
            </Routes>
          </div>
        </div>
      ) : (
        // Customer layout - show header normally
        <>
          {!isAdminRoute && <Header cartCount={cartCount} wishCount={wish.size} onSearch={search} />}
          <Routes>
            <Route path="/" element={<Home wish={wish} onWish={toggleWish} onAdd={addToCart} />} />
            <Route path="/services" element={<Services />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail onAdd={addToCart} onWish={toggleWish} wish={wish} />} />
            <Route path="/favorites" element={<Favorites wish={wish} onWish={toggleWish} onAdd={addToCart} />} />
            <Route path="/cart" element={<Cart cart={cart} onIncrease={increaseQty} onDecrease={decreaseQty} onRemove={removeFromCart} onClearCart={clearCart} />} />
            <Route path="/checkout" element={<Checkout cart={cart} onClearCart={clearCart} />} />
            <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
            <Route path="/orders" element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <CustomerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/login" element={<Login/>} />
            <Route path="/register" element={<Register/>}/>
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin={true}>
                <AdminLayout>
                  <AdminDashboard/>
                </AdminLayout>
              </ProtectedRoute>
            }/>
            <Route path="/admin/products" element={
              <ProtectedRoute requireAdmin={true}>
                <AdminLayout>
                  <AdminProducts/>
                </AdminLayout>
              </ProtectedRoute>
            }/>
            <Route path="/admin/orders" element={
              <ProtectedRoute requireAdmin={true}>
                <AdminLayout>
                  <AdminOrders/>
                </AdminLayout>
              </ProtectedRoute>
            }/>
            <Route path="/admin/users" element={
              <ProtectedRoute requireAdmin={true}>
                <AdminLayout>
                  <AdminUsers/>
                </AdminLayout>
              </ProtectedRoute>
            }/>
          </Routes>
        </>
      )}
      <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
