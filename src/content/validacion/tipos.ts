/**
 * Esquema de evidencia de validación de primera parte.
 *
 * NO se inventan datos: el fichero JSON en public/validacion/ es una plantilla
 * que el usuario rellena con sus pruebas reales. El build falla si el JSON
 * no cumple el esquema (verify:validacion).
 */

export type OrigenEvidencia = 'propia' | 'tercero-verificado';

export interface CasoReal {
  /** Identificador único del caso. */
  id: string;
  /** Qué subió el usuario (material, modelo, síntomas). */
  entrada: {
    material: string;
    modelo?: string;
    sintomaReportado: string;
    gcodeHash?: string; // opcional, para trazabilidad sin exponer el archivo
  };
  /** Qué detectó el analizador. */
  analisis: {
    materialDetectado: string;
    temperaturaCama: number | null;
    temperaturaHotend: number | null;
    alturaCapa: number | null;
    indiceRiesgo?: number; // solo si modo demo
    guiasSugeridas: string[]; // slugs de guías
  };
  /** Qué pasó en la impresión real. */
  resultado: {
    exito: boolean;
    descripcion: string;
    fotoUrls?: string[]; // rutas relativas a public/validacion/fotos/
    notas?: string;
  };
  /** Metadatos del caso. */
  metadata: {
    fecha: string; // ISO YYYY-MM-DD
    impresora: string;
    filamento: { marca: string; modelo: string; lote?: string };
    slicer: string;
    versionApp: string; // versión de wiiki-3d usada
  };
}

export interface MatrizValidacion {
  /** Filas: condición real (warping, stringing, etc.) */
  condicionReal: string;
  /** Columnas: predicción del analizador */
  predicho: string;
  /** Número de casos */
  cuenta: number;
}

export interface PruebaImpresion {
  id: string;
  titulo: string;
  /** Qué se imprime (archivo de calibración, torre de temperatura, etc.) */
  queSeImprime: string;
  /** Ajustes usados */
  ajustes: {
    material: string;
    temperaturaCama: number;
    temperaturaHotend: number;
    alturaCapa: number;
    velocidad: number;
    ventilador: number;
    otros?: string;
  };
  /** Qué se mide/observa */
  observacion: {
    que: string;
    criterioExito: string;
  };
  /** Resultados con fotos */
  resultados: {
    exito: boolean;
    fotoUrls: string[];
    notas: string;
    mediciones?: Record<string, number>;
  }[];
  /** Fuente del protocolo (guía, fabricante, etc.) */
  fuente: string;
  /** Alcance: qué NO prueba esto */
  alcance: string;
}

export interface ConfiguracionValidacion {
  /** Impresoras donde se han ejecutado pruebas */
  impresoras: {
    slug: string; // coincide con src/content/maquinas/catalogo.ts
    nombre: string;
    firmware?: string;
    modificaciones?: string[];
  }[];
  /** Filamentos probados */
  filamentos: {
    marca: string;
    modelo: string;
    familia: 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'PC' | 'PA' | string;
    lote?: string;
    secado?: boolean;
  }[];
  /** Casos reales documentados */
  casosReales: CasoReal[];
  /** Matriz de validación (confusion matrix style) */
  matriz: MatrizValidacion[];
  /** Pruebas de impresión estructuradas */
  pruebasImpresion: PruebaImpresion[];
  /** Resumen para mostrar en /acerca-de y /autor */
  resumen: {
    totalImpresoras: number;
    totalFilamentos: number;
    totalCasosReales: number;
    totalPruebas: number;
    tasaAciertoGlobal?: number; // 0-100
    ultimaActualizacion: string; // ISO
  };
}