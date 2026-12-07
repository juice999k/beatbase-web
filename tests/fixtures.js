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
