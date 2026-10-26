import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import { formatCLP, formatRequests } from '../utils/format';

export default function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const soldOut = product.stock === 0;
  const handleAdd = () => {
    onAddToCart(product, 1);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="card product-card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <span className="badge text-bg-dark align-self-start mb-2">{product.tier}</span>
        <h3 className="h5 card-title product-title">{product.name}</h3>
        <p className="card-text text-muted small">{product.description}</p>
        <ul className="list-unstyled small mb-3">
          <li>📡 <strong>{formatRequests(product.requests)}</strong></li>
          {product.features.slice(0, 3).map((f) => (
            <li key={f}>✔ {f}</li>
          ))}
        </ul>
        <p className="fs-4 mt-auto mb-3 product-price">
          <strong>{formatCLP(product.price)}</strong>
          <small className="text-muted fs-6"> / {product.period}</small>
        </p>
        <div className="d-grid gap-2">
          <Button variant={added ? 'success' : 'outline-success'} onClick={handleAdd} disabled={soldOut}>
            {soldOut ? 'Sin cupos' : added ? '✓ Añadido' : 'Añadir al Carrito'}
          </Button>
          <Link to={`/producto/${product.id}`} className="btn btn-link btn-sm">Ver detalle</Link>
        </div>
      </div>
    </article>
  );
}
