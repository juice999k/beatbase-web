import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout() {
  return (
    <>
      <Navbar />
      <div className="admin-shell">
        <AdminSidebar />
        <main className="admin-content p-4">
          <Outlet />
        </main>
      </div>
    </>
  );
}
