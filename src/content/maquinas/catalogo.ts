import type { Filamento, Maquina } from './tipos.ts';

/**
 * El catálogo de arranque: 8 modelos, 4 marcas, 3 cinemáticas.
 *
 * El orden es el que propuso la estadística de ventas y uso (cuota de mercado
 * de Context, votos de comunidad y legado instalado): manda lo que la gente
 * tiene en casa, no lo que se anuncia este mes.
 *
 * ** Estado honesto de este catálogo: es una semilla. ** Las cifras con origen
 * `P` están pendientes de que el `recolector` traiga la ficha oficial. La
 * interfaz las muestra como pendientes; ninguna se rellena "de mientras".
 */

export const MAQUINAS: Maquina[] = [
  {
    slug: 'ender-3-v3-se',
    marca: 'Creality',
    modelo: 'Ender 3 V3 SE',
    familia: 'bed-slinger',
    cerrada: null,
    color: 0x2b2f38,
    acento: 0x9a3535,
    precioRef: '199 $',
    dims: [42, 36.6, 49],
    vol: [220, 220, 250],
    velMax: 250,
    tNozMax: 260,
    tCamaMax: 100,
    extrusor: 'Directo (Sprite)',
    boquilla: '0,4 mm',
    nivelacion: 'CR Touch + strain gauge',
    sensorFilamento: false,
    origen: { familia: 'T', cerrada: 'P', dims: 'T', vol: 'T', velMax: 'T', tNozMax: 'T', tCamaMax: 'T', extrusor: 'T', nivelacion: 'T' },
    fuentes: [
      { url: 'https://makerspecs.com/en/products/creality-ender-3-v3-se/', titulo: 'MakerSpecs · ficha de la Ender 3 V3 SE', origen: 'T' },
      { url: 'https://gavler.com/products/creality-ender-3-v3-se', titulo: 'Gavler · ficha y votos de comunidad', origen: 'T' },
    ],
    rasgos: {},
  },
  {
    slug: 'ender-3-v3-ke',
    marca: 'Creality',
    modelo: 'Ender 3 V3 KE',
    familia: 'bed-slinger',
    cerrada: null,
    color: 0x2b2f38,
    acento: 0x9a3535,
    precioRef: '299 $',
    dims: [43.3, 36.6, 49],
    vol: [220, 220, 240],
    velMax: 500,
    tNozMax: 300,
    tCamaMax: 100,
    extrusor: 'Directo (Sprite)',
    boquilla: '0,4 mm',
    nivelacion: 'Mesh',
    sensorFilamento: true,
    origen: { familia: 'T', cerrada: 'P', dims: 'T', vol: 'T', velMax: 'T', tNozMax: 'T', tCamaMax: 'T', extrusor: 'T', nivelacion: 'T' },
    fuentes: [
      { url: 'https://makerspecs.com/en/compare/creality-ender-3-v3-ke-vs-creality-ender-3-v3-se/', titulo: 'MakerSpecs · comparativa KE vs SE', origen: 'T' },
      { url: 'https://store.creality.com/blogs/all/ender-3-v3-se-vs-ke', titulo: 'Creality · SE vs KE (blog del fabricante)', origen: 'F' },
    ],
    rasgos: { ventiladoresDobles: true, carrilLinealX: true },
  },
  {
    slug: 'ad5x',
    marca: 'Flashforge',
    modelo: 'AD5X',
    // Core-XY afirmado por la wiki oficial de Flashforge. El cerramiento NO está
    // afirmado: se vende como kit de accesorio y el material cocinado lo deja sin
    // verificar. La familia es corexy-cerrada por el modo completo, pero `cerrada`
    // se queda null y el origen de familia pasa a P hasta tener fuente.
    familia: 'corexy-cerrada',
    cerrada: null,
    color: 0x2b2f38,
    acento: 0xf07c1f,
    precioRef: '~1.000 $',
    dims: null,
    vol: [220, 220, 220],
    velMax: 600,
    // 300 °C y 110 °C salen de la ficha oficial de Flashforge (Max Extruder Temp
    // y Max Bed Temp). Los 350 °C de zmod (firmware modificado) no son de fábrica.
    tNozMax: 300,
    tCamaMax: 110,
    extrusor: null,
    boquilla: '0,4 mm',
    nivelacion: null,
    sensorFilamento: true,
    origen: { familia: 'P', cerrada: 'P', dims: 'P', vol: 'T', velMax: 'T', tNozMax: 'F', tCamaMax: 'F', extrusor: 'P', nivelacion: 'P' },
    fuentes: [
      { url: 'https://www.flashforge.com/products/flashforge-ad5x-3d-printer', titulo: 'Flashforge · ficha oficial de la AD5X', origen: 'F' },
      { url: 'https://wiki.flashforge.com/en/ad5x/manual/intro', titulo: 'Flashforge · wiki oficial de la AD5X (Core-XY, tres husillos, IFS)', origen: 'F' },
      { url: 'https://github.com/ghzserg/zmod', titulo: 'zmod · configuración Klipper de la AD5X (recorridos, husillo, temperaturas)', origen: 'T' },
      { url: 'https://gavler.com/products/flashforge-ad5x', titulo: 'Gavler · ficha', origen: 'T' },
    ],
    rasgos: { ifsBobinas: 4, zTriple: true },
  },
  {
    slug: 'bambu-a1',
    marca: 'Bambu Lab',
    modelo: 'A1',
    // «Bed Slinger with CoreXY Speed And Quality»: la página de Bambu la llama bed
    // slinger, y el catálogo la tenía como CoreXY abierta. La velocidad de 500 mm/s
    // es real; la cinemática no es CoreXY.
    familia: 'bed-slinger',
    cerrada: null,
    color: 0xd8dbe0,
    acento: 0x00ae42,
    precioRef: '~350 $',
    dims: [46.5, 41, 43],
    vol: [256, 256, 256],
    velMax: 500,
    tNozMax: 300,
    tCamaMax: 100,
    extrusor: 'Directo',
    boquilla: '0,4 mm',
    nivelacion: 'Auto',
    sensorFilamento: true,
    origen: { familia: 'F', cerrada: 'P', dims: 'F', vol: 'F', velMax: 'F', tNozMax: 'F', tCamaMax: 'F', extrusor: 'F', nivelacion: 'F' },
    fuentes: [
      { url: 'https://bambulab.com/en/a1', titulo: 'Bambu Lab · página de producto de la A1', origen: 'F' },
      { url: 'https://bambulab.com/en/a1/tech-specs', titulo: 'Bambu Lab · especificaciones técnicas de la A1', origen: 'F' },
    ],
    rasgos: {},
  },
  {
    slug: 'bambu-p1s',
    marca: 'Bambu Lab',
    modelo: 'P1S',
    familia: 'corexy-cerrada',
    cerrada: true,
    color: 0x1b1e24,
    acento: 0x00ae42,
    precioRef: '399 $',
    dims: [38.9, 38.9, 45.8],
    vol: [256, 256, 256],
    velMax: 500,
    tNozMax: 300,
    tCamaMax: 100,
    extrusor: 'Directo',
    boquilla: '0,4 mm',
    nivelacion: 'Auto',
    sensorFilamento: true,
    origen: { familia: 'F', cerrada: 'F', dims: 'F', vol: 'F', velMax: 'F', tNozMax: 'F', tCamaMax: 'F', extrusor: 'F', nivelacion: 'F' },
    fuentes: [
      { url: 'https://us.store.bambulab.com/products/p1s', titulo: 'Bambu Lab · tienda oficial de la P1S', origen: 'F' },
    ],
    rasgos: { filtroCarbon: true },
  },
  {
    slug: 'prusa-mk4s',
    marca: 'Prusa',
    modelo: 'MK4S',
    familia: 'bed-slinger',
    cerrada: false,
    color: 0x3c4149,
    acento: 0xf26b21,
    precioRef: '~800 $',
    dims: [50, 55, 40], // Sin bobina, según la ficha oficial.
    vol: [250, 210, 220],
    velMax: 500,
    tNozMax: 290, // wiki/cooked/rasgos-visuales-mk4s.md · A-001 (2026-11-24).
    tCamaMax: 120,
    extrusor: 'Directo (Nextruder)',
    boquilla: '0,4 mm',
    nivelacion: 'Mesh + load cell',
    sensorFilamento: true,
    origen: { familia: 'F', cerrada: 'F', dims: 'F', vol: 'F', velMax: 'F', tNozMax: 'F', tCamaMax: 'F', extrusor: 'F', nivelacion: 'F' },
    fuentes: [
      { url: 'https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-6/', titulo: 'Prusa · ficha de la MK4S', origen: 'F' },
    ],
    rasgos: {},
  },
  {
    slug: 'prusa-core-one',
    marca: 'Prusa',
    modelo: 'CORE One',
    familia: 'corexy-cerrada',
    cerrada: true,
    color: 0x3c4149,
    acento: 0xf26b21,
    precioRef: '1.299 $',
    dims: null,
    vol: [250, 220, 270],
    velMax: 500,
    tNozMax: 300,
    tCamaMax: 120,
    extrusor: 'Directo (Nextruder)',
    boquilla: '0,4 mm',
    nivelacion: 'Mesh + load cell',
    sensorFilamento: true,
    origen: { familia: 'F', cerrada: 'F', dims: 'P', vol: 'F', velMax: 'F', tNozMax: 'F', tCamaMax: 'F', extrusor: 'F', nivelacion: 'F' },
    fuentes: [
      { url: 'https://blog.prusa3d.com/introducing-prusa-core-one-fully-enclosed-corexy-3d-printer-with-active-temperature-control_105477/', titulo: 'Prusa · presentación de la CORE One original (2024)', origen: 'F' },
    ],
    rasgos: { bobinaLateral: true },
  },
  {
    slug: 'elegoo-mars-5-ultra',
    marca: 'Elegoo',
    modelo: 'Mars 5 Ultra',
    familia: 'resina',
    cerrada: null,
    color: 0x1b1e24,
    acento: 0xf07c1f,
    precioRef: '300 $',
    dims: null,
    vol: null,
    velMax: null,
    tNozMax: null,
    tCamaMax: null,
    extrusor: null,
    boquilla: '— (LCD 9K)',
    nivelacion: null,
    sensorFilamento: false,
    origen: { familia: 'T', cerrada: null, dims: 'P', vol: 'P', velMax: null, tNozMax: null, tCamaMax: null, extrusor: null, nivelacion: null },
    fuentes: [
      { url: 'https://gavler.com/products/elegoo-mars-5-ultra', titulo: 'Gavler · ficha', origen: 'T' },
    ],
    rasgos: {},
  },
];

