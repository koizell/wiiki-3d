/**
 * La auditoría de la interfaz, repetible.
 *
 * El 14 de octubre de 2026 se hizo una auditoría UI/UX a mano: 11 rutas en tres
 * anchos, 33 capturas, y un puñado de comprobaciones sueltas sobre `/maquinas`.
 * Todo eso se hizo con un script de un solo uso, así que **la siguiente
 * regresión no la iba a ver nadie**. Este fichero es ese script, puesto en el
 * repo y con sus comprobaciones numeradas.
 *
 * Lo que mide, y por qué cada cosa:
 *
 *  1. **Cada ruta, en cada ancho.** Un solo `<h1>` por ruta, sin desbordamiento
 *     horizontal del documento, y sin excepciones de JavaScript. Un `scrollWidth`
 *     mayor que el viewport es el fallo que más veces se ha visto en este
 *     proyecto y el que menos se nota en una captura de escritorio.
 *
 *  2. **Las fichas caben en su tarjeta.** No mide píxeles de una captura: mide
 *     si cada `dt`/`dd` de la ficha cae dentro del rectángulo del `<article>`.
 *     Fue el fallo real de esta semana —a 768 px la ficha tenía 115 px de ancho
 *     dentro de una tarjeta de 492—, y no se veía en ninguna otra medida.
 *
 *  3. **Las ocho ilustraciones tienen nombre.** El `<title>` tiene que ser
 *     hijo directo del `<svg>`; si vive dentro de un `<g>`, los lectores de
 *     pantalla anuncian las ocho como imagen sin nombre. Se comprueba con el
 *     árbol de accesibilidad, no con el marcado.
 *
 *  4. **El contraste, calculado.** El color de fondo y el de texto se leen de
 *     los estilos computados y se pasa por la fórmula del WCAG. No hay
 *     «a ojo»: el botón de peligro dio 3,76:1 con blanco y 4,83:1 con el rojo
 *     oscuro, y esa es la diferencia entre aprobar y no.
 *
 *  5. **Lo que la auditoría dejó pendiente sigue pendiente.** El resumen del
 *     selector, la pausa de animaciones y el movimiento reducido: si alguien
 *     las rompe, este script lo dice.
 *
 * Uso:  npm run verify:ui
 *        BASE_URL=http://127.0.0.1:5199 npm run verify:ui   (contra un servidor vivo)
 * Sale con código 1 si algo falla.
 */

import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { arrancarPreview } from './probe.mjs';

const RUTAS = [
  '/',
  '/maquinas',
  '/wiki',
  '/wiki/warping-pla',
  '/taller',
  '/proyectos',
  '/historial',
  '/privacidad',
  '/acerca-de',
  '/contacto',
  '/autor',
  '/metodologia',
  '/terminos',
];

/** Las páginas que comparten la plantilla editorial de confianza. */
const RUTAS_CONFIANZA = new Set([
  '/acerca-de',
  '/contacto',
  '/privacidad',
  '/autor',
  '/metodologia',
  '/terminos',
]);

/** Fecha de la pasada editorial real documentada el 2026-11-28. */
const FECHA_REVISION_CONFIANZA = '2026-11-28';

/** Los tres anchos de la auditoría, con el mismo nombre que usan los otros scripts. */
const TRAMOS = [
  { nombre: 'movil 375', width: 375, height: 667 },
  { nombre: 'tableta 768', width: 768, height: 900 },
  { nombre: 'escritorio 1440', width: 1440, height: 900 },
];

const checks = [];
const fallos = [];

function comprobar(ok, mensaje) {
  if (ok) checks.push(`  ok    ${mensaje}`);
  else fallos.push(mensaje);
}

