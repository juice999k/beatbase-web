import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToHash from './components/ScrollToHash';
import Home from './pages/Home';
import Contact from './pages/Contact';
import Catalog from './pages/Catalog';
import CategoryView from './pages/CategoryView';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentError from './pages/PaymentError';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Dashboard from './pages/admin/Dashboard';
import ManageProducts from './pages/admin/ManageProducts';
import ManageOrders from './pages/admin/ManageOrders';
import ManageUsers from './pages/admin/ManageUsers';

export default function App() {
  return (
    <>
      <ScrollToHash />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="catalogo" element={<Catalog />} />
          <Route path="categoria/:categoryId" element={<CategoryView />} />
          <Route path="producto/:id" element={<ProductDetail />} />
          <Route path="carrito" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="pago-exitoso/:orderId" element={<PaymentSuccess />} />
          <Route path="pago-error" element={<PaymentError />} />
          <Route path="contacto" element={<Contact />} />
          <Route path="login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin" element={<ProtectedRoute roles={['Admin','Vendedor']}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<ProtectedRoute role="Admin"><Dashboard /></ProtectedRoute>} />
          <Route path="usuarios" element={<ProtectedRoute role="Admin"><ManageUsers /></ProtectedRoute>} />
          <Route path="planes" element={<ManageProducts />} />
          <Route path="ordenes" element={<ManageOrders />} />
        </Route>
      </Routes>
    </>
  );
}
