export const MIN_QTY = 1;
export const MAX_QTY = 99;

const clampQty = (q) => Math.min(MAX_QTY, Math.max(MIN_QTY, Math.floor(Number(q)) || MIN_QTY));

export function addItem(items, product, quantity = 1) {
  const qty = clampQty(quantity);
  const existing = items.find((it) => it.id === product.id);
  if (existing) {
    return items.map((it) => (it.id === product.id ? { ...it, quantity: clampQty(it.quantity + qty) } : it));
  }
  const { id, name, price, period, categoryId } = product;
  return [...items, { id, name, price, period, categoryId, quantity: qty }];
}

export const removeItem = (items, id) => items.filter((it) => it.id !== id);

export const updateItemQuantity = (items, id, quantity) =>
  items.map((it) => (it.id === id ? { ...it, quantity: clampQty(quantity) } : it));

/** precio * cantidad */
export const calcSubtotal = (item) => item.price * item.quantity;

/** Suma de todos los subtotales */
export const calcTotal = (items) => items.reduce((acc, it) => acc + calcSubtotal(it), 0);

export const calcCount = (items) => items.reduce((acc, it) => acc + it.quantity, 0);

/** Etiqueta del selector: suscripciones se cuentan en meses, el resto en unidades. */
export const quantityUnit = (item) => (item.period === 'mes' ? 'meses' : 'unidades');
