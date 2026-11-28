/**
 * Regresión UI/privacidad AdSense, sin build ni servicios remotos.
 * SSR real con Vite, igual que export-static y verify/demo.
 * Uso: node scripts/verify/adsense-ui.mjs
 */
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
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
function fila(html, etiqueta) {
  const match = html.match(new RegExp(`<dt>${etiqueta}</dt><dd>([\\s\\S]*?)</dd>`));
  assert.ok(match, `Existe la fila ${etiqueta}`);
  return texto(match[1]);
}
function seccion(html, titulo) {
  const match = html.match(new RegExp(`<section><h2>${titulo}</h2>([\\s\\S]*?)</section>`));
  assert.ok(match, `Existe la sección ${titulo}`);
  return match[1];
}
function render(Componente, props) {
  return renderToStaticMarkup(createElement(MemoryRouter, null,
    createElement(Componente, props)));
}

const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  plugins: [{
    name: 'adsense-ui-componentes-privados',
    enforce: 'pre',
    transform(code, id) {
      // Sólo la instancia de prueba expone estas funciones, sin editar su fuente.
      if (id === `${root}src/routes/GuiaRoute.tsx`) {
        return `${code}\nexport { FueraDeAlcance as PruebaFuera };`;
      }
      if (id === `${root}src/routes/MaquinasRoute.tsx`) {
        return `${code}\nexport { FilaCampo as PruebaFila };`;
      }
    },
  }],
});

