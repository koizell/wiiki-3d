/**
 * Línea base reproducible del bundle inicial y de los chunks de guía.
 *
 * Ejecuta el build, mide bytes y gzip (nivel 9) y guarda el resultado en
 * scripts/verify/out/. La baseline versionada vive en scripts/verify/baselines/
 * para que la comprobación también funcione en un checkout limpio; nunca
 * presenta un delta como mejora sin esa referencia. Un entry cercano a 2 MB abre
 * seguimiento P1, no una reescritura.
 *
 * Uso:
 *   node scripts/verify/rendimiento-inicial.mjs --baseline
 *   node scripts/verify/rendimiento-inicial.mjs
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const DIST = join(RAIZ, 'dist');
const ASSETS = join(DIST, 'assets');
const OUT = join(RAIZ, 'scripts/verify/out');
const ACTUAL = join(OUT, 'rendimiento-inicial.json');
const BASELINE = join(RAIZ, 'scripts/verify/baselines/rendimiento-inicial.json');
const GZIP_LEVEL = 9;
const UMBRAL_P1_BYTES = 1_800_000;

const build = spawnSync('npm', ['run', 'build'], {
  cwd: RAIZ,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (build.error) throw build.error;
assert.equal(build.status, 0, `npm run build terminó con código ${build.status}`);

async function medir(archivo) {
  const contenido = await readFile(join(ASSETS, archivo));
  return {
    archivo,
    bytes: contenido.byteLength,
    gzip_bytes: gzipSync(contenido, { level: GZIP_LEVEL }).byteLength,
  };
}

function agrupar(archivos) {
  return {
    archivos: [...archivos].sort((a, b) => a.archivo.localeCompare(b.archivo)),
    bytes: archivos.reduce((total, archivo) => total + archivo.bytes, 0),
    gzip_bytes: archivos.reduce((total, archivo) => total + archivo.gzip_bytes, 0),
  };
}

const html = await readFile(join(DIST, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+\.js)"[^>]*>/g)]
  .map((coincidencia) => coincidencia[1]);
const precargas = [...html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*\bhref="([^"]+\.js)"[^>]*>/g)]
  .map((coincidencia) => coincidencia[1]);
assert.ok(scripts.length > 0, 'dist/index.html no declara un chunk inicial');

function nombreAsset(ruta) {
  const url = new URL(ruta, 'https://wiiki-3d.local');
  assert.equal(url.origin, 'https://wiiki-3d.local', `asset inicial externo: ${ruta}`);
  return basename(url.pathname);
}

const disponibles = await readdir(ASSETS);
const nombresIniciales = [...new Set([...scripts, ...precargas].map(nombreAsset))];
for (const nombre of nombresIniciales) {
  assert.ok(disponibles.includes(nombre), `falta el asset inicial ${nombre}`);
}
const inicial = agrupar(await Promise.all(nombresIniciales.map(medir)));

const chunksGuia = disponibles.filter((nombre) => /^(GuiaRoute|WikiIndexRoute|guias?)-.*\.js$/i.test(nombre));
assert.ok(chunksGuia.length > 0, 'no se encontraron chunks de guía');
const guias = agrupar(await Promise.all(chunksGuia.map(medir)));

for (const archivo of [...inicial.archivos, ...guias.archivos]) {
  assert.ok(archivo.bytes > 0, `${archivo.archivo} está vacío`);
  assert.ok(archivo.gzip_bytes > 0 && archivo.gzip_bytes < archivo.bytes, `${archivo.archivo} tiene un gzip inválido`);
}

const medicion = {
  fecha: new Date().toISOString(),
  comando_build: 'npm run build',
  gzip_nivel: GZIP_LEVEL,
  inicial,
  guias,
  seguimiento:
    inicial.bytes >= UMBRAL_P1_BYTES
      ? {
          prioridad: 'P1',
          tarea: 'Separar registro ligero de guías del contenido pesado sin perder HTML estático',
        }
      : null,
};

await mkdir(OUT, { recursive: true });
await writeFile(ACTUAL, `${JSON.stringify(medicion, null, 2)}\n`);

if (process.argv.includes('--baseline')) {
  await writeFile(BASELINE, `${JSON.stringify(medicion, null, 2)}\n`, { flag: 'wx' });
  console.log(`Baseline guardada en ${BASELINE}`);
} else {
  const previa = JSON.parse(await readFile(BASELINE, 'utf8'));
  assert.equal(previa.gzip_nivel, GZIP_LEVEL, 'la baseline usa otro nivel de gzip');
  const comparar = (antes, ahora) => ({
    bytes_delta: ahora.bytes - antes.bytes,
    gzip_bytes_delta: ahora.gzip_bytes - antes.gzip_bytes,
  });
  medicion.comparacion = {
    inicial: comparar(previa.inicial, inicial),
    guias: comparar(previa.guias, guias),
  };
  await writeFile(ACTUAL, `${JSON.stringify(medicion, null, 2)}\n`);
  console.log(`Comparación conservada en ${ACTUAL}; no implica mejora de CWV`);
}

console.log(`Inicial: ${inicial.bytes} bytes / ${inicial.gzip_bytes} gzip (${inicial.archivos.length} assets)`);
console.log(`Guías: ${guias.bytes} bytes / ${guias.gzip_bytes} gzip (${guias.archivos.length} chunks)`);
if (medicion.seguimiento) {
  console.log(`P1: ${medicion.seguimiento.tarea}`);
}
