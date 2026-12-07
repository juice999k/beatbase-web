import { useCallback, useEffect, useState } from 'react';
import Button from '../../components/Button';
import {useAuth} from '../../context/AuthContext';
import { LOW_STOCK_THRESHOLD, createProduct, deleteProduct, getCategories, getProducts, updateProduct } from '../../data/api';
import { formatCLP, formatRequests } from '../../utils/format';

const EMPTY = { id: '', criticalStock: '10', image: '', name: '', tier: '', categoryId: 'cat-subs', price: '', period: 'mes', requests: '', stock: '', description: '', features: '' };

const toForm = (p) => ({
  ...p,
  requests: p.requests ?? '',
  stock: p.stock ?? '',
  features: p.features.join('\n'),
});

const toPayload = (f) => ({
  id: f.id?.trim() || undefined,
  criticalStock: Number(f.criticalStock ?? 10),
  image: f.image || '',
  name: f.name.trim(),
  tier: f.tier.trim(),
  categoryId: f.categoryId,
  price: Number(f.price),
  period: f.period,
  requests: f.requests === '' ? null : Number(f.requests),
  stock: Number(f.stock),
  description: f.description.trim(),
  features: f.features.split('\n').map((s) => s.trim()).filter(Boolean),
});

export default function ManageProducts() {
  const {isAdmin} = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // { id|null, form }
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([getProducts(), getCategories()]);
    setProducts(p);
    setCategories(c);
  }, []);
  useEffect(() => { load().catch(err => setError(err.message)); }, [load]);

  const catName = (id) => categories.find((c) => c.id === id)?.name ?? '—';
  const handleChange = (e) => setEditing((prev) => ({ ...prev, form: { ...prev.form, [e.target.name]: e.target.value } }));

  const save = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setBusy(true);
    const { form, id } = editing;
    if (!form.name.trim() || form.name.length>100 || form.description.length>500 || form.stock==='' || !Number.isInteger(Number(form.stock)) || Number(form.stock)<0 || form.price === '' || Number(form.price) < 0) { setBusy(false); return setError('Nombre (máximo 100), descripción (máximo 500), precio y cupos enteros válidos son obligatorios.'); }
    try {
      if (id) await updateProduct(id, toPayload(form));
      else await createProduct(toPayload(form));
      setEditing(null);
      setSuccess(id ? 'Plan actualizado en MySQL.' : 'Plan creado en MySQL.');
      await load();
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
    return undefined;
  };

  const confirmDelete = async () => {
    setError(''); setSuccess(''); setBusy(true);
    try { await deleteProduct(toDelete.id); setToDelete(null); setSuccess('Plan eliminado de MySQL.'); await load(); }
    catch(err) { setToDelete(null); setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="page-title m-0">📦 Planes de API</h1>
        {isAdmin && <Button variant="success" onClick={() => { setError(''); setEditing({ id: null, form: EMPTY }); }}>+ Nuevo plan</Button>}
      </div>

      {error && !editing && <div className="alert alert-danger" role="alert">{error}</div>}
      {success && <div className="alert alert-success" role="status">{success}</div>}
      <p className="text-muted">Catálogo conectado a Spring Boot y MySQL · Los cambios se guardan en la base de datos.</p>
      <div className="table-responsive">
        <table className="table table-hover align-middle bg-white shadow-sm">
          <thead className="table-dark"><tr><th>Plan</th><th>Categoría</th><th>Precio</th><th>Cuota</th><th>Cupos</th><th className="text-end">Acciones</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.name}</strong></td>
                <td>{catName(p.categoryId)}</td>
                <td>{formatCLP(p.price)} <small className="text-muted">/ {p.period}</small></td>
                <td>{formatRequests(p.requests)}</td>
                <td>{p.stock == null ? '∞' : <span className={`badge ${p.stock <= (p.criticalStock ?? LOW_STOCK_THRESHOLD) ? 'text-bg-danger' : 'text-bg-secondary'}`}>{p.stock}</span>}</td>
                <td className="text-end">
                  {isAdmin && <Button variant="outline-primary" size="sm" className="me-2" onClick={() => { setError(''); setEditing({ id: p.id, form: toForm(p) }); }}>Editar</Button>}
                  {isAdmin && <Button variant="outline-danger" size="sm" onClick={() => setToDelete(p)}>Eliminar</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <>
          <div className="modal d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-label="Formulario de plan">
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <form className="modal-content" onSubmit={save} noValidate>
                <div className="modal-header"><h2 className="modal-title h5">{editing.id ? 'Editar plan' : 'Nuevo plan'}</h2><button type="button" className="btn-close" aria-label="Cerrar" onClick={() => setEditing(null)} /></div>
                <div className="modal-body">
                  {error && <div className="alert alert-danger">{error}</div>}
                  <div className="row g-3">
                    <div className="col-md-6"><label className="form-label" htmlFor="p-code">Código (mínimo 3, vacío = automático)</label><input id="p-code" name="id" className="form-control" value={editing.form.id||''} disabled={!!editing.id} onChange={handleChange}/></div>
                    <div className="col-md-6"><label className="form-label" htmlFor="p-critical">Stock crítico</label><input id="p-critical" name="criticalStock" type="number" min="0" className="form-control" value={editing.form.criticalStock??10} onChange={handleChange}/></div>
                    <div className="col-12"><label className="form-label" htmlFor="p-image">Imagen URL o ruta (opcional)</label><input id="p-image" name="image" className="form-control" value={editing.form.image||''} onChange={handleChange}/></div>
                    <div className="col-md-8"><label className="form-label" htmlFor="p-name">Nombre *</label><input id="p-name" name="name" className="form-control" value={editing.form.name} onChange={handleChange} /></div>
                    <div className="col-md-4"><label className="form-label" htmlFor="p-tier">Etiqueta</label><input id="p-tier" name="tier" className="form-control" value={editing.form.tier} onChange={handleChange} /></div>
                    <div className="col-md-4"><label className="form-label" htmlFor="p-price">Precio CLP *</label><input id="p-price" name="price" type="number" min="0" step="0.01" className="form-control" value={editing.form.price} onChange={handleChange} /></div>
                    <div className="col-md-4"><label className="form-label" htmlFor="p-period">Facturación</label><select id="p-period" name="period" className="form-select" value={editing.form.period} onChange={handleChange}><option value="mes">Mensual</option><option value="único">Pago único</option></select></div>
                    <div className="col-md-4"><label className="form-label" htmlFor="p-cat">Categoría</label><select id="p-cat" name="categoryId" className="form-select" value={editing.form.categoryId} onChange={handleChange}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    <div className="col-md-6"><label className="form-label" htmlFor="p-req">Requests (vacío = ilimitadas)</label><input id="p-req" name="requests" type="number" min="0" className="form-control" value={editing.form.requests} onChange={handleChange} /></div>
                    <div className="col-md-6"><label className="form-label" htmlFor="p-stock">Cupos *</label><input id="p-stock" name="stock" type="number" min="0" className="form-control" value={editing.form.stock} onChange={handleChange} /></div>
                    <div className="col-12"><label className="form-label" htmlFor="p-desc">Descripción</label><textarea id="p-desc" name="description" rows="2" className="form-control" value={editing.form.description} onChange={handleChange} /></div>
                    <div className="col-12"><label className="form-label" htmlFor="p-feat">Características (una por línea)</label><textarea id="p-feat" name="features" rows="4" className="form-control" value={editing.form.features} onChange={handleChange} /></div>
                  </div>
                </div>
                <div className="modal-footer"><Button variant="secondary" onClick={() => setEditing(null)}>Cancelar</Button><Button type="submit" variant="success" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</Button></div>
              </form>
            </div>
          </div>
          <div className="modal-backdrop show" />
        </>
      )}

      {toDelete && (
        <>
          <div className="modal d-block" tabIndex="-1" role="alertdialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered"><div className="modal-content">
              <div className="modal-header"><h2 className="modal-title h5">Eliminar plan</h2></div>
              <div className="modal-body">¿Seguro que deseas eliminar <strong>{toDelete.name}</strong>? Esta acción no se puede deshacer.</div>
              <div className="modal-footer"><Button variant="secondary" onClick={() => setToDelete(null)}>Cancelar</Button><Button variant="danger" disabled={busy} onClick={confirmDelete}>Sí, eliminar</Button></div>
            </div></div>
          </div>
          <div className="modal-backdrop show" />
        </>
      )}
    </>
  );
}
