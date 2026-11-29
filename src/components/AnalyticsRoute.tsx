import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { esRutaPublica, normalizarRuta, registrarEvento } from '../lib/analitica';

/** Una page_view manual por ruta pública; GA4 no envía la automática. */
export default function AnalyticsRoute() {
  const { pathname } = useLocation();
  const ruta = normalizarRuta(pathname);
  const ultimaRuta = useRef<string | null>(null);

  useLayoutEffect(() => {
    window.__cargarGA4?.();
    if (ultimaRuta.current === ruta) return;
    ultimaRuta.current = ruta;
    if (!esRutaPublica(ruta)) return;

    registrarEvento('page_view', {
      page_path: ruta,
      page_location: `${window.location.origin}${ruta}`,
    });
  }, [ruta]);

  return null;
}
