/**
 * BeatBase – Mock DB con persistencia en localStorage.
 * Evolución de js/funciones.js: aquí vive la "fuente de verdad" y todas las
 * operaciones son asíncronas (Promesas) para que reemplazar este módulo por
 * una API REST real no obligue a tocar los componentes.
 */

export const STORAGE_KEYS = {
  products: 'beatbase_products',
  categories: 'beatbase_categories',
  users: 'beatbase_users',
  orders: 'beatbase_orders',
};

/** Un plan con stock <= umbral se considera en "capacidad crítica". */
export const LOW_STOCK_THRESHOLD = 10;

/* ----------------------------- Datos semilla ----------------------------- */

export const SEED_CATEGORIES = [
  { id: 'cat-subs', name: 'Suscripciones Mensuales', description: 'Planes recurrentes de acceso a la API.' },
  { id: 'cat-addons', name: 'Add-ons de Consumo', description: 'Bolsas de recarga de llamadas.' },
  { id: 'cat-modules', name: 'Módulos Avanzados', description: 'Endpoints especializados con IA.' },
];

export const SEED_PRODUCTS = [
  {
    id: 'starter',
    name: 'API Básica (Starter)',
    tier: 'Starter',
    categoryId: 'cat-subs',
    price: 4990,
    period: 'mes',
    requests: 1000,
    stock: 500,
    description: 'Ideal para proyectos personales y prototipos: consulta la discografía de artistas.',
    features: ['1.000 requests / mes', 'Endpoints de discografía', 'Respuestas JSON', 'Soporte por correo'],
    endpoint: {
      method: 'GET',
      path: '/v1/artists/{id}/discography',
      sample: '{ "artist": "The Weeknd", "albums": [ { "title": "After Hours", "year": 2020 } ] }',
    },
  },
  {
    id: 'pro',
    name: 'API Premium (Pro)',
    tier: 'Pro',
    categoryId: 'cat-subs',
    price: 14990,
    period: 'mes',
    requests: 50000,
    stock: 120,
    description: 'Métricas de streaming y metadatos avanzados para productos en producción.',
    features: ['50.000 requests / mes', 'Métricas de streaming', 'Metadatos avanzados', 'Colaboraciones y créditos'],
    endpoint: {
      method: 'GET',
      path: '/v1/artists/{id}/metrics',
      sample: '{ "artist": "Bad Bunny", "monthlyListeners": 80000000, "topTracks": ["..."] }',
    },
  },
  {
    id: 'full-access',
    name: 'API Empresa (Full Access)',
    tier: 'Full Access',
    categoryId: 'cat-subs',
    price: 49990,
    period: 'mes',
    requests: null, // null = ilimitadas
    stock: 8,
    description: 'Acceso total sin límites de cuota y soporte dedicado para integraciones críticas.',
    features: ['Requests ilimitadas', 'Todos los endpoints', 'Soporte dedicado 24/7', 'SLA de disponibilidad'],
    endpoint: {
      method: 'GET',
      path: '/v1/realtime/streams',
      sample: '{ "track": "Sicko Mode", "artist": "Travis Scott", "liveStreams": 1284 }',
    },
  },
  {
    id: 'addon-10k',
    name: 'Add-on Extra 10k Requests',
    tier: 'Add-on',
    categoryId: 'cat-addons',
    price: 2990,
    period: 'único',
    requests: 10000,
    stock: 1000,
    description: 'Bolsa de recarga: suma 10.000 llamadas a tu cuota cuando lo necesites.',
    features: ['+10.000 requests', 'Se suma a tu plan activo', 'Sin fecha de vencimiento', 'Compra única'],
    endpoint: {
      method: 'POST',
      path: '/v1/account/quota/topup',
      sample: '{ "added": 10000, "remaining": 10412 }',
    },
  },
  {
    id: 'stem-ai',
    name: 'Módulo IA Stem Extraction',
    tier: 'Módulo IA',
    categoryId: 'cat-modules',
    price: 9990,
    period: 'mes',
    requests: 2000,
    stock: 25,
    description: 'Separación de stems (voz, batería, bajo, otros) y análisis de audio con IA.',
    features: ['Separación en 4 stems', 'Análisis de BPM y tonalidad', 'Procesamiento asíncrono', 'Webhooks de finalización'],
    endpoint: {
      method: 'POST',
      path: '/v1/audio/stems',
      sample: '{ "jobId": "stm_81f2", "status": "processing", "stems": ["vocals","drums","bass","other"] }',
    },
  },
];