/** Filamentos: genéricos por familia, más tres marcas que publican su perfil. */
export const FILAMENTOS: Filamento[] = [
  { id: 'pla-gen', nombre: 'PLA genérico', marca: null, familia: 'PLA', noz: [190, 220], cama: [50, 60], abierta: true },
  { id: 'petg-gen', nombre: 'PETG genérico', marca: null, familia: 'PETG', noz: [230, 250], cama: [70, 85], abierta: true },
  { id: 'abs-gen', nombre: 'ABS genérico', marca: null, familia: 'ABS', noz: [240, 270], cama: [90, 100], abierta: false },
  { id: 'asa-gen', nombre: 'ASA genérico', marca: null, familia: 'ASA', noz: [240, 270], cama: [90, 100], abierta: false },
  { id: 'tpu-gen', nombre: 'TPU genérico', marca: null, familia: 'TPU', noz: [210, 230], cama: [40, 60], abierta: true },
  { id: 'bambu-basic', nombre: 'Bambu Lab PLA Basic', marca: 'Bambu Lab', familia: 'PLA', noz: [190, 230], cama: [35, 65], abierta: true },
  { id: 'prusament', nombre: 'Prusament PLA', marca: 'Prusa', familia: 'PLA', noz: [205, 225], cama: [55, 60], abierta: true },
  { id: 'esun-pla', nombre: 'eSUN PLA+', marca: 'eSUN', familia: 'PLA', noz: [205, 225], cama: [45, 60], abierta: true },
];

/** Busca una máquina por su slug. Devuelve `null` si no existe. */
export function maquinaPorSlug(slug: string): Maquina | null {
  return MAQUINAS.find((m) => m.slug === slug) ?? null;
}

/** Busca un filamento por su id. Devuelve `null` si no existe. */
export function filamentoPorId(id: string): Filamento | null {
  return FILAMENTOS.find((f) => f.id === id) ?? null;
}
