import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Trayectoria } from '../services/GcodeTrayectoria';
import {
  COLOR_POR_TIPO,
  colorDeEscala,
  escalaDe,
  picoDeCaudal,
  type ModoColor,
} from '../lib/trayectoria-render';

/**
 * El visor de la trayectoria del G-code.
 *
 * ## Qué enseña
 *
 * La trayectoria **de la máquina**, no el modelo. No hay malla: lo que hay es lo
 * que la cabeza va a hacer, en el orden en que lo va a hacer, con el color de lo
 * que está haciendo en cada momento.
 *
 * Y esa última parte es la que no tiene ningún otro sitio: **el tipo de rasgo**.
 * El slicer escribe en cada tramo si la cabeza está haciendo un perímetro, un
 * relleno, un soporte o una superficie, y esa información está **tirada** en el
 * archivo de texto: nadie la lee a ojo y una maqueta no la enseña. Con la
 * trayectoria coloreada por tipo, un soporte se ve como un soporte y un puente se
 * ve como un puente.
 *
 * ## La cortina por capas
 *
 * Un deslizador enseña las capas **hasta** la que se elija. Es la vista en la que
 * una pieza se convierte en capas: subes el deslizador y la pieza crece, capa a
 * capa, que es exactamente lo que hace la máquina.
 *
 * ## Dos geometrías y por qué
 *
 * Una para lo que deposita material y otra para los viajes. Con una sola, el
 * interruptor de viajes no se podría resolver sin reordenar los segmentos, y el
 * reordenado rompe la **continuidad** de la línea: cada tramo tiene que empezar
 * donde acabó el anterior, o la trayectoria sale hecha trozos.
 *
 * Con dos, cada una está en orden de capa y la cortina es un `setDrawRange`: no
 * se reconstruye nada, y por eso el deslizador va fluido con un G-code de cientos
 * de miles de movimientos.
 */
