/** Regresión directa de seoGuia, sin build, navegador ni dependencias nuevas. */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Node elimina los tipos TS, pero no resuelve el import sin extensión de seo.ts.
const seoUrl = new URL('../../src/lib/seo.ts', import.meta.url).href;
const loader = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL === seoUrl && specifier === '../content/guias/autor') {
      return nextResolve(new URL('../../src/content/guias/autor.ts', import.meta.url).href, context);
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
  reglas: [
    { accion: 'Sube la temperatura', valor: '5 °C', cuando: { temperatura: 'baja' } },
    { accion: 'Baja la temperatura', valor: '5 °C', cuando: { temperatura: 'alta' } },
    ...Array.from({ length: 8 }, (_, i) => ({
      accion: `Ajusta el caso ${i + 1}`,
      cuando: { montaje: `caso-${i + 1}` },
    })),
  ],
};

test('seoGuia no convierte reglas condicionales en pasos universales', () => {
  const { schema } = seoGuia(guia);
  assert.ok(!Object.hasOwn(schema, 'step'), 'las reglas condicionales no son una secuencia universal');
  assert.ok(!JSON.stringify(schema).includes('HowToStep'));
});

test('seoGuia describe una WebPage con URL, autor y revisión declarada', () => {
  const pagina = seoGuia(guia);
  const { schema } = pagina;
  const url = `${ORIGEN}/wiki/${guia.slug}/`;
  const descripcion = `${guia.resumen} ${guia.resumenExtra}`;
  assert.equal(pagina.path, `/wiki/${guia.slug}/`);
  assert.equal(pagina.title, `${guia.sintoma} | ${guia.titulo} | wiiki-3d`);
  assert.equal(pagina.description, descripcion);
  assert.equal(pagina.lastmod, guia.actualizado);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.equal(schema['@type'], 'WebPage');
  assert.equal(schema.name, `${guia.sintoma}: ${guia.titulo}`);
  assert.equal(schema.description, descripcion);
  assert.equal(schema.url, url);
  assert.equal(schema.mainEntityOfPage, url);
  assert.equal(schema.inLanguage, 'es');
  assert.deepEqual(schema.author, {
    '@type': 'Organization',
    name: guia.autor.nombre,
    url: ORIGEN,
  });
  assert.deepEqual(schema.publisher, { '@type': 'Organization', name: 'wiiki-3d' });
  assert.equal(schema.dateModified, guia.actualizado);
  assert.ok(!Object.hasOwn(schema, 'datePublished'), 'una revisión no es una fecha de publicación');
  assert.ok(!Object.hasOwn(schema, 'totalTime'), 'totalTime no corresponde a WebPage');
});

test('seoGuia no depende del número de reglas ni inventa un resumen adicional', () => {
  const { schema, description } = seoGuia({ ...guia, resumenExtra: undefined });
  assert.equal(description, guia.resumen);
  assert.equal(schema.description, guia.resumen);
  assert.deepEqual(seoGuia({ ...guia, reglas: [] }), seoGuia(guia));
});