export const SEED_USERS = [
  {
    id: 'u-admin',
    name: 'Admin',
    lastName: 'BeatBase',
    email: 'admin@beatbase.dev',
    password: 'admin123', // Solo demo: en producción NUNCA se guardan contraseñas en claro.
    role: 'Admin',
    address: { calle: '', depto: '', region: '', comuna: '' },
  },
  {
    id: 'u-cliente',
    name: 'Camila',
    lastName: 'Rojas',
    email: 'cliente@beatbase.dev',
    password: 'cliente123',
    role: 'Cliente',
    address: { calle: 'Av. Providencia 1234', depto: '502', region: 'Metropolitana de Santiago', comuna: 'Providencia' },
  },
];

export const SEED_ORDERS = [
  {
    id: 'ord-seed-1',
    number: '#ORD-2026-0001',
    userId: 'u-cliente',
    customer: { nombre: 'Camila', apellidos: 'Rojas', correo: 'cliente@beatbase.dev', calle: 'Av. Providencia 1234', depto: '502', region: 'Metropolitana de Santiago', comuna: 'Providencia', indicaciones: '' },
    items: [{ productId: 'pro', name: 'API Premium (Pro)', price: 14990, quantity: 1, period: 'mes' }],
    total: 14990,
    apiKey: 'bb_live_7d3f0c9a41be4e2f8a6c1d5b90e7f3a2',
    status: 'Pagada',
    createdAt: '2026-09-12T15:30:00.000Z',
  },
  {
    id: 'ord-seed-2',
    number: '#ORD-2026-0002',
    userId: null,
    customer: { nombre: 'Matías', apellidos: 'Soto', correo: 'matias@gmail.com', calle: 'Los Alerces 45', depto: '', region: 'Valparaíso', comuna: 'Viña del Mar', indicaciones: 'Enviar credenciales al correo' },
    items: [
      { productId: 'starter', name: 'API Básica (Starter)', price: 4990, quantity: 3, period: 'mes' },
      { productId: 'addon-10k', name: 'Add-on Extra 10k Requests', price: 2990, quantity: 2, period: 'único' },
    ],
    total: 20950,
    apiKey: 'bb_live_1a9e5c77d02f4b38b6e04c8d2f91a7c5',
    status: 'Pagada',
    createdAt: '2026-10-02T11:05:00.000Z',
  },
];

/* --------------------------- Helpers de persistencia --------------------------- */

const clone = (value) => JSON.parse(JSON.stringify(value));
const delay = (ms = 40) => new Promise((resolve) => setTimeout(resolve, ms));

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento lleno o bloqueado: seguimos en memoria */
  }
}

function read(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    /* JSON corrupto: se re-siembra */
  }
  write(key, seed);
  return clone(seed);
}

const sanitizeUser = ({ password, ...safe }) => safe;

const randomHex = (length) =>
  Array.from({ length }, () => Math.floor(Math.random() * 16).toString(16)).join('');

/** Borra la mock DB y vuelve a los datos semilla (útil en tests y demos). */
export function resetMockData() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* noop */
    }
  });
}

/* --------------------------------- Productos --------------------------------- */

export async function getProducts() {
  await delay();
  return read(STORAGE_KEYS.products, SEED_PRODUCTS);
}

export async function getProductById(id) {
  const products = await getProducts();
  return products.find((p) => p.id === id) ?? null;
}

export async function createProduct(data) {
  if (!data?.name?.trim()) throw new Error('El nombre del plan es obligatorio.');
  if (!(Number(data.price) >= 0)) throw new Error('El precio debe ser un número válido.');
  const products = await getProducts();
  const product = {
    tier: '',
    categoryId: 'cat-subs',
    period: 'mes',
    requests: null,
    stock: null,
    description: '',
    features: [],
    endpoint: { method: 'GET', path: '/v1/', sample: '{ }' },
    ...data,
    price: Number(data.price),
    id: data.id ?? `prod-${Date.now().toString(36)}`,
  };
  write(STORAGE_KEYS.products, [...products, product]);
  return product;
}

export async function updateProduct(id, data) {
  const products = await getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) throw new Error('El plan no existe.');
  const updated = { ...products[index], ...data, id };
  if (data.price !== undefined) updated.price = Number(data.price);
  products[index] = updated;
  write(STORAGE_KEYS.products, products);
  return updated;
}

