/** Regresión directa de seoGuia, sin build, navegador ni dependencias nuevas. */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

/*
 * Node elimina los tipos TS, pero no resuelve los imports sin extensión que
 * usan `seo.ts` y lo que importa (`./seo-guia`, `./schema-templates`, …).
 *
 * En vez de mantener una lista de casos, se resuelve igual que el bundler: si
 * un import relativo no lleva extensión y el fichero `.ts` existe, se usa ése.
 * Si no existe, se deja a Node, que fallará como debe.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const seoUrl = new URL('../../src/lib/seo.ts', import.meta.url).href;
const loader = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && !/\.(ts|tsx|mjs|js|json)$/.test(specifier)) {
      const destino = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(destino))) {
        return nextResolve(destino.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});
let seoGuia;
let ORIGEN;
try {
  ({ seoGuia, ORIGEN } = await import(seoUrl));
} finally {
  loader.deregister();
}

const guia = {
  slug: 'regresion-seo',
  titulo: 'Diagnóstico según el montaje',
  sintoma: 'La pieza se despega',
  resumen: 'Las acciones dependen de las variables declaradas.',
  resumenExtra: 'No todas se aplican a la misma impresión.',
  minutos: 12,
  autor: { nombre: 'Publicación de prueba' },
  actualizado: '2026-04-15',
  fuentes: [],
  reglas: [
    { accion: 'Sube la temperatura', valor: '5 °C', cuando: { temperatura: 'baja' } },
    { accion: 'Baja la temperatura', valor: '5 °C', cuando: { temperatura: 'alta' } },
    ...Array.from({ length: 8 }, (_, i) => ({
      accion: `Ajusta el caso ${i + 1}`,
      cuando: { montaje: `caso-${i + 1}` },
    })),
  ],
};

/** El grafo publica el artículo de la guía y sus migas, en ese orden. */
const articuloDe = (schema) => schema['@graph'].find((n) => n['@type'] === 'Article');
const migasDe = (schema) => schema['@graph'].find((n) => n['@type'] === 'BreadcrumbList');

test('seoGuia no convierte reglas condicionales en pasos universales', () => {
  const { schema } = seoGuia(guia);
  assert.ok(!Object.hasOwn(articuloDe(schema), 'step'), 'las reglas condicionales no son una secuencia universal');
  assert.ok(!JSON.stringify(schema).includes('HowToStep'));
});

test('seoGuia describe un Article con URL, autor y revisión declarada', () => {
  const pagina = seoGuia(guia);
  const articulo = articuloDe(pagina.schema);
  const migas = migasDe(pagina.schema);
  const url = `${ORIGEN}/wiki/${guia.slug}/`;
  assert.equal(pagina.path, `/wiki/${guia.slug}/`);
  assert.equal(pagina.title, `${guia.sintoma} | ${guia.titulo} | wiiki-3d`);
  assert.equal(pagina.description, `${guia.resumen} ${guia.resumenExtra}`);
  assert.equal(pagina.lastmod, guia.actualizado);
  assert.equal(articulo['@context'], 'https://schema.org');
  assert.equal(articulo['@type'], 'Article');
  assert.equal(articulo.headline, pagina.title);
  assert.equal(articulo.description, guia.resumen);
  assert.equal(articulo.mainEntityOfPage?.['@id'], url);
  assert.equal(articulo.inLanguage, 'es-ES');
  assert.deepEqual(articulo.author, {
    '@type': 'Organization',
    name: guia.autor.nombre,
    url: 'https://wiiki-3d.com/autor/',
  });
  assert.equal(articulo.publisher?.['@type'], 'Organization');
  assert.equal(articulo.dateModified, guia.actualizado);
  assert.ok(!Object.hasOwn(articulo, 'datePublished'), 'una revisión no es una fecha de publicación');
  assert.ok(!Object.hasOwn(articulo, 'totalTime'), 'totalTime no corresponde a un Article');
  assert.equal(migas['@type'], 'BreadcrumbList');
  assert.equal(migas.itemListElement.at(-1).item, url);
});

test('seoGuia no depende del número de reglas ni inventa un resumen adicional', () => {
  const { description } = seoGuia({ ...guia, resumenExtra: undefined });
  assert.equal(description, guia.resumen);
  assert.deepEqual(seoGuia({ ...guia, reglas: [] }), seoGuia(guia));
});
