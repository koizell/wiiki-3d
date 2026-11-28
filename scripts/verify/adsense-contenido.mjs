import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conocimientoVisible, guiaPorSlug } from '../../src/lib/guias.ts';

// Ejecutar: node --experimental-strip-types scripts/verify/adsense-contenido.mjs
// Regresiones: perder la salida existente, negar su existencia o publicar
// paráfrasis como citas literales. No se inspecciona el código de las guías.
const material = guiaPorSlug('material');
const despegue = guiaPorSlug('despegue-a-mitad');
assert.ok(material, 'material debe estar registrada');
assert.ok(despegue, 'despegue-a-mitad debe estar registrada');

const raw = readFileSync(
  new URL(
    '../../wiki/raw/despegue-a-mitad-bambu-wiki-warping-falling-off-collapsing.md',
    import.meta.url,
  ),
  'utf8',
).split(/\r?\n/);

// Solo espacio de maquetación: no cambiar puntuación, mayúsculas ni palabras.
function normalizarEspacios(texto) {
  return texto.replace(/[ \t\r\n\u00a0\u202f]+/g, ' ').trim();
}

const fallos = [];
let aprobadas = 0;
function comprobar(nombre, prueba) {
  try {
    prueba();
    aprobadas++;
    process.stdout.write(`OK    ${nombre}\n`);
  } catch (error) {
    fallos.push(nombre);
    process.stderr.write(`FALLA ${nombre}: ${error.message}\n`);
  }
}

const salidasBoquilla = material.fueraDeAlcance.filter((salida) =>
  /temperatura.*boquilla|boquilla.*temperatura/i.test(salida.sintoma),
);

comprobar('material ofrece una salida navegable a temperatura-hotend', () => {
  assert.equal(salidasBoquilla.length, 1, 'debe existir una salida de temperatura de boquilla');
  assert.equal(
    salidasBoquilla[0].guia,
    'temperatura-hotend',
    'la salida de temperatura de boquilla debe enlazar a temperatura-hotend',
  );
  assert.ok(guiaPorSlug(salidasBoquilla[0].guia), 'la guía de destino debe estar registrada');
});

comprobar('material no niega la existencia de la guía de boquilla', () => {
  assert.equal(salidasBoquilla.length, 1, 'debe existir una salida de temperatura de boquilla');
  assert.doesNotMatch(
    normalizarEspacios(salidasBoquilla[0].porQue),
    /(?:aún|todavía)\s+no\s+tiene\s+guía\s+escrita/i,
    'el texto visible no debe mantener la afirmación obsoleta de guía inexistente',
  );
});

// Rangos cotejados contra la captura inmutable, no contra cooked ni la guía.
// Se permite citar un fragmento continuo, no reconstruirlo ni omitir palabras.
for (const { id, desde, hasta } of [
  { id: 'adhesivos', desde: 223, hasta: 226 },
  { id: 'belts', desde: 97, hasta: 99 },
]) {
  comprobar(`despegue-a-mitad: ${id} cita literalmente raw L${desde}–${hasta}`, () => {
    const tarjeta = conocimientoVisible(despegue, {}).find((item) => item.id === id);
    assert.ok(tarjeta, `${id} debe ser visible sin respuestas`);
    assert.equal(typeof tarjeta.cita?.texto, 'string', `${id} debe conservar su cita`);
    const cita = normalizarEspacios(tarjeta.cita.texto);
    assert.ok(cita.length > 0, `${id} no puede tener una cita vacía`);
    const fragmento = normalizarEspacios(raw.slice(desde - 1, hasta).join('\n'));
    assert.ok(
      fragmento.includes(cita),
      `la cita ${JSON.stringify(cita)} no aparece literalmente en raw L${desde}–${hasta}`,
    );
  });
}

process.stdout.write(`\n${aprobadas} comprobaciones aprobadas; ${fallos.length} fallidas.\n`);
if (fallos.length > 0) process.exitCode = 1;
