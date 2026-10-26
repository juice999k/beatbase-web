import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/validators';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(form.email) || form.password.length < 6) return setError('Ingresa un correo válido y una contraseña de al menos 6 caracteres.');
    if (mode === 'register' && (!form.name.trim() || !form.lastName.trim())) return setError('Nombre y apellidos son obligatorios.');
    try {
      const user = mode === 'login' ? await login(form.email, form.password) : await register(form);
      navigate(location.state?.from ?? (user.role === 'Admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(err.message);
    }
    return undefined;
  };

  return (
    <main className="container py-5">
      <section className="bg-white p-4 rounded shadow-sm mx-auto" style={{ maxWidth: 440 }}>
        <h1 className="h3 text-center mb-3">{mode === 'login' ? '🔐 Ingresar' : '📝 Crear cuenta'}</h1>
        <form onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <div className="row">
              <div className="col-6 mb-3"><label htmlFor="name" className="form-label">Nombre</label><input id="name" name="name" className="form-control" value={form.name} onChange={handleChange} /></div>
              <div className="col-6 mb-3"><label htmlFor="lastName" className="form-label">Apellidos</label><input id="lastName" name="lastName" className="form-control" value={form.lastName} onChange={handleChange} /></div>
            </div>
          )}
          <div className="mb-3"><label htmlFor="email" className="form-label">Correo</label><input id="email" name="email" type="email" className="form-control" value={form.email} onChange={handleChange} autoComplete="email" /></div>
          <div className="mb-3"><label htmlFor="password" className="form-label">Contraseña</label><input id="password" name="password" type="password" className="form-control" value={form.password} onChange={handleChange} autoComplete="current-password" /></div>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <Button type="submit" variant="success" className="w-100">{mode === 'login' ? 'Ingresar' : 'Registrarme'}</Button>
        </form>
        <button type="button" className="btn btn-link w-100 mt-2" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
          {mode === 'login' ? '¿No tienes cuenta? Regístrate' : 'Ya tengo cuenta'}
        </button>
        <div className="small text-muted border-top pt-3 mt-2">
          <strong>Cuentas demo</strong><br />
          Admin: admin@beatbase.dev / admin123<br />
          Cliente: cliente@beatbase.dev / cliente123
        </div>
      </section>
    </main>
  );
}
