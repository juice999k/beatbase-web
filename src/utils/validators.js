const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value) => EMAIL_RE.test(String(value).trim());


export function validateContact({ nombre, correo, mensaje }) {
  const n = nombre.trim();
  const c = correo.trim().toLowerCase();
  const m = mensaje.trim();
  if (!n || !c || !m) {
    return { level: 'danger', message: 'Error: Todos los campos son obligatorios. Por favor, revísalos.' };
  }
  if (n.length < 10) {
    return { level: 'warning', message: 'Aviso: El nombre es muy corto. Debe tener al menos 10 caracteres.' };
  }
  if (!/^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/.test(c)) {
    return { level: 'warning', message: 'Aviso: Utiliza un correo institucional (@duoc.cl, @profesor.duoc.cl) o una cuenta de @gmail.com.' };
  }
  if (m.length < 50) {
    return { level: 'warning', message: 'Aviso: Tu mensaje es muy breve. Explícanos un poco más tu consulta (mínimo 50 caracteres).' };
  }
  return null;
}

export const CHECKOUT_REQUIRED = {
  nombre: 'El nombre es obligatorio.',
  apellidos: 'Los apellidos son obligatorios.',
  correo: 'El correo es obligatorio.',
  calle: 'La calle es obligatoria.',
  region: 'Selecciona una región.',
  comuna: 'Selecciona una comuna.',
};


export function validateCheckout(form) {
  const errors = {};
  Object.entries(CHECKOUT_REQUIRED).forEach(([field, message]) => {
    if (!String(form[field] ?? '').trim()) errors[field] = message;
  });
  if (!errors.correo && !isValidEmail(form.correo)) errors.correo = 'Ingresa un correo válido.';
  return errors;
}
