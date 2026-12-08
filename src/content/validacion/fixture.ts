/**
 * Cargador de la evidencia de validación (versión navegador).
 *
 * En build (SSR): carga desde public/validacion/evidencia.json via fetch.
 * En cliente: fetch dinámico (la ruta es estática).
 * Cachea el resultado.
 *
 * La validación de esquema se hace en scripts/verify/validacion.mjs (Node).
 */
import type { ConfiguracionValidacion } from './tipos';

export function validarEvidencia(data: unknown): ConfiguracionValidacion {
  if (!data || typeof data !== 'object') {
    throw new Error('Evidencia: raíz debe ser objeto');
  }

  const d = data as Record<string, unknown>;
  const familiasValidas = ['PLA', 'PETG', 'ABS', 'ASA', 'TPU', 'PC', 'PA'];

  // Silenciar warnings de variables no usadas (se usan en bucles de validación)
  void familiasValidas;

  // Silenciar warnings de funciones no usadas (se usan en bucles de validación)
  void validarNoPlaceholder;
  void validarPositivo;
  void validarFecha;

  function validarNoPlaceholder(valor: string, campo: string): string {
    const v = valor.trim();
    if (!v) throw new Error(campo + ': cadena vacía');
    const lower = v.toLowerCase();
    if (lower === 'todo' || lower === 'ejemplo' || lower === 'placeholder' || lower === 'pendiente') {
      throw new Error(campo + ': valor placeholder no permitido ("' + v + '")');
    }
    return v;
  }

  function validarPositivo(valor: number, campo: string): number {
    if (!Number.isFinite(valor) || valor < 0) {
      throw new Error(campo + ': debe ser número >= 0 (recibido: ' + valor + ')');
    }
    return valor;
  }

  function validarFecha(valor: string, campo: string): string {
    const v = valor.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      throw new Error(campo + ': fecha inválida, usar YYYY-MM-DD (recibido: "' + v + '")');
    }
    const fecha = new Date(v + 'T00:00:00Z');
    if (isNaN(fecha.getTime())) {
      throw new Error(campo + ': fecha no parseable (recibido: "' + v + '")');
    }
    return v;
  }

  if (!Array.isArray(d.impresoras)) throw new Error('impresoras: debe ser array');
  for (let i = 0; i < d.impresoras.length; i++) {
    const imp = d.impresoras[i] as Record<string, unknown>;
    if (!imp.slug || typeof imp.slug !== 'string') throw new Error('impresoras[' + i + '].slug: requerido string');
    if (!imp.slug.trim()) throw new Error('impresoras[' + i + '].slug: cadena vacía');
    const lower = imp.slug.trim().toLowerCase();
    if (lower === 'todo' || lower === 'ejemplo' || lower === 'placeholder' || lower === 'pendiente') {
      throw new Error('impresoras[' + i + '].slug: valor placeholder no permitido ("' + imp.slug + '")');
    }
    if (!imp.nombre || typeof imp.nombre !== 'string') throw new Error('impresoras[' + i + '].nombre: requerido string');
    if (!imp.nombre.trim()) throw new Error('impresoras[' + i + '].nombre: cadena vacía');
    const lowerNom = imp.nombre.trim().toLowerCase();
    if (lowerNom === 'todo' || lowerNom === 'ejemplo' || lowerNom === 'placeholder' || lowerNom === 'pendiente') {
      throw new Error('impresoras[' + i + '].nombre: valor placeholder no permitido ("' + imp.nombre + '")');
    }
  }

  if (!Array.isArray(d.filamentos)) throw new Error('filamentos: debe ser array');
  for (let i = 0; i < d.filamentos.length; i++) {
    const fil = d.filamentos[i] as Record<string, unknown>;
    if (!fil.marca || typeof fil.marca !== 'string') throw new Error('filamentos[' + i + '].marca: requerido string');
    if (!fil.marca.trim()) throw new Error('filamentos[' + i + '].marca: cadena vacía');
    const lowerMarca = fil.marca.trim().toLowerCase();
    if (lowerMarca === 'todo' || lowerMarca === 'ejemplo' || lowerMarca === 'placeholder' || lowerMarca === 'pendiente') {
      throw new Error('filamentos[' + i + '].marca: valor placeholder no permitido ("' + fil.marca + '")');
    }
    if (!fil.modelo || typeof fil.modelo !== 'string') throw new Error('filamentos[' + i + '].modelo: requerido string');
    if (!fil.modelo.trim()) throw new Error('filamentos[' + i + '].modelo: cadena vacía');
    const lowerMod = fil.modelo.trim().toLowerCase();
    if (lowerMod === 'todo' || lowerMod === 'ejemplo' || lowerMod === 'placeholder' || lowerMod === 'pendiente') {
      throw new Error('filamentos[' + i + '].modelo: valor placeholder no permitido ("' + fil.modelo + '")');
    }
    if (!fil.familia || typeof fil.familia !== 'string') throw new Error('filamentos[' + i + '].familia: requerido string');
    if (!fil.familia.trim()) throw new Error('filamentos[' + i + '].familia: cadena vacía');
    const fam = fil.familia.trim();
    const familiasValidas = ['PLA', 'PETG', 'ABS', 'ASA', 'TPU', 'PC', 'PA'];
    if (!familiasValidas.includes(fam) && !/^[A-Z][A-Z0-9]*$/.test(fam)) {
      throw new Error('filamentos[' + i + '].familia: familia no estándar (' + fam + ')');
    }
  }

  if (!Array.isArray(d.casosReales)) throw new Error('casosReales: debe ser array');
  for (let i = 0; i < d.casosReales.length; i++) {
    const c = d.casosReales[i] as Record<string, unknown>;
    if (!c.id || typeof c.id !== 'string') throw new Error('casosReales[' + i + '].id: requerido string');
    if (!c.id.trim()) throw new Error('casosReales[' + i + '].id: cadena vacía');
    const lowerId = c.id.trim().toLowerCase();
    if (lowerId === 'todo' || lowerId === 'ejemplo' || lowerId === 'placeholder' || lowerId === 'pendiente') {
      throw new Error('casosReales[' + i + '].id: valor placeholder no permitido ("' + c.id + '")');
    }

    const entrada = c.entrada as Record<string, unknown>;
    if (!entrada) throw new Error('casosReales[' + i + '].entrada: requerido');
    if (!entrada.material || typeof entrada.material !== 'string') throw new Error('casosReales[' + i + '].entrada.material: requerido');
    if (!entrada.material.trim()) throw new Error('casosReales[' + i + '].entrada.material: cadena vacía');
    const lowerMat = entrada.material.trim().toLowerCase();
    if (lowerMat === 'todo' || lowerMat === 'ejemplo' || lowerMat === 'placeholder' || lowerMat === 'pendiente') {
      throw new Error('casosReales[' + i + '].entrada.material: valor placeholder no permitido ("' + entrada.material + '")');
    }
    if (!entrada.sintomaReportado || typeof entrada.sintomaReportado !== 'string') throw new Error('casosReales[' + i + '].entrada.sintomaReportado: requerido');
    if (!entrada.sintomaReportado.trim()) throw new Error('casosReales[' + i + '].entrada.sintomaReportado: cadena vacía');
    const lowerSint = entrada.sintomaReportado.trim().toLowerCase();
    if (lowerSint === 'todo' || lowerSint === 'ejemplo' || lowerSint === 'placeholder' || lowerSint === 'pendiente') {
      throw new Error('casosReales[' + i + '].entrada.sintomaReportado: valor placeholder no permitido ("' + entrada.sintomaReportado + '")');
    }

    const analisis = c.analisis as Record<string, unknown>;
    if (!analisis) throw new Error('casosReales[' + i + '].analisis: requerido');
    if (!analisis.materialDetectado || typeof analisis.materialDetectado !== 'string') throw new Error('casosReales[' + i + '].analisis.materialDetectado: requerido');
    if (!analisis.materialDetectado.trim()) throw new Error('casosReales[' + i + '].analisis.materialDetectado: cadena vacía');
    const lowerMatDet = analisis.materialDetectado.trim().toLowerCase();
    if (lowerMatDet === 'todo' || lowerMatDet === 'ejemplo' || lowerMatDet === 'placeholder' || lowerMatDet === 'pendiente') {
      throw new Error('casosReales[' + i + '].analisis.materialDetectado: valor placeholder no permitido ("' + analisis.materialDetectado + '")');
    }
    if (analisis.temperaturaCama !== null && (typeof analisis.temperaturaCama !== 'number' || !Number.isFinite(analisis.temperaturaCama))) {
      throw new Error('casosReales[' + i + '].analisis.temperaturaCama: number o null');
    }
    if (analisis.temperaturaHotend !== null && (typeof analisis.temperaturaHotend !== 'number' || !Number.isFinite(analisis.temperaturaHotend))) {
      throw new Error('casosReales[' + i + '].analisis.temperaturaHotend: number o null');
    }
    if (analisis.alturaCapa !== null && (typeof analisis.alturaCapa !== 'number' || !Number.isFinite(analisis.alturaCapa))) {
      throw new Error('casosReales[' + i + '].analisis.alturaCapa: number o null');
    }
    if (!Array.isArray(analisis.guiasSugeridas)) throw new Error('casosReales[' + i + '].analisis.guiasSugeridas: debe ser array');

    const resultado = c.resultado as Record<string, unknown>;
    if (!resultado) throw new Error('casosReales[' + i + '].resultado: requerido');
    if (typeof resultado.exito !== 'boolean') throw new Error('casosReales[' + i + '].resultado.exito: requerido boolean');
    if (!resultado.descripcion || typeof resultado.descripcion !== 'string') throw new Error('casosReales[' + i + '].resultado.descripcion: requerido');
    if (!resultado.descripcion.trim()) throw new Error('casosReales[' + i + '].resultado.descripcion: cadena vacía');
    const lowerDesc = resultado.descripcion.trim().toLowerCase();
    if (lowerDesc === 'todo' || lowerDesc === 'ejemplo' || lowerDesc === 'placeholder' || lowerDesc === 'pendiente') {
      throw new Error('casosReales[' + i + '].resultado.descripcion: valor placeholder no permitido ("' + resultado.descripcion + '")');
    }

    const metadata = c.metadata as Record<string, unknown>;
    if (!metadata) throw new Error('casosReales[' + i + '].metadata: requerido');
    const fecha = metadata.fecha as string;
    if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error('casosReales[' + i + '].metadata.fecha: formato YYYY-MM-DD');
    if (!metadata.impresora || typeof metadata.impresora !== 'string') throw new Error('casosReales[' + i + '].metadata.impresora: requerido');
    if (!metadata.impresora.trim()) throw new Error('casosReales[' + i + '].metadata.impresora: cadena vacía');
    const lowerImp = metadata.impresora.trim().toLowerCase();
    if (lowerImp === 'todo' || lowerImp === 'ejemplo' || lowerImp === 'placeholder' || lowerImp === 'pendiente') {
      throw new Error('casosReales[' + i + '].metadata.impresora: valor placeholder no permitido ("' + metadata.impresora + '")');
    }
    const fil = metadata.filamento as Record<string, unknown>;
    if (!fil) throw new Error('casosReales[' + i + '].metadata.filamento: requerido');
    if (!fil.marca || typeof fil.marca !== 'string') throw new Error('casosReales[' + i + '].metadata.filamento.marca: requerido');
    if (!fil.modelo || typeof fil.modelo !== 'string') throw new Error('casosReales[' + i + '].metadata.filamento.modelo: requerido');
    if (!metadata.slicer || typeof metadata.slicer !== 'string') throw new Error('casosReales[' + i + '].metadata.slicer: requerido');
    if (!metadata.versionApp || typeof metadata.versionApp !== 'string') throw new Error('casosReales[' + i + '].metadata.versionApp: requerido');
  }

  if (!Array.isArray(d.matriz)) throw new Error('matriz: debe ser array');
  for (let i = 0; i < d.matriz.length; i++) {
    const m = d.matriz[i] as Record<string, unknown>;
    if (!m.condicionReal || typeof m.condicionReal !== 'string') throw new Error('matriz[' + i + '].condicionReal: requerido string');
    if (!m.condicionReal.trim()) throw new Error('matriz[' + i + '].condicionReal: cadena vacía');
    const lowerCR = m.condicionReal.trim().toLowerCase();
    if (lowerCR === 'todo' || lowerCR === 'ejemplo' || lowerCR === 'placeholder' || lowerCR === 'pendiente') {
      throw new Error('matriz[' + i + '].condicionReal: valor placeholder no permitido ("' + m.condicionReal + '")');
    }
    if (!m.predicho || typeof m.predicho !== 'string') throw new Error('matriz[' + i + '].predicho: requerido string');
    if (!m.predicho.trim()) throw new Error('matriz[' + i + '].predicho: cadena vacía');
    const lowerPred = m.predicho.trim().toLowerCase();
    if (lowerPred === 'todo' || lowerPred === 'ejemplo' || lowerPred === 'placeholder' || lowerPred === 'pendiente') {
      throw new Error('matriz[' + i + '].predicho: valor placeholder no permitido ("' + m.predicho + '")');
    }
    if (typeof m.cuenta !== 'number' || !Number.isInteger(m.cuenta) || m.cuenta < 0) {
      throw new Error('matriz[' + i + '].cuenta: entero >= 0');
    }
    if (m.cuenta === 0) throw new Error('matriz[' + i + '].cuenta: no puede ser 0');
  }

  if (!Array.isArray(d.pruebasImpresion)) throw new Error('pruebasImpresion: debe ser array');
  for (let i = 0; i < d.pruebasImpresion.length; i++) {
    const p = d.pruebasImpresion[i] as Record<string, unknown>;
    if (!p.id || typeof p.id !== 'string') throw new Error('pruebasImpresion[' + i + '].id: requerido string');
    if (!p.id.trim()) throw new Error('pruebasImpresion[' + i + '].id: cadena vacía');
    const lowerId = p.id.trim().toLowerCase();
    if (lowerId === 'todo' || lowerId === 'ejemplo' || lowerId === 'placeholder' || lowerId === 'pendiente') {
      throw new Error('pruebasImpresion[' + i + '].id: valor placeholder no permitido ("' + p.id + '")');
    }
    if (!p.titulo || typeof p.titulo !== 'string') throw new Error('pruebasImpresion[' + i + '].titulo: requerido string');
    if (!p.titulo.trim()) throw new Error('pruebasImpresion[' + i + '].titulo: cadena vacía');
    const lowerTit = p.titulo.trim().toLowerCase();
    if (lowerTit === 'todo' || lowerTit === 'ejemplo' || lowerTit === 'placeholder' || lowerTit === 'pendiente') {
      throw new Error('pruebasImpresion[' + i + '].titulo: valor placeholder no permitido ("' + p.titulo + '")');
    }
    if (!p.queSeImprime || typeof p.queSeImprime !== 'string') throw new Error('pruebasImpresion[' + i + '].queSeImprime: requerido string');
    if (!p.queSeImprime.trim()) throw new Error('pruebasImpresion[' + i + '].queSeImprime: cadena vacía');
    const lowerQue = p.queSeImprime.trim().toLowerCase();
    if (lowerQue === 'todo' || lowerQue === 'ejemplo' || lowerQue === 'placeholder' || lowerQue === 'pendiente') {
      throw new Error('pruebasImpresion[' + i + '].queSeImprime: valor placeholder no permitido ("' + p.queSeImprime + '")');
    }
    if (!p.fuente || typeof p.fuente !== 'string') throw new Error('pruebasImpresion[' + i + '].fuente: requerido string');
    if (!p.fuente.trim()) throw new Error('pruebasImpresion[' + i + '].fuente: cadena vacía');
    const lowerFu = p.fuente.trim().toLowerCase();
    if (lowerFu === 'todo' || lowerFu === 'ejemplo' || lowerFu === 'placeholder' || lowerFu === 'pendiente') {
      throw new Error('pruebasImpresion[' + i + '].fuente: valor placeholder no permitido ("' + p.fuente + '")');
    }
    if (!p.alcance || typeof p.alcance !== 'string') throw new Error('pruebasImpresion[' + i + '].alcance: requerido string');
    if (!p.alcance.trim()) throw new Error('pruebasImpresion[' + i + '].alcance: cadena vacía');
    const lowerAlc = p.alcance.trim().toLowerCase();
    if (lowerAlc === 'todo' || lowerAlc === 'ejemplo' || lowerAlc === 'placeholder' || lowerAlc === 'pendiente') {
      throw new Error('pruebasImpresion[' + i + '].alcance: valor placeholder no permitido ("' + p.alcance + '")');
    }
    if (!Array.isArray(p.resultados)) throw new Error('pruebasImpresion[' + i + '].resultados: array requerido');
    for (let j = 0; j < p.resultados.length; j++) {
      const r = p.resultados[j] as Record<string, unknown>;
      if (typeof r.exito !== 'boolean') throw new Error('pruebasImpresion[' + i + '].resultados[' + j + '].exito: boolean requerido');
      if (!Array.isArray(r.fotoUrls)) throw new Error('pruebasImpresion[' + i + '].resultados[' + j + '].fotoUrls: array requerido');
      for (const url of r.fotoUrls) {
        if (typeof url !== 'string' || !url.trim()) throw new Error('pruebasImpresion[' + i + '].resultados[' + j + '].fotoUrls: URL vacía');
      }
      if (!r.notas || typeof r.notas !== 'string') throw new Error('pruebasImpresion[' + i + '].resultados[' + j + '].notas: requerido');
      if (!r.notas.trim()) throw new Error('pruebasImpresion[' + i + '].resultados[' + j + '].notas: cadena vacía');
      const lowerNot = r.notas.trim().toLowerCase();
      if (lowerNot === 'todo' || lowerNot === 'ejemplo' || lowerNot === 'placeholder' || lowerNot === 'pendiente') {
        throw new Error('pruebasImpresion[' + i + '].resultados[' + j + '].notas: valor placeholder no permitido ("' + r.notas + '")');
      }
    }
  }

  if (!d.resumen || typeof d.resumen !== 'object') throw new Error('resumen: objeto requerido');
  const res = d.resumen as Record<string, unknown>;
  for (const campo of ['totalImpresoras', 'totalFilamentos', 'totalCasosReales', 'totalPruebas', 'ultimaActualizacion']) {
    if (!(campo in res)) throw new Error('resumen.' + campo + ': requerido');
  }
  if (typeof res.totalImpresoras !== 'number' || res.totalImpresoras < 0) throw new Error('resumen.totalImpresoras: número >= 0');
  if (typeof res.totalFilamentos !== 'number' || res.totalFilamentos < 0) throw new Error('resumen.totalFilamentos: número >= 0');
  if (typeof res.totalCasosReales !== 'number' || res.totalCasosReales < 0) throw new Error('resumen.totalCasosReales: número >= 0');
  if (typeof res.totalPruebas !== 'number' || res.totalPruebas < 0) throw new Error('resumen.totalPruebas: número >= 0');
  const ultAct = res.ultimaActualizacion as string;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ultAct)) throw new Error('resumen.ultimaActualizacion: YYYY-MM-DD');
  if (res.tasaAciertoGlobal !== undefined) {
    const tasa = res.tasaAciertoGlobal as number;
    if (typeof tasa !== 'number' || tasa < 0 || tasa > 100) throw new Error('resumen.tasaAciertoGlobal: 0-100');
  }

  if (res.totalImpresoras !== d.impresoras.length) throw new Error('resumen.totalImpresoras (' + res.totalImpresoras + ') != impresoras.length (' + d.impresoras.length + ')');
  if (res.totalFilamentos !== d.filamentos.length) throw new Error('resumen.totalFilamentos (' + res.totalFilamentos + ') != filamentos.length (' + d.filamentos.length + ')');
  if (res.totalCasosReales !== d.casosReales.length) throw new Error('resumen.totalCasosReales (' + res.totalCasosReales + ') != casosReales.length (' + d.casosReales.length + ')');
  if (res.totalPruebas !== d.pruebasImpresion.length) throw new Error('resumen.totalPruebas (' + res.totalPruebas + ') != pruebasImpresion.length (' + d.pruebasImpresion.length + ')');

  return data as ConfiguracionValidacion;
}

let cache: ConfiguracionValidacion | null = null;
let promiseCache: Promise<ConfiguracionValidacion> | null = null;

const RUTA_EVIDENCIA = '/validacion/evidencia.json';

export async function cargarEvidencia(): Promise<ConfiguracionValidacion> {
  if (cache) return cache;
  if (promiseCache) return promiseCache;

  promiseCache = (async () => {
    const respuesta = await fetch(RUTA_EVIDENCIA, { cache: 'no-store' });
    if (!respuesta.ok) {
      throw new Error('No se pudo cargar ' + RUTA_EVIDENCIA + ': ' + respuesta.status + ' ' + respuesta.statusText);
    }
    const data = await respuesta.json();
    return validarEvidencia(data);
  })();

  try {
    cache = await promiseCache;
    return cache;
  } finally {
    promiseCache = null;
  }
}

export async function obtenerResumen(): Promise<ConfiguracionValidacion['resumen']> {
  const evidencia = await cargarEvidencia();
  return evidencia.resumen;
}

export type { ConfiguracionValidacion, CasoReal, MatrizValidacion, PruebaImpresion } from './tipos';