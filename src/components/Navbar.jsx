import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getProducts } from '../data/api';
import { formatCLP } from '../utils/format';

export default function Navbar() {
  const { itemCount, total } = useCart();
  const { user, isAdmin, isStaff, logout } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    getProducts().then(setProducts).catch(() => setProducts([]));
  }, []);

  // Buscador en vivo: filtra a medida que se escribe
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => `${p.name} ${p.description} ${p.tier}`.toLowerCase().includes(q))
      .slice(0, 5);
  }, [query, products]);

  const goTo = (path) => {
    setQuery('');
    navigate(path);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    if (query.trim()) goTo(`/catalogo?q=${encodeURIComponent(query.trim())}`);
  };

  if (user?.role === 'Vendedor') return <nav className="menu shadow" aria-label="Navegación del vendedor"><NavLink to="/admin/planes">Planes de API</NavLink><NavLink to="/admin/ordenes">Órdenes</NavLink><span className="menu-user">{user.name}</span><button type="button" className="btn btn-outline-light" onClick={()=>{void logout().catch(()=>{});navigate('/login');}}>Salir</button></nav>;
  return (
    <nav className="menu shadow" aria-label="Navegación principal">
      <NavLink to="/" end>🏠 Inicio</NavLink>
      <Link to="/#artistas">🎤 Artistas</Link>
      <NavLink to="/catalogo">💳 Planes API</NavLink>
      <NavLink to="/contacto">📬 Contacto</NavLink>

      <form className="menu-search" role="search" onSubmit={submitSearch}>
        <input
          type="search"
          className="form-control form-control-sm"
          placeholder="Buscar plan o servicio…"
          aria-label="Buscar planes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query.trim() && (
          <ul className="list-group search-results shadow">
            {results.length === 0 && <li className="list-group-item small text-muted">Sin resultados</li>}
            {results.map((p) => (
              <li key={p.id} className="list-group-item list-group-item-action small" role="button" onClick={() => goTo(`/producto/${p.id}`)}>
                {p.name} <span className="text-muted">· {formatCLP(p.price)}</span>
              </li>
            ))}
          </ul>
        )}
      </form>

      <div className="menu-actions">
        {isStaff && <NavLink to={isAdmin ? "/admin" : "/admin/planes"}>Administración</NavLink>}
        {user ? (
          <>
            <span className="menu-user">👤 {user.name}</span>
            <button type="button" className="btn btn-sm btn-outline-light" onClick={() => { void logout().catch(() => {}); navigate('/'); }}>Salir</button>
          </>
        ) : (
          <NavLink to="/login">🔐 Ingresar</NavLink>
        )}
        <Link to="/carrito" className="cart-badge" aria-label={`Carrito: ${itemCount} ítems, ${formatCLP(total)}`}>
          🛒 <span className="badge rounded-pill text-bg-success">{itemCount}</span>
          <span className="cart-total">{formatCLP(total)}</span>
        </Link>
      </div>
    </nav>
  );
}