/** Luminancia relativa de un color (`#hex` o `rgb(...)`), para el contraste del WCAG. */
function luminancia(color) {
  const c = color.trim();
  let r, g, b;
  if (c.startsWith('#')) {
    const hex = c.slice(1);
    const largo = hex.length === 3 ? [...hex].map((x) => x + x).join('') : hex;
    r = parseInt(largo.slice(0, 2), 16);
    g = parseInt(largo.slice(2, 4), 16);
    b = parseInt(largo.slice(4, 6), 16);
  } else {
    [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
  }
  const canal = (v) => {
    const n = v / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

function contraste(delante, fondo) {
  const a = luminancia(delante);
  const b = luminancia(fondo);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const servidor = await arrancarPreview();
const BASE = process.env.BASE_URL ?? servidor.base;
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const erroresDePagina = [];

try {
  // ── 1 · Cada ruta, en cada ancho ─────────────────────────────────────────
  for (const tramo of TRAMOS) {
    const page = await browser.newPage({ viewport: { width: tramo.width, height: tramo.height } });
    page.on('pageerror', (e) => erroresDePagina.push(`${tramo.nombre}: ${e.message}`));

    for (const ruta of RUTAS) {
      await page.goto(`${BASE}${ruta}`);
      await page.locator('h1').first().waitFor();

      const estado = await page.evaluate(() => {
        const main = document.querySelector('main');
        const skip = document.querySelector('.skip-link');
        const logo = document.querySelector('.top-bar .logo');
        const navs = [...document.querySelectorAll('nav')];
        const nombreNav = (nav) => {
          const etiqueta = (nav.getAttribute('aria-label') || '').trim();
          if (etiqueta) return etiqueta;
          const id = (nav.getAttribute('aria-labelledby') || '').trim().split(/\s+/)[0];
          return id ? (document.getElementById(id)?.textContent || '').trim() : '';
        };
        const objetivos = [
          ...document.querySelectorAll(
            '.skip-link, .top-bar .logo, .nav-item, .top-nav button, .site-footer a'
          ),
        ]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => {
            const r = el.getBoundingClientRect();
            return {
              etiqueta: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60),
              ancho: r.width,
              alto: r.height,
            };
          });
        return {
          h1: document.querySelectorAll('h1').length,
          desborda: document.documentElement.scrollWidth > window.innerWidth,
          main: !!main,
          mainId: main?.id ?? null,
          skipHref: skip?.getAttribute('href') ?? null,
          logoHref: logo?.closest('a')?.getAttribute('href') ?? null,
          navsSinNombre: navs.filter((nav) => !nombreNav(nav)).length,
          objetivosPequenos: objetivos.filter((el) => el.ancho < 44 || el.alto < 44),
        };
      });

      comprobar(estado.h1 === 1, `${tramo.nombre} · ${ruta}: un solo <h1> (hay ${estado.h1})`);
      comprobar(!estado.desborda, `${tramo.nombre} · ${ruta}: la página no se desplaza en horizontal`);
      comprobar(estado.main, `${tramo.nombre} · ${ruta}: hay <main>`);
      comprobar(
        estado.skipHref === `#${estado.mainId}` && !!estado.mainId,
        `${tramo.nombre} · ${ruta}: el enlace de salto apunta al <main>`
      );
      comprobar(
        estado.logoHref === '/',
        `${tramo.nombre} · ${ruta}: el logo enlaza a la portada`
      );
      comprobar(
        estado.navsSinNombre === 0,
        `${tramo.nombre} · ${ruta}: todas las navegaciones tienen nombre (${estado.navsSinNombre} sin nombre)`
      );
      comprobar(
        estado.objetivosPequenos.length === 0,
        `${tramo.nombre} · ${ruta}: los objetivos del shell miden al menos 44 px (${estado.objetivosPequenos
          .map((el) => `${el.etiqueta}: ${el.ancho.toFixed(1)}×${el.alto.toFixed(1)}`)
          .join(', ') || 'todos correctos'})`
      );

      if (RUTAS_CONFIANZA.has(ruta)) {
        const confianza = await page.evaluate(() => {
          const articulo = document.querySelector('.pagina-confianza');
          const resumen = articulo?.querySelector('.confianza-resumen')?.textContent?.trim() ?? '';
          const fecha = articulo?.querySelector('time[datetime]');
          const toc = [...(articulo?.querySelectorAll('.confianza-toc a') ?? [])];
          const secciones = [...(articulo?.querySelectorAll('.confianza-cuerpo section') ?? [])];
          const destinos = toc.map((a) => document.getElementById(a.getAttribute('href')?.slice(1)));
          const reporte = document.querySelector('.contacto-reporte');
          const correo = reporte?.querySelector('a[href^="mailto:"]');
          const cajaCorreo = correo?.getBoundingClientRect();
          return {
            existe: !!articulo,
            resumen,
            fecha: fecha?.getAttribute('datetime') ?? null,
            fechaTexto: fecha?.textContent?.trim() ?? '',
            toc: toc.length,
            secciones: secciones.length,
            anclasRotas: destinos.filter((destino) => !destino).length,
            idsEnSecciones: destinos.every((destino) => destino?.matches('.confianza-cuerpo section')),
            tocPequenos: toc.filter((a) => {
              const r = a.getBoundingClientRect();
              return r.width < 44 || r.height < 44;
            }).length,
            reporte: reporte
              ? {
                  texto: reporte.textContent?.replace(/\s+/g, ' ').trim() ?? '',
                  href: correo?.getAttribute('href') ?? '',
                  enfocable: !!correo && correo.tabIndex >= 0,
                  formulario: !!reporte.querySelector('form'),
                  ancho: cajaCorreo?.width ?? 0,
                  alto: cajaCorreo?.height ?? 0,
                }
              : null,
          };
        });
        comprobar(
          confianza.existe && confianza.resumen.length > 20,
          `${tramo.nombre} · ${ruta}: la plantilla de confianza tiene resumen`
        );
        comprobar(
          confianza.fecha === FECHA_REVISION_CONFIANZA &&
            confianza.fechaTexto === '28 de noviembre de 2026',
          `${tramo.nombre} · ${ruta}: la revisión editorial conserva la fecha documentada`
        );
        comprobar(
          confianza.toc === confianza.secciones &&
            confianza.toc > 0 &&
            confianza.anclasRotas === 0 &&
            confianza.idsEnSecciones,
          `${tramo.nombre} · ${ruta}: el índice enlaza a todas las secciones (${confianza.toc}/${confianza.secciones})`
        );
        comprobar(
          confianza.tocPequenos === 0,
          `${tramo.nombre} · ${ruta}: los enlaces del índice miden al menos 44 px`
        );

        await page.locator('.confianza-toc a').first().click();
        await page.waitForTimeout(100);
        const activacion = await page.evaluate(() => {
          const id = location.hash.slice(1);
          const destino = document.getElementById(id);
          const caja = destino?.getBoundingClientRect();
          return {
            id,
            esSeccion: !!destino?.matches('.confianza-cuerpo section'),
            enfocado: !!destino && document.activeElement === destino,
            visible: !!caja && caja.bottom > 0 && caja.top < innerHeight,
          };
        });
        comprobar(
          activacion.id.length > 0 && activacion.esSeccion && activacion.enfocado && activacion.visible,
          `${tramo.nombre} · ${ruta}: activar el índice mueve el foco a la sección visible`
        );

        if (ruta === '/contacto') {
          const reporte = confianza.reporte;
          const correoDecodificado = reporte ? decodeURIComponent(reporte.href) : '';
          comprobar(
            !!reporte &&
              reporte.enfocable &&
              !reporte.formulario &&
              reporte.ancho >= 44 &&
              reporte.alto >= 44,
            `${tramo.nombre} · /contacto: el reporte ofrece una acción de correo accesible, sin backend`
          );
          comprobar(
            !!reporte &&
              /URL de la guía/i.test(reporte.texto) &&
              /Comportamiento esperado/i.test(reporte.texto) &&
              /Comportamiento observado/i.test(reporte.texto) &&
              /Material, chapa o máquina/i.test(reporte.texto),
            `${tramo.nombre} · /contacto: el reporte pide URL, esperado, observado y montaje`
          );
          comprobar(
            correoDecodificado.startsWith('mailto:contacto@wiiki-3d.com') &&
              /URL de la guía/i.test(correoDecodificado) &&
              /Comportamiento esperado/i.test(correoDecodificado) &&
              /Comportamiento observado/i.test(correoDecodificado) &&
              /Material, chapa o máquina/i.test(correoDecodificado),
            `${tramo.nombre} · /contacto: el mailto guía el reporte con los campos mínimos`
          );
          comprobar(
            !!reporte && !/\b(?:en|durante|tras)\s+\d+\s*(?:minutos?|horas?|días?)\b/i.test(reporte.texto),
            `${tramo.nombre} · /contacto: el reporte no promete tiempo de respuesta`
          );
        }
      }
    }
    await page.close();
  }

  // ── 1a · El HTML exportado también debe poder saltarse sin JavaScript ───────
  {
    const contextoSinJs = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 375, height: 667 },
    });
    const page = await contextoSinJs.newPage();
    await page.goto(`${BASE}/contacto/`, { waitUntil: 'domcontentloaded' });
    await page.locator('h1').waitFor();

    const estatico = await page.evaluate(() => {
      const skip = document.querySelector('.skip-link-static');
      const main = document.querySelector('main');
      return {
        skipHref: skip?.getAttribute('href') ?? null,
        mainId: main?.id ?? null,
        mainTabIndex: main?.tabIndex ?? null,
        h1: document.querySelectorAll('h1').length,
      };
    });
    comprobar(
      estatico.skipHref === `#${estatico.mainId}` && !!estatico.mainId,
      'sin JS · /contacto/: el enlace de salto apunta al <main> exportado'
    );
    comprobar(estatico.mainTabIndex === -1, 'sin JS · /contacto/: el <main> puede recibir el foco');
    comprobar(estatico.h1 === 1, 'sin JS · /contacto/: conserva un único <h1>');

    await page.evaluate(() => document.body.focus());
    await page.keyboard.press('Tab');
    const focoEstatico = await page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        cls: el.className || null,
        href: el.getAttribute('href'),
        visible:
          cs.display !== 'none' &&
          cs.visibility !== 'hidden' &&
          Number(cs.opacity) > 0 &&
          r.width > 0 &&
          r.height > 0,
        intersecta: r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight,
        ancho: r.width,
        alto: r.height,
      };
    });
    comprobar(
      focoEstatico.cls === 'skip-link-static' && focoEstatico.href === `#${estatico.mainId}`,
      'sin JS · /contacto/: el primer Tab ofrece el enlace de salto'
    );
    comprobar(
      focoEstatico.visible && focoEstatico.intersecta && focoEstatico.ancho >= 44 && focoEstatico.alto >= 44,
      'sin JS · /contacto/: el salto enfocado es visible y cabe en el viewport'
    );
    const esSaltoEstatico =
      focoEstatico.cls === 'skip-link-static' && focoEstatico.href === `#${estatico.mainId}`;
    const destinoEstatico = esSaltoEstatico
      ? await (async () => {
          await page.keyboard.press('Enter');
          return page.evaluate(() => document.activeElement?.id ?? null);
        })()
      : null;
    comprobar(
      destinoEstatico === estatico.mainId,
      'sin JS · /contacto/: Enter deja el foco en el contenido principal'
    );
    await contextoSinJs.close();
  }

  // ── 1b · La portada: lo que se ve, lo que se dice una vez y nada de muro ──
  /*
   * Estas seis comprobaciones son la huella del rediseño de la portada, y cada
   * una mira una cosa que estaba mal de verdad:
   *
   * 1. **Los dibujos.** La portada pasó a ser visual: doce problemas con su
   *    esquema. Si mañana la rejilla se vacía, la página vuelve a ser un muro de
   *    texto y nadie se entera.
   * 2. **La subida se dice una vez.** Estaba en la barra superior, en el titular
   *    y en la caja de subida: tres veces, en pantalla, lo mismo. Ahora la caja
   *    es la única, y la barra superior no la repite en la portada.
   * 3. **No hay muro.** Los treinta problemas en tarjetas de texto eran el
   *    índice de `/wiki` copiado en la portada. El límite de quince enlaces a
   *    guías impide que vuelva: doce son los dibujos, dos los de la tabla de
   *    temperaturas y el último el enlace al índice.
   * 4. **No queda media columna vacía.** La columna de contenido estaba
   *    capada a 832 px dentro de una zona de 1.220 px, pegada a la izquierda:
   *    356 px de nada a la derecha, medidos a 1440 px. Ahora la portada usa el
   *    ancho.
   */
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}/`);
    await page.locator('.inicio-hero h1').waitFor();

    const portada = await page.evaluate(() => {
      const visible = (el) => el.getClientRects().length > 0;
      const texto = (sel) =>
        [...document.querySelectorAll(sel)].filter(visible).map((e) => (e.textContent || '').trim());
      const ancho = (sel) => {
        const el = document.querySelector(sel);
        return el ? el.getBoundingClientRect().width : 0;
      };
      return {
        dibujos: document.querySelectorAll('.inicio-sintoma svg.dibujo').length,
        botonesBarra: texto('.top-nav button'),
        vecesSube: texto('h2').filter((t) => /sube tu archivo/i.test(t)).length,
        enlacesGuia: [...document.querySelectorAll('a[href^="/wiki/"]')].filter(visible).length,
        anchoInicio: ancho('.inicio'),
        anchoZona: ancho('.canvas-area'),
        alto: document.body.scrollHeight,
      };
    });

    comprobar(portada.dibujos === 12, `/: la portada enseña 12 dibujos (hay ${portada.dibujos})`);
    comprobar(
      portada.botonesBarra.length === 0,
      `/: la barra superior no repite la subida en la portada (botones: ${portada.botonesBarra.join(', ') || 'ninguno'})`
    );
    comprobar(
      portada.vecesSube === 1,
      `/: «Sube tu archivo» se dice una sola vez (${portada.vecesSube} veces)`
    );
    comprobar(
      portada.enlacesGuia <= 15,
      `/: la portada no vuelve a ser un muro de enlaces a guías (${portada.enlacesGuia}, el máximo es 15)`
    );
    comprobar(
      portada.anchoZona > 0 && portada.anchoInicio / portada.anchoZona >= 0.9,
      `/: la portada usa el ancho de la zona (${Math.round(portada.anchoInicio)} de ${Math.round(portada.anchoZona)} px)`
    );
    comprobar(
      portada.alto < 2600,
      `/: la portada no crece sin límite (${portada.alto} px de alto; el máximo es 2600)`
    );

    await page.close();
  }

  // ── 2 y 3 · Las fichas y los nombres del catálogo ─────────────────────────
  {
    const page = await browser.newPage({ viewport: { width: 768, height: 900 } });
    await page.goto(`${BASE}/maquinas`);
    await page.locator('.maquina').first().waitFor();

    /*
     * Se despliega «Resto de la ficha» antes de medir.

     * Cerrado, los campos de dentro siguen en el DOM pero con caja 0×0 en el
     * origen: la medida diría que desbordan sin que desborden. Se mide el peor
     * caso, que es con todo abierto, que es además el estado en el que más filas
     * hay que hacer caber.
     */
    for (const sum of await page.$$('.maquina-resto summary')) await sum.click();

    const tarjetas = await page.$$eval('article.maquina', (els) =>
      els.map((el) => {
        const caja = el.getBoundingClientRect();
        const campos = [...el.querySelectorAll('dt, dd')].filter((x) => x.getClientRects().length > 0);
        return {
          modelo: el.querySelector('h2')?.textContent?.trim() ?? '?',
          campos: campos.length,
          desbordan: campos.filter((x) => {
            const r = x.getBoundingClientRect();
            return r.left < caja.left - 1 || r.right > caja.right + 1 || r.bottom > caja.bottom + 1;
          }).length,
          fichaAncho: Math.round(el.querySelector('.maquina-ficha').getBoundingClientRect().width),
        };
      })
    );

    comprobar(tarjetas.length === 8, `/maquinas: hay 8 fichas (hay ${tarjetas.length})`);
    for (const t of tarjetas) {
      comprobar(
        t.desbordan === 0,
        `/maquinas · ${t.modelo}: los ${t.campos} campos caben en la tarjeta (desbordan ${t.desbordan})`
      );
    }
    // La ficha más estrecha de la auditoría fue 115 px a 768. Con la rejilla
    // auto-fit tiene que pasar de 240 px holgadamente.
    const masEstrecha = Math.min(...tarjetas.map((t) => t.fichaAncho));
    comprobar(masEstrecha > 240, `/maquinas: la ficha más estrecha mide ${masEstrecha}px (> 240)`);

    // El nombre accesible se mira en el árbol de accesibilidad, no en el marcado.
    const arbol = await page.locator('.maquinas-lista').ariaSnapshot();
    const imagenes = arbol.match(/img "/g) ?? [];
    comprobar(imagenes.length === 8, `/maquinas: las 8 ilustraciones tienen nombre (${imagenes.length})`);

    // ── 5 · Lo que la auditoría dejó pendiente sigue funcionando ────────────
    const estadoInicial = await page.getByRole('status').innerText();
    comprobar(
      /Sin comparar filamento/.test(estadoInicial),
      `/maquinas: el resumen empieza sin filamento elegido`
    );

    await page.locator('#maquinas-fil').selectOption('abs-gen');
    const estadoAbs = await page.getByRole('status').innerText();
    comprobar(
      /ABS/.test(estadoAbs) && /por revisar/.test(estadoAbs),
      `/maquinas: al elegir ABS el resumen lo dice («${estadoAbs.trim()}»)`
    );

    await page.locator('#maquinas-fil').selectOption('');
    comprobar(
      /Sin comparar/.test(await page.getByRole('status').innerText()),
      `/maquinas: se puede volver al estado neutro`
    );

    await page.locator('.maquina-fuentes summary').first().click();
    comprobar(
      await page.locator('.maquina-fuentes').first().getByRole('link').first().isVisible(),
      '/maquinas: las fuentes de la ficha se despliegan'
    );

    const giro = page.locator('.maquina-svg .giro').first();
    await page.getByRole('button', { name: 'Pausar animaciones' }).click();
    comprobar(
      (await giro.evaluate((el) => getComputedStyle(el).animationPlayState)) === 'paused',
      '/maquinas: la pausa detiene la animación'
    );
    await page.getByRole('button', { name: 'Reanudar animaciones' }).click();
    comprobar(
      (await giro.evaluate((el) => getComputedStyle(el).animationPlayState)) === 'running',
      '/maquinas: la animación se reanuda'
    );

    // ── 2b · La mecánica se mueve junta, medido a lo largo del ciclo ─────────
    /*
     * Este es el fallo que más veces ha aparecido en esta página: piezas que no
     * se mueven con la pieza a la que están unidas. Se mide en siete momentos del
     * ciclo —no en un fotograma, que es donde antes se veía "bien"— pausando las
     * animaciones y poniendo cada una en su fracción de tiempo.
     */
    const mecanica = await page.evaluate(() => {
      document.getAnimations().forEach((a) => a.pause());
      const q = (s, el) => Array.from(el.querySelectorAll(s));
      const caja = (el) => {
        const r = el.getBoundingClientRect();
        return { t: r.top, b: r.bottom, l: r.left, r: r.right };
      };
      const tarjeta = (modelo) =>
        Array.from(document.querySelectorAll('.maquina')).find((c) =>
          c.querySelector('h2')?.textContent?.includes(modelo)
        );
      const salida = [];
      for (const [clave, modelo] of [
        ['bed-slinger', 'Ender 3 V3 SE'],
        ['corexy', 'Flashforge AD5X'],
        ['resina', 'Mars 5 Ultra'],
      ]) {
        const card = tarjeta(modelo);
        const cabeza = q('.traza-x', card)[0] ?? null;
        const hilo = q('.hilo-cabeza', card).concat(q('.tubo-cabeza', card))[0] ?? null;
        const cama = q('.cama-y', card)[0] ?? q('.baja-z', card)[0] ?? q('.sube-z', card)[0];
        const boquilla = q('.boquilla', card)[0] ?? null;
        const capas = q('.capa', card);
        const alta = capas.length
          ? [...capas].sort((a, z) => a.getBoundingClientRect().top - z.getBoundingClientRect().top)[0]
          : null;
        for (const f of [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1]) {
          document.getAnimations().forEach((a) => {
            const d = a.effect?.getComputedTiming().duration ?? 0;
            try {
              a.currentTime = d * f;
            } catch {
              /* una animación que no acepta currentTime no invalida la medida */
            }
          });
          const c = cabeza ? caja(cabeza) : null;
          const h = hilo ? caja(hilo) : null;
          const m = caja(cama);
          const pz = alta ? caja(alta) : null;
          const bo = boquilla ? caja(boquilla) : null;
          salida.push({
            clave,
            f,
            // El extremo del filamento tiene que caer dentro del rectángulo del cabezal.
            hiloPega:
              c && h ? h.b >= c.t - 2 && h.b <= c.b + 2 && h.r >= c.l - 2 && h.l <= c.r + 2 : null,
            // La boquilla no puede atravesar la capa de arriba de la pieza.
            perfora: bo && pz ? bo.b > pz.t + 1 : null,
            // La pieza se mueve con la cama (o la plataforma) que la sostiene.
            piezaConCama: pz ? pz.t >= m.t - 4 && pz.b <= m.b + 4 : null,
          });
        }
      }
      return salida;
    });

    for (const s of mecanica) {
      if (s.hiloPega !== null) {
        comprobar(
          s.hiloPega,
          `${s.clave} · f=${s.f.toFixed(2)}: el filamento acaba en el cabezal`
        );
      }
      if (s.perfora !== null) {
        comprobar(s.perfora === false, `${s.clave} · f=${s.f.toFixed(2)}: la boquilla no atraviesa la pieza`);
      }
      if (s.piezaConCama !== null) {
        comprobar(s.piezaConCama, `${s.clave} · f=${s.f.toFixed(2)}: la pieza se mueve con su cama`);
      }
    }
    await page.close();
  }

  // ── 4 · El contraste, calculado ──────────────────────────────────────────
  {
    const page = await browser.newPage();
    await page.goto(`${BASE}/maquinas`);

    const colores = await page.evaluate(() => {
      const raiz = getComputedStyle(document.documentElement);
      return {
        peligroTexto: raiz.getPropertyValue('--danger-hover').trim(),
        tenue: raiz.getPropertyValue('--text-tertiary').trim(),
        fondo: raiz.getPropertyValue('--bg-dark').trim(),
      };
    });

    // Blanco sobre el rojo oscuro del botón: 4,83:1. El umbral de WCAG AA para
    // texto normal es 4,5:1.
    const ratioBoton = contraste('#ffffff', colores.peligroTexto);
    comprobar(ratioBoton >= 4.5, `contraste del botón de peligro: ${ratioBoton.toFixed(2)}:1 (>= 4,5)`);

    // El texto «no aplica», con --text-tertiary sobre el fondo del documento.
    const ratioTenue = contraste(colores.tenue, colores.fondo);
    comprobar(ratioTenue >= 4.5, `contraste del texto tenue: ${ratioTenue.toFixed(2)}:1 (>= 4,5)`);

    await page.close();
  }

  // ── 6 · Movimiento reducido ──────────────────────────────────────────────
  {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.goto(`${BASE}/maquinas`);
    await page.locator('.maquina-svg .giro').first().waitFor();
    const animacion = await page
      .locator('.maquina-svg .giro')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    comprobar(
      animacion === 'none',
      `movimiento reducido: la animación se apaga (animation-name: ${animacion})`
    );
    const botonPausa = page.getByRole('button', { name: 'Pausar animaciones' });
    comprobar(
      (await botonPausa.count()) === 0 || !(await botonPausa.first().isVisible()),
      'movimiento reducido: no se ofrece el control de pausa'
    );
    await page.close();
  }

  comprobar(erroresDePagina.length === 0, `sin excepciones de JavaScript (${erroresDePagina.length})`);
} finally {
  await browser.close();
  servidor.detener();
}

for (const c of checks) console.log(c);

console.log();
if (fallos.length > 0) {
  console.log(`${fallos.length} COMPROBACIONES FALLAN:`);
  for (const f of fallos) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`TODAS LAS COMPROBACIONES PASAN (${checks.length})`);
