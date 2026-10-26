import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useCart } from '../context/CartContext';
import { quantityUnit } from '../utils/cartUtils';
import { formatCLP } from '../utils/format';

export default function Cart() {
  const { items, total, subtotalOf, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  return (
    <main className="container py-5">
      <h1 className="page-title mb-4">🛒 Carrito de compras</h1>

      {items.length === 0 ? (
        <div className="alert alert-info" role="alert">
          <p className="mb-2"><strong>Tu carrito está vacío.</strong></p>
          <Link to="/catalogo" className="btn btn-success">Explorar planes</Link>
        </div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table align-middle bg-white shadow-sm">
              <thead className="table-dark">
                <tr><th>Servicio</th><th>Precio unitario</th><th style={{ width: 190 }}>Cantidad / Meses</th><th>Subtotal</th><th /></tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td><strong>{it.name}</strong><br /><small className="text-muted">/ {it.period}</small></td>
                    <td>{formatCLP(it.price)}</td>
                    <td>
                      <div className="input-group input-group-sm">
                        <button type="button" className="btn btn-outline-secondary" aria-label={`Disminuir ${it.name}`} onClick={() => updateQuantity(it.id, it.quantity - 1)}>−</button>
                        <input type="number" min="1" max="99" className="form-control text-center" aria-label={`Cantidad de ${it.name}`} value={it.quantity} onChange={(e) => updateQuantity(it.id, e.target.value)} />
                        <button type="button" className="btn btn-outline-secondary" aria-label={`Aumentar ${it.name}`} onClick={() => updateQuantity(it.id, it.quantity + 1)}>+</button>
                      </div>
                      <small className="text-muted">{quantityUnit(it)}</small>
                    </td>
                    <td><strong>{formatCLP(subtotalOf(it))}</strong></td>
                    <td className="text-end"><Button variant="outline-danger" size="sm" onClick={() => removeFromCart(it.id)}>Eliminar</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="row justify-content-end">
            <div className="col-md-5 col-lg-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h2 className="h5">Resumen</h2>
                  <p className="d-flex justify-content-between fs-5"><span>Total</span><strong>{formatCLP(total)}</strong></p>
                  <div className="d-grid gap-2">
                    <Button variant="success" size="lg" onClick={() => navigate('/checkout')}>Proceder al Checkout</Button>
                    <Button variant="outline-secondary" size="sm" onClick={clearCart}>Vaciar carrito</Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
