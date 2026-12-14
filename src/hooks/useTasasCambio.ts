/**
 * Tasas de cambio del Taller.
 *
 * Primero se pinta la tabla estática del catálogo (`TASAS_CAMBIO_BASE`), que no
 * depende de la red, y si hay Worker configurado se piden las de BCE y se
 * sustituyen. Nunca al revés: una pantalla que espera a un fetch para enseñar un
 * número no enseña nada mientras tanto.
 *
 * El resultado del Worker se guarda en `sessionStorage` una hora, la misma
 * caducidad que tiene su caché: así navegar entre el Taller y el Comparar no
 * repite la petición. Si el Worker no está configurado, falla o devuelve algo
 * raro, se queda la tabla estática y no se avisa de nada: es un dato de apoyo,
 * no el resultado del cálculo.
 */
import { useEffect, useState } from 'react';
import { TASAS_CAMBIO_BASE } from '../lib/coste-pro/catalogos';
import type { TasasCambio } from '../lib/coste-pro/tipos';

const CLAVE_CACHE = 'wiiki3d_tasas_cambio';
const VIGENCIA_MS = 60 * 60 * 1000;

interface CacheTasas {
  tasas: TasasCambio;
  actualizado: string;
}

export interface EstadoTasas {
  tasas: TasasCambio;
  /** `vivo` si vienen del Worker, `estatico` si son la tabla del catálogo */
  fuente: 'vivo' | 'estatico';
  /** ISO de la última actualización, sólo si vienen del Worker */
  actualizado?: string;
}

function leerCache(): CacheTasas | null {
  if (typeof window === 'undefined') return null;
  try {
    const crudo = sessionStorage.getItem(CLAVE_CACHE);
    if (!crudo) return null;
    const datos = JSON.parse(crudo) as CacheTasas;
    if (!datos?.tasas || !datos.actualizado) return null;
    if (Date.now() - new Date(datos.actualizado).getTime() > VIGENCIA_MS) return null;
    return datos;
  } catch {
    return null;
  }
}

function guardarCache(datos: CacheTasas): void {
  try {
    sessionStorage.setItem(CLAVE_CACHE, JSON.stringify(datos));
  } catch {
    // Sin almacenamiento se pide una vez por visita; no es un fallo.
  }
}

export function useTasasCambio(base: 'EUR' = 'EUR'): EstadoTasas {
  const [vivo, setVivo] = useState<CacheTasas | null>(() => leerCache());

  useEffect(() => {
    const worker = import.meta.env.VITE_TASAS_URL;
    if (!worker || leerCache()) return;

    let cancelado = false;
    const controlador = new AbortController();
    fetch(`${worker.replace(/\/+$/, '')}/tasas?base=${base}`, { signal: controlador.signal })
      .then((respuesta) => (respuesta.ok ? respuesta.json() : Promise.reject(new Error(String(respuesta.status)))))
      .then((datos: { rates?: Record<string, number> }) => {
        if (cancelado || !datos?.rates) return;
        // EUR es la base y siempre vale 1, diga lo que diga la respuesta.
        const tasas = { ...TASAS_CAMBIO_BASE, ...datos.rates, EUR: 1 } as TasasCambio;
        const actualizado = new Date().toISOString();
        guardarCache({ tasas, actualizado });
        setVivo({ tasas, actualizado });
      })
      .catch(() => {
        // Se queda la tabla estática: el cálculo no depende de esto.
      });

    return () => {
      cancelado = true;
      controlador.abort();
    };
  }, [base]);

  return vivo
    ? { tasas: vivo.tasas, fuente: 'vivo', actualizado: vivo.actualizado }
    : { tasas: TASAS_CAMBIO_BASE, fuente: 'estatico' };
}