try {
  const { default: Maquinas, PruebaFila } = await vite.ssrLoadModule('/src/routes/MaquinasRoute.tsx');
  const { default: Info } = await vite.ssrLoadModule('/src/routes/InfoRoute.tsx');
  const { PruebaFuera } = await vite.ssrLoadModule('/src/routes/GuiaRoute.tsx');
  const { MAQUINAS } = await vite.ssrLoadModule('/src/content/maquinas/catalogo.ts');
  const { GUIAS } = await vite.ssrLoadModule('/src/lib/guias.ts');
  const ad5x = MAQUINAS.find((m) => m.modelo === 'AD5X');
  assert.ok(ad5x, 'El catálogo real incluye AD5X');
  const catalogo = render(Maquinas, { exportEstatico: true });
  const ficha = catalogo.match(/<article class="maquina">[\s\S]*?<\/article>/g)
    .find((html) => html.includes(`<h2>${ad5x.marca} ${ad5x.modelo}</h2>`));
  assert.ok(ficha, 'SSR incluye la ficha AD5X');

  comprobar('AD5X: familia pendiente visible sin afirmar CoreXY cerrada', () => {
    assert.equal(ad5x.origen.familia, 'P');
    assert.equal(fila(ficha, 'Cinemática'), '— pendiente de fichar');
    assert.doesNotMatch(ficha, /CoreXY cerrada/);
  });
  comprobar('AD5X: cerramiento desconocido tiene su propia fila pendiente', () => {
    assert.equal(ad5x.cerrada, null);
    assert.equal(fila(ficha, 'Cerramiento'), '— pendiente de fichar');
  });

  for (const [cerrada, origen, esperado] of [
    [true, 'F', 'Cerrada fabricante'],
    [false, 'T', 'Abierta terceros'],
    [null, 'P', '— pendiente de fichar'],
    [true, 'P', '— pendiente de fichar'],
    [false, undefined, '— pendiente de fichar'],
    [null, null, '— no aplica'],
  ]) {
    comprobar(`cerramiento ${cerrada}/${origen}: no se infiere de la familia gráfica`, () => {
      const maquina = { ...ad5x, cerrada, origen: { ...ad5x.origen, cerrada: origen } };
      assert.equal(fila(render(PruebaFila, { maquina, campo: 'cerrada' }), 'Cerramiento'), esperado);
    });
  }
  comprobar('CoreXY verificada no implica cerramiento verificado', () => {
    const maquina = { ...ad5x, origen: { ...ad5x.origen, familia: 'F' } };
    assert.equal(fila(render(PruebaFila, { maquina, campo: 'familia' }), 'Cinemática'), 'CoreXY fabricante');
    assert.equal(fila(render(PruebaFila, { maquina, campo: 'cerrada' }), 'Cerramiento'), '— pendiente de fichar');
  });

  for (const cantidad of [0, 1, 2, 4]) {
    comprobar(`exclusiones: ${cantidad}, contador y concordancia desde el array`, () => {
      const fueraDeAlcance = Array.from({ length: cantidad }, (_, i) => ({
        sintoma: `Caso ${i + 1}`, porQue: 'Queda fuera del alcance.',
      }));
      const html = render(PruebaFuera, { guia: { ...GUIAS[0], fueraDeAlcance } });
      if (!cantidad) return assert.equal(html, '');
      assert.equal((html.match(/class="fuera-item"/g) ?? []).length, cantidad);
      const intro = texto(html.match(/<p class="etapa-intro">([\s\S]*?)<\/p>/)[1]);
      assert.ok(intro.includes(cantidad === 1 ? '1 motivo por el que' : `${cantidad} motivos por los que`),
        `El contador debe reflejar ${cantidad}: ${intro}`);
      assert.doesNotMatch(intro, /Los tres motivos/);
    });
  }

  const privacidad = render(Info, { pagina: 'privacidad' });
  const destinatariosHtml = seccion(privacidad, 'Destinatarios y transferencias internacionales');
  const destinatarios = texto(destinatariosHtml);
  const cookies = texto(seccion(privacidad, 'Cookies y seguimiento'));
  const anuncios = texto(seccion(privacidad, 'Publicidad'));
  comprobar('privacidad: destinatario Google Analytics actual y otros envíos condicionados', () => {
    assert.ok(destinatarios.includes('Google recibe datos de medición mediante Google Analytics, según el estado de consentimiento descrito en Cookies y seguimiento.'));
    assert.ok(destinatarios.includes('GitHub Pages puede tratar datos de conexión para servir el sitio.'));
    assert.ok(destinatarios.includes('Cuando el servicio real de análisis está activo, su proveedor recibe los metadatos indicados en esta política.'));
    assert.doesNotMatch(destinatarios, /Hoy los datos no se comparten/);
  });
  comprobar('privacidad: transferencias actuales separadas de publicidad futura, sin garantía jurídica', () => {
    const parrafos = [...destinatariosHtml.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => texto(m[1]));
    assert.ok(parrafos.some((p) => /Google/.test(p) && /medición/.test(p)
      && /fuera del Espacio Económico Europeo/.test(p) && !/publicidad/.test(p)),
    'Las posibles transferencias de medición no esperan a activar anuncios');
    assert.ok(parrafos.some((p) => /Si se activa la publicidad/.test(p)));
    assert.match(destinatariosHtml, /href="https:\/\/policies.google.com\/privacy\/frameworks"/);
    assert.doesNotMatch(destinatarios, /se amparan|garantías que ofrece|garantiza/);
  });
  comprobar('privacidad: medición sin promesas de anonimato o ausencia de comunicaciones', () => {
    assert.match(cookies, /Google Analytics/);
    assert.match(cookies, /denegad[oa]/);
    assert.doesNotMatch(cookies, /sin identificarte|an[oó]nim[oa]s?|no (?:envía|realiza|hace) (?:ninguna )?solicitud/i);
    assert.match(privacidad, /href="https:\/\/policies.google.com\/privacy"/);
  });
  comprobar('privacidad: cargar AdSense no se presenta como garantía de CMP', () => {
    assert.match(anuncios, /no muestra publicidad/);
    assert.match(anuncios, /ya carga su etiqueta/);
    assert.doesNotMatch(anuncios, /entregaría el aviso|garantiza|asegura|mostrará el aviso/);
    assert.match(anuncios, /Antes de activar anuncios/);
  });
} finally {
  await vite.close();
}
console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones UI/privacidad correctas; ${fallos} fallos.`);
process.exitCode = fallos ? 1 : 0;
