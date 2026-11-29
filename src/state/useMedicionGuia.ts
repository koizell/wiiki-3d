import { useEffect, useRef, type RefObject } from 'react';
import type { Guia } from '../content/guias/tipos';
import { registrarEvento } from '../lib/analitica';

/** `guide_start` una vez por guía, también con el doble efecto de StrictMode. */
export function useInicioGuia(guia: Guia | null, exportEstatico: boolean): void {
  const iniciada = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!guia || exportEstatico || iniciada.current === guia.slug) return;
    iniciada.current = guia.slug;
    registrarEvento('guide_start', { guide_slug: guia.slug });
  }, [guia, exportEstatico]);
}

/** `guide_result_viewed` cuando hay acciones y la recomendación entra en pantalla. */
export function useResultadoGuiaVisto(
  referencia: RefObject<HTMLElement | null>,
  guiaSlug: string,
  actionCount: number,
  activo: boolean,
): void {
  const visto = useRef(false);

  useEffect(() => {
    if (!activo || actionCount === 0 || visto.current) return;
    const elemento = referencia.current;
    if (!elemento || typeof IntersectionObserver === 'undefined') return;

    const observador = new IntersectionObserver((entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting) || visto.current) return;
      visto.current = true;
      registrarEvento('guide_result_viewed', { guide_slug: guiaSlug, action_count: actionCount });
      observador.disconnect();
    }, { threshold: 0.01 });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [referencia, guiaSlug, actionCount, activo]);
}
