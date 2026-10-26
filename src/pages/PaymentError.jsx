import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import PaymentAlert from '../components/PaymentAlert';

export default function PaymentError() {
  const { state } = useLocation();
  const navigate = useNavigate();
  return (
    <main className="container py-5" style={{ maxWidth: 680 }}>
      <PaymentAlert status="error" message={state?.message} />
      <p>Tu carrito sigue guardado: no se realizó ningún cobro.</p>
      <div className="d-flex gap-2 flex-wrap">
        <Button variant="success" onClick={() => navigate('/checkout')}>🔄 Reintentar pago</Button>
        <Link to="/carrito" className="btn btn-outline-secondary fw-bold">Volver al carrito</Link>
      </div>
    </main>
  );
}
