import { Fragment, useEffect, useState } from 'react';
import { getOrders } from '../../data/api';
import { formatCLP, formatDate } from '../../utils/format';

export default function ManageOrders() {
  const [orders, setOrders] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [error,setError]=useState('');
  useEffect(() => {
    getOrders().then((o) => setOrders([...o].reverse())).catch(e=>setError(e.message));
  }, []);

  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  if (!orders) return <div className="spinner-border text-success" role="status" />;

  return (
    <>
      <h1 className="page-title mb-4">🧾 Historial de órdenes</h1>
      {orders.length === 0 ? (
        <div className="alert alert-info">Aún no hay órdenes registradas.</div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle bg-white shadow-sm">
            <thead className="table-dark"><tr><th>N° orden</th><th>Fecha</th><th>Cliente</th><th>Ítems</th><th>Total</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {orders.map((o) => (
                <Fragment key={o.id}>
                  <tr>
                    <td><strong>{o.number}</strong></td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>{o.customer.nombre} {o.customer.apellidos}<br /><small className="text-muted">{o.customer.correo}</small></td>
                    <td>{o.items.reduce((a, it) => a + it.quantity, 0)}</td>
                    <td>{formatCLP(o.total)}</td>
                    <td><span className="badge text-bg-success">{o.status}</span></td>
                    <td className="text-end"><button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setOpenId(openId === o.id ? null : o.id)}>{openId === o.id ? 'Ocultar' : 'Ver boleta'}</button></td>
                  </tr>
                  {openId === o.id && (
                    <tr>
                      <td colSpan="7" className="bg-light">
                        <ul className="mb-2">{o.items.map((it) => <li key={it.productId}>{it.name} × {it.quantity} — {formatCLP(it.price * it.quantity)}</li>)}</ul>
                        <small className="text-muted">API Key emitida: <code>{o.apiKey}</code></small>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
