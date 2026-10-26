import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { addItem, removeItem, updateItemQuantity, calcSubtotal, calcTotal, calcCount } from '../utils/cartUtils';

const CartContext = createContext(null);
export const CART_STORAGE_KEY = 'beatbase_cart';

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return addItem(state, action.item, action.quantity);
    case 'REMOVE':
      return removeItem(state, action.id);
    case 'UPDATE':
      return updateItemQuantity(state, action.id, action.quantity);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

function loadStoredCart(storageKey) {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Props opcionales pensadas para testing:
 *  - initialItems: estado inicial inyectado (ignora localStorage)
 *  - persist: false desactiva la sincronización con localStorage
 */
export function CartProvider({ children, initialItems, persist = true, storageKey = CART_STORAGE_KEY }) {
  const [items, dispatch] = useReducer(
    cartReducer,
    undefined,
    () => initialItems ?? (persist ? loadStoredCart(storageKey) : []),
  );

  // Sincronización persistente
  useEffect(() => {
    if (!persist) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      /* noop */
    }
  }, [items, persist, storageKey]);

  const value = useMemo(
    () => ({
      items,
      total: calcTotal(items),
      itemCount: calcCount(items),
      subtotalOf: calcSubtotal,
      addToCart: (item, quantity = 1) => dispatch({ type: 'ADD', item, quantity }),
      removeFromCart: (id) => dispatch({ type: 'REMOVE', id }),
      updateQuantity: (id, quantity) => dispatch({ type: 'UPDATE', id, quantity }),
      clearCart: () => dispatch({ type: 'CLEAR' }),
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>.');
  return ctx;
}
