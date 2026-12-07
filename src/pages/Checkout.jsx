import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder, simulatePayment } from '../data/api';
import { REGIONS } from '../data/regions';
import { formatCLP } from '../utils/format';
import { validateCheckout } from '../utils/validators';

const EMPTY = { nombre: '', apellidos: '', correo: '', calle: '', depto: '', region: '', comuna: '', indicaciones: '' };

function Field({ id, label, error, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Si hay sesión iniciada, precarga los datos del titular (sin pisar lo ya escrito).
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      nombre: prev.nombre || user.name || '',
      apellidos: prev.apellidos || user.lastName || '',
      correo: prev.correo || user.email || '',
      calle: prev.calle || user.address?.calle || '',
      depto: prev.depto || user.address?.depto || '',
      region: prev.region || user.address?.region || '',
      comuna: prev.comuna || user.address?.comuna || '',
    }));
  }, [user]);

  if (!user) return <main className="container py-5"><div className="alert alert-info">Inicia sesión para registrar tu compra. <Link to="/login">Ingresar</Link></div></main>;

  if (items.length === 0) {
    return (
      <main className="container py-5">
        <div className="alert alert-info" role="alert">
          Tu carrito está vacío. <Link to="/catalogo">Elige un plan</Link> para continuar.
        </div>
      </main>
    );
  }

  const comunas = REGIONS.find((r) => r.name === form.region)?.comunas ?? [];
  const cls = (field) => `form-control${errors[field] ? ' is-invalid' : ''}`;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateCheckout(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return; // bloquea el envío

    setSubmitting(true);
    try {
      const payment = await simulatePayment({ email: form.correo, total });
      if (!payment.ok) {
        navigate('/pago-error', { state: { message: payment.message } });
        return;
      }
      const order = await createOrder({
        userId: user?.id ?? null,
        customer: form,
        items: items.map((it) => ({ productId: it.id, name: it.name, price: it.price, quantity: it.quantity, period: it.period })),
      });
      clearCart();
      navigate(`/pago-exitoso/${order.id}`);
    } catch (err) {
      navigate('/pago-error', { state: { message: err.message } });
    } finally {
      setSubmitting(false);
    }
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <main className="container py-5">
      <h1 className="page-title mb-4">🧾 Checkout y facturación</h1>
      <div className="row g-4">
        <div className="col-lg-7">
          <form onSubmit={handleSubmit} noValidate aria-label="Formulario de facturación">
            {hasErrors && <div className="alert alert-danger" role="alert">Completa correctamente los campos obligatorios para continuar.</div>}
            <div className="row">
              <div className="col-md-6"><Field id="nombre" label="Nombre *" error={errors.nombre}><input id="nombre" name="nombre" className={cls('nombre')} value={form.nombre} onChange={handleChange} autoComplete="given-name" /></Field></div>
              <div className="col-md-6"><Field id="apellidos" label="Apellidos *" error={errors.apellidos}><input id="apellidos" name="apellidos" className={cls('apellidos')} value={form.apellidos} onChange={handleChange} autoComplete="family-name" /></Field></div>
            </div>
            <Field id="correo" label="Correo electrónico * (aquí se emitirán tus credenciales)" error={errors.correo}>
              <input id="correo" name="correo" type="email" className={cls('correo')} value={form.correo} onChange={handleChange} autoComplete="email" placeholder="ejemplo@correo.com" />
            </Field>
            <div className="row">
              <div className="col-md-8"><Field id="calle" label="Calle *" error={errors.calle}><input id="calle" name="calle" className={cls('calle')} value={form.calle} onChange={handleChange} autoComplete="address-line1" /></Field></div>
              <div className="col-md-4"><Field id="depto" label="Depto (opcional)"><input id="depto" name="depto" className="form-control" value={form.depto} onChange={handleChange} /></Field></div>
            </div>
            <div className="row">
              <div className="col-md-6">
                <Field id="region" label="Región *" error={errors.region}>
                  <select id="region" name="region" className={`form-select${errors.region ? ' is-invalid' : ''}`} value={form.region} onChange={handleChange}>
                    <option value="">Selecciona…</option>
                    {REGIONS.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
                  </select>
                </Field>
              </div>
              <div className="col-md-6">
                <Field id="comuna" label="Comuna *" error={errors.comuna}>
                  <select id="comuna" name="comuna" className={`form-select${errors.comuna ? ' is-invalid' : ''}`} value={form.comuna} onChange={handleChange} disabled={!form.region}>
                    <option value="">Selecciona…</option>
                    {comunas.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
            </div>
            <Field id="indicaciones" label="Indicaciones de entrega (opcional)">
              <textarea id="indicaciones" name="indicaciones" rows="3" className="form-control" value={form.indicaciones} onChange={handleChange} />
            </Field>
            <Button type="submit" variant="success" size="lg" className="w-100" disabled={submitting}>
              {submitting ? 'Procesando pago…' : `Pagar ahora ${formatCLP(total)}`}
            </Button>
            <p className="small text-muted mt-2">Demo: para simular un pago rechazado usa un correo con “+fail” (ej: ana+fail@gmail.com).</p>
          </form>
        </div>

        <aside className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5">Resumen de tu compra</h2>
              <ul className="list-group list-group-flush mb-3">
                {items.map((it) => (
                  <li key={it.id} className="list-group-item d-flex justify-content-between px-0">
                    <span>{it.name} × {it.quantity}</span>
                    <strong>{formatCLP(it.price * it.quantity)}</strong>
                  </li>
                ))}
              </ul>
              <p className="d-flex justify-content-between fs-5 mb-0"><span>Total</span><strong>{formatCLP(total)}</strong></p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
