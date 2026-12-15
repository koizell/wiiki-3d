/**
 * Regresión UI/privacidad AdSense, sin build ni servicios remotos.
 * SSR real con Vite, igual que export-static y verify/demo.
 * Uso: node scripts/verify/adsense-ui.mjs
 */
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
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
  const match = html.match(new RegExp(`<section(?: [^>]*)?><h2>${titulo}</h2>([\\s\\S]*?)</section>`));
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
      return `${code}\nexport { FilaCampo as PruebaFila, Veredicto as PruebaVeredicto };`;
      }
    },
  }],
});

try {
  const { default: Maquinas, PruebaFila, PruebaVeredicto } = await vite.ssrLoadModule('/src/routes/MaquinasRoute.tsx');
  const { default: Info } = await vite.ssrLoadModule('/src/routes/InfoRoute.tsx');
  const { PruebaFuera } = await vite.ssrLoadModule('/src/routes/GuiaRoute.tsx');
  const { MAQUINAS, filamentoPorId } = await vite.ssrLoadModule('/src/content/maquinas/catalogo.ts');
  const { GUIAS } = await vite.ssrLoadModule('/src/lib/guias.ts');
  const ad5x = MAQUINAS.find((m) => m.modelo === 'AD5X');
  assert.ok(ad5x, 'El catálogo real incluye AD5X');
  const catalogo = render(Maquinas, { exportEstatico: true });
  const ficha = catalogo.match(/<article class="maquina">[\s\S]*?<\/article>/g)
    .find((html) => html.includes(`<h2>${ad5x.marca} ${ad5x.modelo}</h2>`));
  assert.ok(ficha, 'SSR incluye la ficha AD5X');

  comprobar('catálogo: publica el alcance y evita precios sin fuente o fichas supuestamente completas', () => {
    assert.match(texto(catalogo), /La comparación revisa el límite de la boquilla y el cerramiento/);
    assert.match(texto(catalogo), /Bambu Lab A1 declara una boquilla de hasta 300 °C, pero su fabricante no recomienda ABS ni ASA/);
    assert.match(catalogo, /href="https:\/\/bambulab\.com\/en\/a1\/tech-specs"[^>]*>su fabricante no recomienda ABS ni ASA/);
    assert.doesNotMatch(catalogo, /maquina-precio|Ficha completa/i);
    assert.match(ficha, /https:\/\/www\.flashforge\.com\/products\/flashforge-ad5x-3d-printer/);
  });
  comprobar('catálogo: al comparar ABS o ASA, la A1 enlaza la recomendación sin afirmar incompatibilidad', () => {
    const a1 = MAQUINAS.find((m) => m.slug === 'bambu-a1');
    assert.ok(a1);
    const veredicto = (id) => render(PruebaVeredicto, { maquina: a1, filamento: filamentoPorId(id), exportEstatico: false });
    for (const material of ['ABS', 'ASA']) {
      const html = veredicto(`${material.toLowerCase()}-gen`);
      assert.match(texto(html), new RegExp(`Bambu Lab no recomienda ${material} para la A1`));
      assert.match(html, /href="https:\/\/bambulab\.com\/en\/a1\/tech-specs"/);
      assert.doesNotMatch(html, /incompatible|imposible/i);
    }
    assert.doesNotMatch(veredicto('pla-gen'), /Bambu Lab no recomienda/);
  });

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
  const anunciosHtml = seccion(privacidad, 'Publicidad');
  const anuncios = texto(anunciosHtml);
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
  comprobar('privacidad: distingue el estado actual de AdSense y la publicidad futura sin garantías', () => {
    assert.match(anuncios, /\bno carga anuncios de AdSense\b/i);
    assert.match(anuncios, /Antes de activar anuncios, [^.]*aviso de consentimiento[^.]*dónde pueden aparecer/i);
    assert.match(anuncios, /terceros —incluido Google— podrán colocar y leer cookies/i);
    assert.match(anunciosHtml, /href="https:\/\/policies\.google\.com\/technologies\/ads"/);
    assert.match(anunciosHtml, /href="https:\/\/policies\.google\.com\/technologies\/partner-sites"/);
    assert.doesNotMatch(anuncios, /entregaría el aviso|garantiza|asegura|mostrará el aviso/i);
  });

  const { default: Inicio } = await vite.ssrLoadModule('/src/components/Inicio.tsx');
  const acerca = texto(render(Info, { pagina: 'acerca-de' }));
  const privacidadTexto = texto(render(Info, { pagina: 'privacidad' }));
  const metodologia = render(Info, { pagina: 'metodologia' });
  const inicio = texto(render(Inicio, { interactivo: false }));

  comprobar('formatos: STL revisa la malla local, OBJ visualiza y 3MF distingue malla de proyecto', () => {
    assert.match(acerca, /Las STL se visualizan en 3D y reciben una revisión local de la malla/);
    assert.match(acerca, /los OBJ sólo se visualizan/);
    assert.match(acerca, /Ninguno genera un diagnóstico de G-code ni llamadas al clasificador/);
    assert.match(acerca, /3MF que sólo contiene una malla se visualiza sin análisis/);
    assert.match(acerca, /3MF de proyecto con G-code incorporado se analiza como G-code/);
    assert.doesNotMatch(acerca, /Las STL y los 3MF no se analizan/);
  });

  comprobar('privacidad: STL tiene revisión local y sólo G-code directo o de proyecto se clasifica', () => {
    assert.match(privacidadTexto, /G-code —o abrir un 3MF de proyecto que lo lleva incorporado—/);
    assert.match(privacidadTexto, /Los 3MF de sólo malla y los OBJ no se analizan/);
    assert.match(privacidadTexto, /los STL reciben una revisión local de malla/);
    assert.match(privacidadTexto, /Ninguno de estos formatos se analiza como G-code ni se envía al servicio de clasificación/);
    assert.doesNotMatch(privacidadTexto, /Los STL no se analizan\./);
  });

  comprobar('portada: FAQ declara OBJ y una sola explicación del 3MF de sólo malla', () => {
    assert.match(inicio, /STL, OBJ y 3MF/);
    assert.match(inicio, /3MF de proyecto con G-code incorporado se analiza como G-code/);
    assert.equal((inicio.match(/de sólo malla sólo se visualiza/g) ?? []).length, 1);
    assert.match(inicio, /no genera un diagnóstico/);
    assert.equal((render(Inicio, { interactivo: false }).match(/class="inicio-pregunta"/g) ?? []).length, 5);
  });

  comprobar('portada: FAQ explica el origen del G-code cuyos metadatos pueden salir', () => {
    assert.match(inicio, /Pueden venir de un G-code directo o del G-code extraído de un 3MF de proyecto/);
  });

  comprobar('portada: FAQ no promete envío del nombre de archivo y enumera el envío mínimo', () => {
    assert.doesNotMatch(inicio, /el nombre del archivo, que forma parte de ellos/);
    assert.match(inicio, /material, temperatura de cama, altura de capa y configuración de soportes\/voladizos/);
    assert.match(inicio, /El nombre del archivo no se envía/);
  });

  comprobar('metodología: el enlace del analizador apunta a la portada', () => {
    assert.match(metodologia, /<a href="\/"[^>]*>El análisis de G-code<\/a>/);
    assert.doesNotMatch(metodologia, /<a href="\/taller"[^>]*>El análisis de G-code<\/a>/);
  });

  // Primera vista de una guía CON JavaScript y sin responder nada: es la
  // pantalla que ve un revisor de AdSense. No puede ser el recuadro vacío
  // de «no sale ninguna acción» ni un subconjunto de tarjetas: tiene que
  // contener el catálogo completo, igual que la exportación estática.
  const { default: GuiaRuta } = await vite.ssrLoadModule('/src/routes/GuiaRoute.tsx');
  const { AnalysisProvider } = await vite.ssrLoadModule('/src/state/AnalysisContext.tsx');
  const { ProveedorGuia } = await vite.ssrLoadModule('/src/state/useGuia.tsx');
  const { default: Validacion } = await vite.ssrLoadModule('/src/routes/ValidacionRoute.tsx');
  const material = GUIAS.find((g) => g.slug === 'material');
  assert.ok(material, 'La guía material debe estar registrada');
  const guiaHtml = renderToStaticMarkup(
    createElement(AnalysisProvider, null,
      createElement(ProveedorGuia, null,
        createElement(MemoryRouter, { initialEntries: ['/wiki/material'] },
          createElement(Routes, null,
            createElement(Route, { path: '/wiki/:slug', element: createElement(GuiaRuta) }))))),
  );
  const guiaTexto = texto(guiaHtml);

  comprobar('guía JS sin respuestas: la etapa 4 es el recetario completo, no el recuadro vacío', () => {
    assert.doesNotMatch(guiaTexto, /no sale ninguna acción/);
    assert.match(guiaTexto, /Todavía no has marcado nada/);
    assert.equal(
      (guiaHtml.match(/class="accion-condiciones"/g) ?? []).length,
      material.reglas.length,
      'cada acción del catálogo, con sus condiciones, en la primera vista',
    );
  });

  comprobar('guía JS sin respuestas: la etapa 3 muestra todas las tarjetas', () => {
    assert.equal(
      (guiaHtml.match(/class="tarjeta"/g) ?? []).length,
      material.conocimiento.length,
      'ninguna tarjeta filtrada antes de responder',
    );
    for (const tarjeta of material.conocimiento) {
      assert.ok(guiaTexto.includes(tarjeta.titulo), `falta la tarjeta «${tarjeta.titulo}»`);
    }
  });

  comprobar('validación: página honesta sin evidencia, sin estados de carga eternos', () => {
    const html = render(Validacion, { exportEstatico: true });
    const textoValidacion = texto(html);
    assert.match(textoValidacion, /Todavía no hay casos reales publicados/);
    assert.doesNotMatch(textoValidacion, /Preparando evidencia|Cargando evidencia|Tasa de acierto/);
    assert.doesNotMatch(html, /validacion\/evidencia\.json/);
  });
} finally {
  await vite.close();
}
console.log(`\n${pruebas - fallos}/${pruebas} comprobaciones UI/privacidad correctas; ${fallos} fallos.`);
process.exitCode = fallos ? 1 : 0;