export async function deleteProduct(id) {
  const products = await getProducts();
  const remaining = products.filter((p) => p.id !== id);
  write(STORAGE_KEYS.products, remaining);
  return remaining.length !== products.length;
}

/* -------------------------------- Categorías -------------------------------- */

export async function getCategories() {
  await delay();
  return read(STORAGE_KEYS.categories, SEED_CATEGORIES);
}

/* ---------------------------------- Órdenes ---------------------------------- */

export async function getOrders() {
  await delay();
  return read(STORAGE_KEYS.orders, SEED_ORDERS);
}

export async function getOrderById(id) {
  const orders = await getOrders();
  return orders.find((o) => o.id === id) ?? null;
}

/**
 * orderData: { userId?, customer, items: [{ productId, name, price, quantity, period }] }
 * El total, el número de orden y la API Key los genera el "servidor" (este módulo).
 */
export async function createOrder(orderData) {
  if (!orderData?.items?.length) throw new Error('La orden no tiene ítems.');
  const orders = await getOrders();
  const seq = String(orders.length + 1).padStart(4, '0');
  const now = new Date();
  const order = {
    id: `ord-${Date.now().toString(36)}-${randomHex(4)}`,
    number: `#ORD-${now.getFullYear()}-${seq}`,
    userId: orderData.userId ?? null,
    customer: orderData.customer,
    items: orderData.items,
    total: orderData.items.reduce((acc, it) => acc + it.price * it.quantity, 0),
    apiKey: `bb_live_${randomHex(32)}`,
    status: 'Pagada',
    createdAt: now.toISOString(),
  };
  write(STORAGE_KEYS.orders, [...orders, order]);

  // Descuenta cupos (stock) de los planes comprados.
  const products = read(STORAGE_KEYS.products, SEED_PRODUCTS);
  const nextProducts = products.map((p) => {
    const bought = order.items.find((it) => it.productId === p.id);
    if (!bought || p.stock == null) return p;
    return { ...p, stock: Math.max(0, p.stock - bought.quantity) };
  });
  write(STORAGE_KEYS.products, nextProducts);
  return order;
}

/**
 * Simula la pasarela de pago. Para demostrar el flujo de error:
 * usa un correo que contenga "+fail" (ej: ana+fail@gmail.com).
 * Además falla de forma aleatoria el 10 % de las veces.
 */
export async function simulatePayment({ email = '', total = 0 } = {}) {
  await delay(400);
  if (email.includes('+fail') || Math.random() < 0.1) {
    return { ok: false, message: 'La pasarela rechazó la transacción. Verifica tu medio de pago e inténtalo nuevamente.' };
  }
  return { ok: true, amount: total, transactionId: `txn_${randomHex(10)}` };
}

/* ---------------------------------- Usuarios ---------------------------------- */

export async function getUsers() {
  await delay();
  return read(STORAGE_KEYS.users, SEED_USERS).map(sanitizeUser);
}

export async function updateUser(id, data) {
  const users = read(STORAGE_KEYS.users, SEED_USERS);
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) throw new Error('El usuario no existe.');
  users[index] = { ...users[index], ...data, id };
  write(STORAGE_KEYS.users, users);
  return sanitizeUser(users[index]);
}

/* Extras de autenticación (el spec pide getUsers/updateUser; esto habilita login). */

export async function authenticate(email, password) {
  await delay();
  const users = read(STORAGE_KEYS.users, SEED_USERS);
  const found = users.find(
    (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password,
  );
  if (!found) throw new Error('Correo o contraseña incorrectos.');
  return sanitizeUser(found);
}

export async function registerUser({ name, lastName, email, password }) {
  const users = read(STORAGE_KEYS.users, SEED_USERS);
  if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new Error('Ya existe una cuenta con ese correo.');
  }
  const user = {
    id: `u-${Date.now().toString(36)}`,
    name,
    lastName,
    email: email.trim(),
    password,
    role: 'Cliente',
    address: { calle: '', depto: '', region: '', comuna: '' },
  };
  write(STORAGE_KEYS.users, [...users, user]);
  return sanitizeUser(user);
}

export async function getUserById(id) {
  const users = read(STORAGE_KEYS.users, SEED_USERS);
  const found = users.find((u) => u.id === id);
  return found ? sanitizeUser(found) : null;
}
