import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrderById } from '../data/api';
import { formatCLP, formatDate, splitIVA } from '../utils/format';

export default function PaymentSuccess() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getOrderById(orderId).then(setOrder);
  }, [orderId]);

  if (order === undefined) return <div className="container py-5 text-center"><div className="spinner-border text-success" /></div>;
  if (order === null) {
    return <main className="container py-5"><div className="alert alert-warning">No encontramos la orden solicitada.</div><Link to="/" className="btn btn-success">Ir al inicio</Link></main>;
  }

  const { neto, iva, total } = splitIVA(order.total);
  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(order.apiKey);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="container py-5" style={{ maxWidth: 820 }}>
      <div className="alert alert-success" role="status">
        <h1 className="h3 mb-1">✅ ¡Pago exitoso!</h1>
        <p className="mb-0">Orden <strong>{order.number}</strong> · {formatDate(order.createdAt)}</p>
      </div>

      <section className="card shadow-sm mb-4">
        <div className="card-body">
          <h2 className="h5">🔑 Tu API Key (simulada)</h2>
          <p className="api-key mb-2">{order.apiKey}</p>
          <button type="button" className="btn btn-sm btn-outline-dark" onClick={copyKey}>{copied ? '✅ Copiada' : 'Copiar clave'}</button>
          <p className="small text-muted mt-2 mb-0">Credencial de demostración vinculada a <strong>{order.customer.correo}</strong>. No se envía correo automático.</p>
        </div>
      </section>

      <section className="card shadow-sm mb-4">
        <div className="card-body">
          <h2 className="h5">🧾 Comprobante de demostración {order.number}</h2>
          <p className="small mb-3">
            {order.customer.nombre} {order.customer.apellidos} · {order.customer.calle}{order.customer.depto ? `, depto ${order.customer.depto}` : ''}, {order.customer.comuna}, {order.customer.region}
          </p>
          <div className="table-responsive">
            <table className="table table-sm">
              <thead><tr><th>Servicio</th><th className="text-end">P. unitario</th><th className="text-center">Cant.</th><th className="text-end">Subtotal</th></tr></thead>
              <tbody>
                {order.items.map((it) => (
                  <tr key={it.productId}>
                    <td>{it.name}</td><td className="text-end">{formatCLP(it.price)}</td><td className="text-center">{it.quantity}</td><td className="text-end">{formatCLP(it.price * it.quantity)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td colSpan="3" className="text-end">Neto</td><td className="text-end">{formatCLP(neto)}</td></tr>
                <tr><td colSpan="3" className="text-end">IVA (19%)</td><td className="text-end">{formatCLP(iva)}</td></tr>
                <tr className="fw-bold"><td colSpan="3" className="text-end">Total pagado</td><td className="text-end">{formatCLP(total)}</td></tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
      <Link to="/catalogo" className="btn btn-success fw-bold">Seguir explorando</Link>
    </main>
  );
}
