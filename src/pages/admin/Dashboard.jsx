import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LOW_STOCK_THRESHOLD, getOrders, getProducts } from '../../data/api';
import { formatCLP } from '../../utils/format';

function StatCard({ title, value, icon, alert = false }) {
  return (
    <div className="col-sm-6 col-xl-3">
      <div className={`card stat-card shadow-sm h-100${alert ? ' alert-stat' : ''}`}>
        <div className="card-body">
          <p className="text-muted small mb-1">{icon} {title}</p>
          <p className="fs-3 fw-bold mb-0">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error,setError]=useState('');
  useEffect(() => {
    Promise.all([getProducts(), getOrders()]).then(([products, orders]) => setData({ products, orders })).catch(e=>setError(e.message));
  }, []);

  if (error) return <div className="alert alert-danger" role="alert">{error}</div>;
  if (!data) return <div className="spinner-border text-success" role="status" />;

  const { products, orders } = data;
  const billed = orders.reduce((acc, o) => acc + o.total, 0);
  const subscriptionsSold = orders.flatMap((o) => o.items).filter((it) => it.period === 'mes').reduce((acc, it) => acc + it.quantity, 0);
  const critical = products.filter((p) => p.stock != null && p.stock <= (p.criticalStock ?? LOW_STOCK_THRESHOLD));

  return (
    <>
      <h1 className="page-title mb-4">📊 Dashboard</h1>
      <div className="row g-3 mb-4">
        <StatCard title="Total facturado" value={formatCLP(billed)} icon="💰" />
        <StatCard title="Suscripciones activas" value={subscriptionsSold} icon="📡" />
        <StatCard title="Servicios en catálogo" value={products.length} icon="📦" />
        <StatCard title="Alertas de capacidad crítica" value={critical.length} icon="⚠️" alert={critical.length > 0} />
      </div>

      <h2 className="h5">⚠️ Planes con cupos críticos según su umbral configurado</h2>
      {critical.length === 0 ? (
        <p className="text-muted">Sin alertas por ahora.</p>
      ) : (
        <ul className="list-group mb-3">
          {critical.map((p) => (
            <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
              {p.name}<span className="badge text-bg-danger">{p.stock} cupos</span>
            </li>
          ))}
        </ul>
      )}
      <Link to="/admin/planes" className="btn btn-outline-success btn-sm">Gestionar planes</Link>
    </>
  );
}
