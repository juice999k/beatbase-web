import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/admin', label: '📊 Dashboard', end: true },
  { to: '/admin/planes', label: '📦 Planes de API' },
  { to: '/admin/ordenes', label: '🧾 Órdenes' },
];

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar" aria-label="Menú de administración">
      <h2 className="h6 text-uppercase text-secondary px-3 pt-3">Backoffice</h2>
      <ul className="nav flex-column">
        {LINKS.map((l) => (
          <li className="nav-item" key={l.to}>
            <NavLink to={l.to} end={l.end} className="nav-link">{l.label}</NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}
