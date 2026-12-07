import { useEffect, useRef, useState } from 'react';
import {sendContact} from '../data/api';
import { validateContact } from '../utils/validators';

const EMAIL = 'soporte@beatbase.dev';
const EMPTY = { nombre: '', correo: '', mensaje: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [alert, setAlert] = useState(null); // { level, message }
  const [copyLabel, setCopyLabel] = useState(`📧 Email: ${EMAIL}`);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validateContact(form);
    if (problem) return setAlert(problem);
    try { const result=await sendContact(form); setAlert({level:'success',message:result.message}); setForm(EMPTY); } catch(err) { setAlert({level:'danger',message:err.message}); }
    return undefined;
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopyLabel('✅ ¡Correo copiado!');
    } catch {
      setCopyLabel(`Copia manualmente: ${EMAIL}`);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyLabel(`📧 Email: ${EMAIL}`), 2000);
  };

  return (
    <main className="container py-5">
      <section id="contactos" className="text-center bg-white p-4 rounded shadow-sm mx-auto" style={{ maxWidth: 600 }}>
        <h1 className="h2 mb-3">Contacto 🤝</h1>
        <p className="mb-4">¿Tienes dudas sobre la documentación o quieres una API key personalizada?</p>
        <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mb-4">
          <button type="button" className="btn btn-success fw-bold shadow-sm" onClick={copyEmail}>{copyLabel}</button>
          <a href="/#demostracion" className="btn btn-dark fw-bold shadow-sm">▶ Ver demostración</a>
        </div>
        <hr className="my-4" />
        <h2 className="h3 mb-3">📝 Formulario de Contacto</h2>
        <p>El mensaje se guarda en BeatBase. No se envía correo automático.</p>
        <form className="text-start" onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="nombre" className="form-label">👤 Nombre</label>
            <input type="text" id="nombre" name="nombre" className="form-control" placeholder="Ej: Juan Pérez" autoComplete="name" value={form.nombre} onChange={handleChange} />
          </div>
          <div className="mb-3">
            <label htmlFor="correo" className="form-label">✉️ Correo electrónico</label>
            <input type="email" id="correo" name="correo" className="form-control" placeholder="ejemplo@correo.com" autoComplete="email" value={form.correo} onChange={handleChange} />
          </div>
          <div className="mb-3">
            <label htmlFor="mensaje" className="form-label">💬 Mensaje</label>
            <textarea id="mensaje" name="mensaje" className="form-control" rows="4" placeholder="Escribe tu consulta aquí..." value={form.mensaje} onChange={handleChange} />
          </div>
          <button type="submit" className="btn btn-success w-100 fw-bold">Enviar mensaje 🚀</button>
          <div className="mt-3" role="status" aria-live="polite">
            {alert && <div className={`alert alert-${alert.level}`}>{alert.message}</div>}
          </div>
        </form>
      </section>
    </main>
  );
}
