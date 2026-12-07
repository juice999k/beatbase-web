import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { getCategories, getProducts } from '../data/api';

export function ProductList({ products, onAddToCart }) {
  if (products.length === 0) {
    return <div className="alert alert-info">No hay planes que coincidan con tu búsqueda.</div>;
  }
  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
      {products.map((p) => (
        <div className="col" key={p.id}>
          <ProductCard product={p} onAddToCart={onAddToCart} />
        </div>
      ))}
    </div>
  );
}

export default function Catalog({ categoryId = null }) {
  const { addToCart } = useCart();
  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').trim().toLowerCase();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,setError]=useState('');

  useEffect(() => {
    Promise.all([getProducts(), getCategories()]).then(([p, c]) => {
      setProducts(p);
      setCategories(c);
      setLoading(false);
    }).catch(e=>{setError(e.message);setLoading(false);});
  }, []);

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (!categoryId || p.categoryId === categoryId) &&
          (!q || `${p.name} ${p.description} ${p.tier}`.toLowerCase().includes(q)),
      ),
    [products, categoryId, q],
  );

  const current = categories.find((c) => c.id === categoryId);

  return (
    <main className="container py-5">{error&&<div className="alert alert-danger" role="alert">{error}</div>}
      <h1 className="page-title mb-1">{current ? current.name : 'Catálogo de Planes y Servicios'}</h1>
      <p className="text-muted mb-4">{current ? current.description : 'Contrata planes de suscripción, add-ons y módulos de la API de BeatBase.'}</p>

      <div className="d-flex flex-wrap gap-2 mb-4" role="group" aria-label="Filtrar por categoría">
        <Link to="/catalogo" className={`btn btn-sm ${!categoryId ? 'btn-success' : 'btn-outline-success'}`}>Todos</Link>
        {categories.map((c) => (
          <Link key={c.id} to={`/categoria/${c.id}`} className={`btn btn-sm ${categoryId === c.id ? 'btn-success' : 'btn-outline-success'}`}>
            {c.name}
          </Link>
        ))}
      </div>
      {q && <p className="small">Resultados para: <strong>“{params.get('q')}”</strong></p>}

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-success" role="status" /></div>
      ) : (
        <ProductList products={visible} onAddToCart={addToCart} />
      )}
    </main>
  );
}
