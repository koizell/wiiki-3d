/**
 * Regresiones del HTML estático que ve quien llega sin JavaScript.
 *
 * Dos fallos reproducidos en producción el 29-11-2026:
 *
 *  1. `/taller/` decía «Gramos de filamento × precio por kilogramo». El motor sí
 *     divide entre 1000, pero la explicación pública no: quien multiplica lo que
 *     ve no le sale la cifra. La comprobación usa la misma línea que la herramienta
 *     (`lineaCalculo`) con 100 g a 20 €/kg.
 *  2. `/wiki/warping-pla/` anunciaba «0 acciones» en el recorrido y en la etapa 2,
 *     mientras la etapa 4 mostraba las 13 del catálogo. Sin JavaScript no hay
 *     montaje marcado, así que el contador personalizado no puede pretenderse.
 *
 * SSR real con Vite, igual que `export-static.mjs`. Sin build, sin navegador y sin
 * servicios remotos. Uso: node scripts/verify/contenido-estatico.mjs
 */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
let pruebas = 0;
let fallos = 0;
function comprobar(nombre, fn) {
  pruebas++;
  try {
    fn();
    console.log(`OK ${nombre}`);
  } catch (error) {
    fallos++;
    console.error(`FAIL ${nombre}\n${error.message}`);
  }
}
const texto = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
});

try {
  const { paginasEstaticas } = await vite.ssrLoadModule('/src/lib/static-pages.tsx');
  const paginas = paginasEstaticas();
  const porRuta = (path) => {
    const pagina = paginas.find((p) => p.seo.path === path);
    assert.ok(pagina, `Existe la página estática ${path}`);
    return { html: pagina.html, texto: texto(pagina.html) };
  };

  const taller = porRuta('/taller/');
  comprobar('taller: la explicación pública incluye la conversión de gramos a kilogramos', () => {
    assert.match(taller.texto, /÷ 1000/);
    assert.doesNotMatch(taller.texto, /Gramos de filamento × precio por kilogramo\./);
  });
  comprobar('taller: el ejemplo coincide con la línea que calcula la herramienta', () => {
    assert.match(taller.texto, /100,00 g ÷ 1000 × 20,00 €\/kg = 2,00 €/);
  });

  const guerra = porRuta('/wiki/warping-pla/');
  comprobar('guía sin JS: el recorrido cuenta las acciones posibles, no cero', () => {
    assert.match(guerra.html, /aria-label="Acciones: 13 acciones posibles"/);
    assert.doesNotMatch(guerra.html, /aria-label="Acciones: 0 acciones"/);
  });
  comprobar('guía sin JS: la etapa 2 distingue el catálogo del filtro personalizado', () => {
    assert.match(guerra.texto, /Esta guía puede llegar a recomendar 13 acciones/);
    assert.doesNotMatch(guerra.texto, /salen 0 acciones/);
    assert.match(guerra.html, /<strong>13<\/strong><span>acciones posibles<\/span>/);
    assert.match(guerra.texto, /Sin JavaScript se muestra el catálogo completo/);
    assert.doesNotMatch(guerra.texto, /Nada marcado todavía/);
  });
  comprobar('guía sin JS: el recetario sigue teniendo las 13 acciones con sus condiciones', () => {
    assert.equal((guerra.html.match(/<li class="accion" data-regla="/g) ?? []).length, 13);
    assert.match(guerra.texto, /Estas son las 13 acciones que esta guía puede llegar a recomendar/);
  });
  comprobar('guía sin JS: la regla de corriente aporta un contraste reproducible con su fuente', () => {
    assert.match(guerra.texto, /Dos piezas iguales/);
    assert.match(guerra.texto, /sólo se diferencian en el aire/);
    assert.match(guerra.texto, /Bambu no da cifras/);
  });
} finally {
  await vite.close();
}
console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones de contenido estático correctas; ${fallos} fallos.`);
process.exitCode = fallos ? 1 : 0;
