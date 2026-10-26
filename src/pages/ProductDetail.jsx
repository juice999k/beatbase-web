import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import { useCart } from '../context/CartContext';
import { getProductById } from '../data/mockData';
import { formatCLP, formatRequests } from '../utils/format';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(undefined); // undefined = cargando, null = no existe
  const [qty, setQty] = useState(1);

  useEffect(() => {
    getProductById(id).then(setProduct);
  }, [id]);

  if (product === undefined) return <div className="container py-5 text-center"><div className="spinner-border text-success" /></div>;
  if (product === null) {
    return (
      <main className="container py-5">
        <div className="alert alert-warning">El plan solicitado no existe.</div>
        <Link to="/catalogo" className="btn btn-success">Volver al catálogo</Link>
      </main>
    );
  }

  const { endpoint } = product;
  const unit = product.period === 'mes' ? 'Meses a contratar' : 'Unidades';
  const hire = () => {
    addToCart(product, qty);
    navigate('/carrito');
  };

  return (
    <main className="container py-5">
      <nav aria-label="breadcrumb"><ol className="breadcrumb"><li className="breadcrumb-item"><Link to="/catalogo">Catálogo</Link></li><li className="breadcrumb-item active">{product.name}</li></ol></nav>
      <div className="row g-4">
        <div className="col-lg-7">
          <span className="badge text-bg-dark mb-2">{product.tier}</span>
          <h1 className="page-title">{product.name}</h1>
          <p className="lead">{product.description}</p>

          <h2 className="h5 mt-4">📖 Documentación del endpoint</h2>
          <p><span className="badge text-bg-success me-2">{endpoint.method}</span><code>{endpoint.path}</code></p>
          <pre className="code-block"><code>{`curl -H "Authorization: Bearer <TU_API_KEY>" \\\n  https://api.beatbase.dev${endpoint.path}`}</code></pre>
          <p className="small mb-1">Respuesta de ejemplo:</p>
          <pre className="code-block"><code>{endpoint.sample}</code></pre>

          <h2 className="h5 mt-4">✔ Incluye</h2>
          <ul>{product.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>

        <aside className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <p className="fs-2 mb-0"><strong>{formatCLP(product.price)}</strong></p>
              <p className="text-muted">por {product.period}</p>
              <table className="table table-sm">
                <tbody>
                  <tr><th scope="row">Cuota</th><td>{formatRequests(product.requests)}{product.period === 'mes' ? ' / mes' : ''}</td></tr>
                  <tr><th scope="row">Facturación</th><td>{product.period === 'mes' ? 'Mensual' : 'Pago único'}</td></tr>
                  <tr><th scope="row">Cupos disponibles</th><td>{product.stock == null ? 'Sin límite' : product.stock}</td></tr>
                </tbody>
              </table>
              <label htmlFor="qty" className="form-label">{unit}</label>
              <input id="qty" type="number" min="1" max="99" className="form-control mb-3" value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} />
              <div className="d-grid gap-2">
                <Button variant="success" size="lg" onClick={hire} disabled={product.stock === 0}>
                  {product.stock === 0 ? 'Sin cupos' : `Contratar ahora · ${formatCLP(product.price * qty)}`}
                </Button>
                <Button variant="outline-success" onClick={() => addToCart(product, qty)} disabled={product.stock === 0}>Añadir al Carrito</Button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
