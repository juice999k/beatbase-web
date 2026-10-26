import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Reemplaza los anclas nativos (#artistas, #demostracion) dentro de la SPA. */
export default function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // pequeño retraso para que la página destino ya esté montada
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 50);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
}
