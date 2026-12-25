import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import './AdminLayout.css';

function AdminLayout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-layout">
      <AdminSidebar open={open} onClose={() => setOpen(false)} />
      {open && (
        <button
          className="admin-backdrop"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="admin-main">
        <AdminHeader onMenu={() => setOpen(true)} />
        <main className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
