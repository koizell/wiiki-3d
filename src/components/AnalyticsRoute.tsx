import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { esRutaPublica, normalizarRuta, registrarEvento } from '../lib/analitica';

/**
 * Page view manual con `origin + pathname` canónico, sin query ni hash.
 * El transporte local está verificado; la unicidad en producción depende de
 * Enhanced Measurement y sigue PENDIENTE de evidencia humana en GA4.
 */
export default function AnalyticsRoute() {
  const { pathname } = useLocation();
  const ruta = normalizarRuta(pathname);
  const ultimaRuta = useRef<string | null>(null);

  useLayoutEffect(() => {
    window.__cargarGA4?.();
    if (ultimaRuta.current === ruta) return;
    ultimaRuta.current = ruta;
    if (!esRutaPublica(ruta)) return;

    const ubicacion = new URL(ruta, window.location.origin);
    ubicacion.search = '';
    ubicacion.hash = '';
    registrarEvento('page_view', {
      page_path: ruta,
      page_location: ubicacion.href,
    });
  }, [ruta]);

  return null;
}