export default function VisorTrayectoria({
  trayectoria,
}: {
  trayectoria: Trayectoria;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const lineasRef = useRef<{ extraccion: THREE.LineSegments; viajes: THREE.LineSegments } | null>(null);
  const [capa, setCapa] = useState<number | null>(null);
  const [mostrarViajes, setMostrarViajes] = useState(false);
  const [modo, setModo] = useState<ModoColor>('tipo');

  const totalCapas = trayectoria.capas.length;

  /** La escala del color: la magnitud que se está enseñando y sus extremos. */
  const escala = useMemo(() => escalaDe(trayectoria.tramos, modo), [trayectoria, modo]);

  /** El pico de caudal, que es lo que decide si la máquina puede imprimir. */
  const pico = useMemo(() => picoDeCaudal(trayectoria), [trayectoria]);

  const colorPorTipo = COLOR_POR_TIPO;

  /**
   * Las dos geometrías y el corte de cada capa.
   *
   * `cortePorCapa[i]` son los **vértices** de cada geometría que hay al terminar
   * la capa `i`. Los vértices van de dos en dos —un segmento son dos puntos—, así
   * que el número es par y `setDrawRange` corta en un segmento.
   */
  const { extraccion, viajes, cortePorCapa } = useMemo(() => {
    const tramos = trayectoria.tramos;
    const puntosExtraccion: number[] = [];
    const coloresExtraccion: number[] = [];
    const puntosViajes: number[] = [];
    const coloresViajes: number[] = [];

    // Cuántos vértices de cada geometría hay al final de cada capa.
    const cortes: { extraccion: number; viajes: number }[] = [];
    for (let c = 0; c < totalCapas; c++) cortes.push({ extraccion: 0, viajes: 0 });

    const color = new THREE.Color();
    let x = 0;
    let y = 0;
    let z = 0;

    for (let i = 0; i < tramos.length; i++) {
      const tramo = tramos[i];
      const desde = [x, y, z];
      x = tramo.x;
      y = tramo.y;
      z = tramo.z;

      if (tramo.viaje) {
        puntosViajes.push(...desde, x, y, z);
        const gris = new THREE.Color('#39414d');
        for (let v = 0; v < 2; v++) coloresViajes.push(gris.r, gris.g, gris.b);
      } else {
        puntosExtraccion.push(...desde, x, y, z);
        if (modo === 'tipo') {
          color.set(colorPorTipo[tramo.tipo ?? ''] ?? '#8b949e');
        } else {
          const valor = modo === 'velocidad' ? tramo.feed : tramo.caudal;
          color.set(colorDeEscala(valor, escala.min, escala.max));
        }
        for (let v = 0; v < 2; v++) coloresExtraccion.push(color.r, color.g, color.b);
      }

      // El corte de la capa en la que cae este tramo.
      const indice = tramo.capa;
      if (indice >= 0 && indice < totalCapas) {
        cortes[indice].extraccion = puntosExtraccion.length;
        cortes[indice].viajes = puntosViajes.length;
      }
    }

    // Los cortes tienen que ser **acumulados**: el corte de la capa `i` son los
    // vértices de todas las capas hasta la `i`.
    for (let c = 1; c < totalCapas; c++) {
      cortes[c].extraccion = Math.max(cortes[c].extraccion, cortes[c - 1].extraccion);
      cortes[c].viajes = Math.max(cortes[c].viajes, cortes[c - 1].viajes);
    }

    return {
      extraccion: { posiciones: new Float32Array(puntosExtraccion), colores: new Float32Array(coloresExtraccion) },
      viajes: { posiciones: new Float32Array(puntosViajes), colores: new Float32Array(coloresViajes) },
      cortePorCapa: cortes,
    };
  }, [trayectoria, colorPorTipo, totalCapas, modo, escala]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const escena = new THREE.Scene();
    escena.background = new THREE.Color('#0f1115');

    const camara = new THREE.PerspectiveCamera(
      45,
      mount.clientWidth / mount.clientHeight,
      0.1,
      10000
    );

    const render = new THREE.WebGLRenderer({ antialias: true });
    render.setSize(mount.clientWidth, mount.clientHeight);
    render.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(render.domElement);
    render.domElement.setAttribute('role', 'img');
    render.domElement.setAttribute(
      'aria-label',
      'Trayectoria de impresión en tres dimensiones, coloreada por el tipo de rasgo'
    );

    escena.add(new THREE.AmbientLight(0xffffff, 0.9));
    const luz = new THREE.DirectionalLight(0xffffff, 0.7);
    luz.position.set(1, 1, 1);
    escena.add(luz);

    const controles = new OrbitControls(camara, render.domElement);
    controles.enableDamping = true;

    const geometriaExtraccion = new THREE.BufferGeometry();
    geometriaExtraccion.setAttribute('position', new THREE.BufferAttribute(extraccion.posiciones, 3));
    geometriaExtraccion.setAttribute('color', new THREE.BufferAttribute(extraccion.colores, 3));
    const lineasExtraccion = new THREE.LineSegments(
      geometriaExtraccion,
      new THREE.LineBasicMaterial({ vertexColors: true })
    );

    const geometriaViajes = new THREE.BufferGeometry();
    geometriaViajes.setAttribute('position', new THREE.BufferAttribute(viajes.posiciones, 3));
    geometriaViajes.setAttribute('color', new THREE.BufferAttribute(viajes.colores, 3));
    const lineasViajes = new THREE.LineSegments(
      geometriaViajes,
      new THREE.LineBasicMaterial({ vertexColors: true })
    );

    escena.add(lineasExtraccion);
    escena.add(lineasViajes);
    lineasRef.current = { extraccion: lineasExtraccion, viajes: lineasViajes };

    // La cama, como referencia de dónde está la pieza.
    const caja = trayectoria.caja;
    const ancho = Math.max(caja.max.x - caja.min.x, 1);
    const fondo = Math.max(caja.max.y - caja.min.y, 1);
    const plano = new THREE.Mesh(
      new THREE.PlaneGeometry(ancho, fondo),
      new THREE.MeshBasicMaterial({
        color: 0x1b2130,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      })
    );
    plano.rotation.x = -Math.PI / 2;
    plano.position.set((caja.min.x + caja.max.x) / 2, (caja.min.y + caja.max.y) / 2, 0);
    escena.add(plano);

    // El encuadre: la pieza, de tres cuartos.
    const centro = new THREE.Vector3(
      (caja.min.x + caja.max.x) / 2,
      (caja.min.y + caja.max.y) / 2,
      (caja.min.z + caja.max.z) / 2
    );
    /*
     * El encuadre, de tres cuartos y desde arriba.
     *
     * Es el mismo ángulo que el visor de malla (`Viewer3D`): una trayectoria que
     * se ve de canto no dice nada, porque el plano de la pieza queda de perfil.
     * La distancia sale de la diagonal de la caja, que es lo que hace que un G-code
     * de 20 mm y otro de 300 mm se vean igual de bien.
     */
    const diagonal = Math.hypot(ancho, fondo, Math.max(caja.max.z - caja.min.z, 1));
    const distancia = diagonal * 1.15;
    const direccion = new THREE.Vector3(0.6, 0.45, 1).normalize();
    camara.position.copy(centro).addScaledVector(direccion, distancia);
    camara.near = Math.max(distancia / 100, 0.1);
    camara.far = distancia * 20;
    camara.updateProjectionMatrix();
    controles.target.copy(centro);
    controles.update();

    let animacion = 0;
    const dibujar = () => {
      animacion = requestAnimationFrame(dibujar);
      controles.update();
      render.render(escena, camara);
    };
    dibujar();

    const redimensionar = () => {
      if (!mount) return;
      camara.aspect = mount.clientWidth / mount.clientHeight;
      camara.updateProjectionMatrix();
      render.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', redimensionar);

    return () => {
      cancelAnimationFrame(animacion);
      window.removeEventListener('resize', redimensionar);
      controles.dispose();
      geometriaExtraccion.dispose();
      geometriaViajes.dispose();
      render.dispose();
      lineasRef.current = null;
      if (mount.contains(render.domElement)) mount.removeChild(render.domElement);
    };
  }, [extraccion, viajes, trayectoria]);

  /*
   * La cortina por capas: un `setDrawRange`, que no reconstruye nada.
   */
  useEffect(() => {
    const lineas = lineasRef.current;
    if (!lineas) return;
    const corte = cortePorCapa[capa === null ? totalCapas - 1 : capa] ?? {
      extraccion: extraccion.posiciones.length / 3,
      viajes: viajes.posiciones.length / 3,
    };
    lineas.extraccion.geometry.setDrawRange(0, corte.extraccion);
    lineas.viajes.geometry.setDrawRange(0, corte.viajes);
    lineas.viajes.visible = mostrarViajes;
  }, [capa, cortePorCapa, totalCapas, extraccion, viajes, mostrarViajes]);

  const capaVisible = capa === null ? totalCapas : capa + 1;

  return (
    <div className="visor-trayectoria">
      <div className="visor-trayectoria-lienzo" ref={mountRef} />

      <div className="visor-trayectoria-controles">
        <label className="visor-trayectoria-capas">
          <span>
            Capa <strong>{capaVisible}</strong> de {totalCapas}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(totalCapas - 1, 0)}
            value={capa === null ? Math.max(totalCapas - 1, 0) : capa}
            onChange={(e) => setCapa(Number(e.target.value))}
            aria-label="Capa de la trayectoria"
          />
        </label>

        <div className="visor-trayectoria-modos" role="group" aria-label="Qué muestra el color">
          {([
            ['tipo', 'Tipo de rasgo'],
            ['velocidad', 'Velocidad'],
            ['caudal', 'Caudal'],
          ] as [ModoColor, string][]).map(([valor, etiqueta]) => (
            <button
              key={valor}
              type="button"
              className={`visor-trayectoria-modo${modo === valor ? ' visor-trayectoria-modo--activo' : ''}`}
              aria-pressed={modo === valor}
              onClick={() => setModo(valor)}
            >
              {etiqueta}
            </button>
          ))}
        </div>

        <label className="visor-trayectoria-viajes">
          <input
            type="checkbox"
            checked={mostrarViajes}
            onChange={(e) => setMostrarViajes(e.target.checked)}
          />
          <span>Ver los viajes</span>
        </label>

        {modo === 'tipo' ? (
          <ul className="visor-trayectoria-leyenda">
            {[...new Set(trayectoria.tramos.filter((t) => !t.viaje).map((t) => t.tipo))]
              .filter((t): t is string => Boolean(t))
              .map((tipo) => (
                <li key={tipo}>
                  <span
                    className="visor-trayectoria-muestra"
                    style={{ background: colorPorTipo[tipo] ?? '#8b949e' }}
                    aria-hidden="true"
                  />
                  {tipo}
                </li>
              ))}
          </ul>
        ) : (
          <ul className="visor-trayectoria-leyenda">
            <li>
              <span className="visor-trayectoria-rampa" aria-hidden="true" />
              {modo === 'velocidad'
                ? `${Math.round(escala.min)}–${Math.round(escala.max)} mm/min`
                : `${escala.min.toFixed(0)}–${escala.max.toFixed(0)} mm³/s`}
            </li>
          </ul>
        )}
      </div>

      {/*
        El pico de caudal.

        El caudal volumétrico máximo es **la cifra que limita una impresora**: por
        encima de él el filamento no llega y la capa sale mal, aunque todo lo demás
        esté bien. Y saber **dónde** está el pico —en qué capa y haciendo qué— es
        lo que convierte una línea de colores en un diagnóstico.

        No se dice si la máquina puede: eso depende de la impresora, que la
        aplicación no conoce. Se dice **cuánto** y **dónde**, y se enlaza a la guía
        que explica qué hacer con ese dato.
      */}
      {pico && (
        <p className="visor-trayectoria-pico">
          El caudal máximo de tu impresión es de{' '}
          <strong>{pico.caudal.toFixed(0)} mm³/s</strong>, en la capa{' '}
          <strong>{pico.capa + 1}</strong>
          {pico.tipo ? <> haciendo <strong>{pico.tipo}</strong></> : null}.{' '}
          <Link className="enlace-guia" to="/wiki/max-volumetric-speed">
            Qué significa el caudal
          </Link>
        </p>
      )}

      {/*
        El resumen de la trayectoria.

        Lo que se puede leer de un vistazo sin mover el deslizador: cuántas
        capas, cuánto mide la pieza, a qué velocidad máxima va, cuántas
        retracciones y a qué velocidad está el ventilador. Es la información
        que decide si el archivo es imprimible en la máquina que se tiene.
      */}
      <dl className="visor-trayectoria-resumen">
        <div className="visor-trayectoria-dato">
          <dt>Capas</dt>
          <dd>{totalCapas}</dd>
        </div>
        <div className="visor-trayectoria-dato">
          <dt>Dimensiones</dt>
          <dd>
            {Math.round(trayectoria.caja.max.x - trayectoria.caja.min.x)}×
            {Math.round(trayectoria.caja.max.y - trayectoria.caja.min.y)}×
            {Math.round(trayectoria.caja.max.z - trayectoria.caja.min.z)} mm
          </dd>
        </div>
        {trayectoria.velocidadMaxima > 0 && (
          <div className="visor-trayectoria-dato">
            <dt>Velocidad máx.</dt>
            <dd>{Math.round(trayectoria.velocidadMaxima / 60)} mm/s</dd>
          </div>
        )}
        <div className="visor-trayectoria-dato">
          <dt>Retracciones</dt>
          <dd>{trayectoria.retracciones}</dd>
        </div>
        {trayectoria.ventilador !== null && (
          <div className="visor-trayectoria-dato">
            <dt>Ventilador</dt>
            <dd>{trayectoria.ventilador} %</dd>
          </div>
        )}
        {trayectoria.pressureAdvance !== null && (
          <div className="visor-trayectoria-dato">
            <dt>Pressure advance</dt>
            <dd>{trayectoria.pressureAdvance.toFixed(3)} s</dd>
          </div>
        )}
        {trayectoria.temperaturasHotend.length > 1 && (
          <div className="visor-trayectoria-dato">
            <dt>Hotend</dt>
            <dd>{Math.min(...trayectoria.temperaturasHotend)}–{Math.max(...trayectoria.temperaturasHotend)} °C</dd>
          </div>
        )}
        {trayectoria.temperaturasCama.length > 1 && (
          <div className="visor-trayectoria-dato">
            <dt>Cama</dt>
            <dd>{Math.min(...trayectoria.temperaturasCama)}–{Math.max(...trayectoria.temperaturasCama)} °C</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
