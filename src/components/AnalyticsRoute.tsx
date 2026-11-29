import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

declare global {
  interface Window {
    __cargarGA4?: () => void;
  }
}

/** Sincroniza el cargador GA4 con la ruta antes del siguiente pintado. */
export default function AnalyticsRoute() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.__cargarGA4?.();
  }, [pathname]);

  return null;
}
