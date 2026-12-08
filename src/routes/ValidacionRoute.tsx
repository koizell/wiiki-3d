import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { cargarEvidencia, type ConfiguracionValidacion, type CasoReal, type PruebaImpresion, type MatrizValidacion } from '../content/validacion/fixture';
import '../estilos/validacion.css';

/**
 * Ruta de validación: evidencia real del analizador.
 *
 * Muestra datos cargados desde public/validacion/evidencia.json:
 * - Resumen (N impresoras, M filamentos, K casos)
 * - Matriz de validación (estilo confusion matrix)
 * - Casos reales con flujo entrada → análisis → resultado + fotos
 * - Pruebas de impresión estructuradas con protocolos y resultados
 * - Limitaciones declaradas
 *
 * En exportación estática (exportEstatico=true) se renderiza sin JS.
 * El componente acepta la prop para que el HTML exportado sea idéntico al SSR.
 */
interface ValidacionRouteProps {
  exportEstatico?: boolean;
}

export default function ValidacionRoute({ exportEstatico = false }: ValidacionRouteProps) {
  const [evidencia, setEvidencia] = useState<ConfiguracionValidacion | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (exportEstatico) return; // En exportación estática los datos vienen del SSR
    let vivo = true;
    cargarEvidencia()
      .then((d) => { if (vivo) setEvidencia(d); })
      .catch((e) => { if (vivo) setError(e.message); });
    return () => { vivo = false; };
  }, [exportEstatico]);

  // En SSR (build) la evidencia se inyecta via props desde static-pages
  // Aquí usamos useEffect para cliente; en exportación estática el HTML ya trae los datos
  const datos = evidencia; // En cliente; en SSR vendría via prop pero no hay prop aquí porque static-pages lo inyecta en el HTML

  // Para simplicidad y compatibilidad con static-pages, renderizamos siempre
  // Si no hay datos (cliente sin cargar), mostramos carga
  if (!datos && !error && !exportEstatico) {
    return (
      <article className="validacion">
        <div className="validacion-carga" role="status">Cargando evidencia…</div>
      </article>
    );
  }

  if (error) {
    return (
      <article className="validacion">
        <div className="validacion-error" role="alert">
          No se pudo cargar la evidencia: {error}
        </div>
      </article>
    );
  }

  // Usar datos de evidencia (en exportación estática vienen en window.__EVIDENCIA_VALIDACION__ inyectada por static-pages)
  const ev = datos ?? (typeof window !== 'undefined' ? (window as unknown as { __EVIDENCIA_VALIDACION__?: ConfiguracionValidacion }).__EVIDENCIA_VALIDACION__ : null);

  if (!ev) {
    return (
      <article className="validacion">
        <div className="validacion-carga" role="status">Preparando evidencia…</div>
      </article>
    );
  }

  const { resumen, matriz, casosReales, pruebasImpresion, impresoras, filamentos } = ev;

  return (
    <article className="validacion">
      <header>
        <h1>Validación real del analizador</h1>
        <p className="validacion-resumen-titulo">
          Probado en <strong>{resumen.totalImpresoras}</strong> impresora{resumen.totalImpresoras !== 1 ? 's' : ''},
          <strong>{resumen.totalFilamentos}</strong> filamento{resumen.totalFilamentos !== 1 ? 's' : ''},
          <strong>{resumen.totalCasosReales}</strong> caso{resumen.totalCasosReales !== 1 ? 's' : ''} real{resumen.totalCasosReales !== 1 ? 'es' : ''}.
        </p>
        {resumen.tasaAciertoGlobal !== undefined && (
          <p className="validacion-tasa">
            Tasa de acierto global: <strong>{resumen.tasaAciertoGlobal}%</strong>
            {' '}(basada en {resumen.totalCasosReales} caso{resumen.totalCasosReales !== 1 ? 's' : ''}).
          </p>
        )}
        <p className="validacion-fecha">Última actualización: {new Date(resumen.ultimaActualizacion).toLocaleDateString('es-ES')}</p>
      </header>

      <nav className="validacion-toc" aria-label="Índice de esta página">
        <h2>En esta página</h2>
        <ol>
          <li><a href="#matriz">Matriz de validación</a></li>
          <li><a href="#casos-reales">Casos reales</a></li>
          <li><a href="#pruebas-impresion">Pruebas de impresión</a></li>
          <li><a href="#configuracion">Configuración probada</a></li>
          <li><a href="#limitaciones">Limitaciones</a></li>
        </ol>
      </nav>

      <section id="matriz" aria-labelledby="matriz-titulo">
        <h2 id="matriz-titulo">Matriz de validación</h2>
        <p className="validacion-matriz-intro">
          Cada fila es una condición real observada en la impresión; cada columna es lo que predijo el analizador.
          Los números son casos observados. La diagonal (condición real = predicho) son aciertos.
        </p>
        <div className="validacion-tabla-scroll">
          <table className="validacion-matriz">
            <thead>
              <tr>
                <th scope="col">Condición real</th>
                <th scope="col">Predicho por el analizador</th>
                <th scope="col">Casos</th>
              </tr>
            </thead>
            <tbody>
              {matriz.map((m: MatrizValidacion, i: number) => (
                <tr key={i}>
                  <td><strong>{m.condicionReal}</strong></td>
                  <td>{m.predicho}</td>
                  <td className="validacion-matriz-casos">{m.cuenta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="validacion-matriz-nota">
          Total de casos en matriz: <strong>{matriz.reduce((s: number, m: MatrizValidacion) => s + m.cuenta, 0)}</strong>.
          Las condiciones no listadas no se probaron.
        </p>
      </section>

      <section id="casos-reales" aria-labelledby="casos-titulo">
        <h2 id="casos-titulo">Casos reales</h2>
        <p className="validacion-casos-intro">
          Cada caso documenta: qué subió el usuario, qué detectó el analizador y qué pasó en la impresión real.
        </p>
        <ul className="validacion-casos-lista">
          {casosReales.map((caso: CasoReal) => (
            <li key={caso.id} className="validacion-caso">
              <h3>{caso.id}: {caso.entrada.material} — {caso.entrada.sintomaReportado}</h3>
              <dl className="validacion-caso-flujo">
                <dt>Entrada</dt>
                <dd>
                  <strong>Material:</strong> {caso.entrada.material}
                  {caso.entrada.modelo && <>{' · Modelo: '}{caso.entrada.modelo}</>}
                  {caso.entrada.sintomaReportado && <>{' · Síntoma: '}{caso.entrada.sintomaReportado}</>}
                </dd>
                <dt>Análisis</dt>
                <dd>
                  <strong>Material detectado:</strong> {caso.analisis.materialDetectado}
                  {caso.analisis.temperaturaCama !== null && <>{' · Cama: '}{caso.analisis.temperaturaCama} °C</>}
                  {caso.analisis.temperaturaHotend !== null && <>{' · Hotend: '}{caso.analisis.temperaturaHotend} °C</>}
                  {caso.analisis.alturaCapa !== null && <>{' · Altura: '}{caso.analisis.alturaCapa} mm</>}
                  {caso.analisis.guiasSugeridas.length > 0 && (
                    <>
                      {' · Guías: '}
                      <span className="validacion-guias">
                        {caso.analisis.guiasSugeridas.map((g: string, j: number) => (
                          <Link key={j} to={`/wiki/${g}/`} className="validacion-guia-link">
                            {g.replace(/-/g, ' ')}
                          </Link>
                        ))}
                      </span>
                    </>
                  )}
                </dd>
                <dt>Resultado real</dt>
                <dd className={caso.resultado.exito ? 'validacion-exito' : 'validacion-fallo'}>
                  <strong>{caso.resultado.exito ? '✓ Impresión correcta' : '✗ Fallo documentado'}</strong>
                  {' '}{caso.resultado.descripcion}
                  {caso.resultado.notas && <>{' — '}{caso.resultado.notas}</>}
                </dd>
              </dl>
              <div className="validacion-caso-meta">
                <span><strong>Impresora:</strong> {impresoras.find(i => i.slug === caso.metadata.impresora)?.nombre ?? caso.metadata.impresora}</span>
                <span><strong>Filamento:</strong> {caso.metadata.filamento.marca} {caso.metadata.filamento.modelo}{caso.metadata.filamento.lote ? ` (lote ${caso.metadata.filamento.lote})` : ''}</span>
                <span><strong>Slicer:</strong> {caso.metadata.slicer}</span>
                <span><strong>Fecha:</strong> {new Date(caso.metadata.fecha).toLocaleDateString('es-ES')}</span>
              </div>
              {caso.resultado.fotoUrls && caso.resultado.fotoUrls.length > 0 && (
                <div className="validacion-fotos">
                  {caso.resultado.fotoUrls.map((url: string, j: number) => (
                    <img key={j} src={`/validacion/fotos/${url}`} alt={`${caso.id} - foto ${j + 1}`} loading="lazy" />
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section id="pruebas-impresion" aria-labelledby="pruebas-titulo">
        <h2 id="pruebas-titulo">Pruebas de impresión estructuradas</h2>
        <p className="validacion-pruebas-intro">
          Pruebas controladas con protocolo declarado: qué se imprime, ajustes, criterio de éxito, resultados con mediciones y fotos.
        </p>
        <ul className="validacion-pruebas-lista">
          {pruebasImpresion.map((prueba: PruebaImpresion) => (
            <li key={prueba.id} className="validacion-prueba">
              <h3>{prueba.titulo}</h3>
              <p><strong>Qué se imprime:</strong> {prueba.queSeImprime}</p>
              <p><strong>Protocolo:</strong> {prueba.fuente}</p>
              <p><strong>Alcance (qué NO prueba):</strong> {prueba.alcance}</p>
              <dl className="validacion-prueba-ajustes">
                <dt>Ajustes</dt>
                <dd>
                  {prueba.ajustes.material} · Cama {prueba.ajustes.temperaturaCama} °C · Hotend {prueba.ajustes.temperaturaHotend} °C ·
                  Altura {prueba.ajustes.alturaCapa} mm · Vel {prueba.ajustes.velocidad} mm/s · Vent {prueba.ajustes.ventilador}%
                  {prueba.ajustes.otros && <>{' · '}{prueba.ajustes.otros}</>}
                </dd>
                <dt>Observación</dt>
                <dd><strong>Qué:</strong> {prueba.observacion.que} <strong>· Criterio de éxito:</strong> {prueba.observacion.criterioExito}</dd>
              </dl>
              <ul className="validacion-prueba-resultados">
                {prueba.resultados.map((r: { exito: boolean; notas: string; mediciones?: Record<string, number>; fotoUrls?: string[] }, j: number) => (
                  <li key={j} className={r.exito ? 'validacion-exito' : 'validacion-fallo'}>
                    <strong>{r.exito ? '✓' : '✗'} {r.notas}</strong>
                    {r.mediciones && Object.keys(r.mediciones).length > 0 && (
                      <span className="validacion-mediciones">
                        {' '}Mediciones: {Object.entries(r.mediciones as Record<string, number>).map(([k, v]) => `${k}=${v}`).join(', ')}
                      </span>
                    )}
                    {r.fotoUrls && r.fotoUrls.length > 0 && (
                      <div className="validacion-fotos">
                        {r.fotoUrls!.map((url: string, k: number) => (
                          <img key={k} src={`/validacion/fotos/${url}`} alt={`${prueba.id} - resultado ${j + 1} - foto ${k + 1}`} loading="lazy" />
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section id="configuracion" aria-labelledby="config-titulo">
        <h2 id="config-titulo">Configuración probada</h2>
        <h3>Impresoras</h3>
        <ul className="validacion-impresoras">
          {impresoras.map((imp: { slug: string; nombre: string; firmware?: string; modificaciones?: string[] }) => (
            <li key={imp.slug}>
              <strong>{imp.nombre}</strong> ({imp.slug})
              {imp.firmware && <>{' · Firmware '}{imp.firmware}</>}
              {imp.modificaciones && imp.modificaciones.length > 0 && <>{' · Mods: '}{imp.modificaciones.join(', ')}</>}
            </li>
          ))}
        </ul>
        <h3>Filamentos</h3>
        <ul className="validacion-filamentos">
          {filamentos.map((fil: { marca: string; modelo: string; familia: string; lote?: string; secado?: boolean }, i: number) => (
            <li key={i}>
              <strong>{fil.marca} {fil.modelo}</strong> ({fil.familia})
              {fil.lote && <>{' · Lote '}{fil.lote}</>}
              {fil.secado && ' · Secado'}
            </li>
          ))}
        </ul>
      </section>

      <section id="limitaciones" aria-labelledby="lim-titulo">
        <h2 id="lim-titulo">Limitaciones de esta validación</h2>
        <ul className="validacion-limitaciones">
          <li><strong>No es un laboratorio:</strong> los casos son observaciones de uso real, no experimentos controlados con repeticiones estadísticas.</li>
          <li><strong>Muestra pequeña:</strong> los números reflejan los casos documentados hasta la fecha; no generalizan a todas las impresoras, filamentos ni geometrías.</li>
          <li><strong>Entorno del usuario:</strong> temperatura ambiente, humedad, secado del filamento, calibración de la impresora y versión del slicer afectan el resultado y no siempre se controlan.</li>
          <li><strong>Analizador en modo demo:</strong> cuando no hay servicio real configurado, el índice de riesgo es heurístico y no sustituye a una clasificación validada.</li>
          <li><strong>Fotos no estandarizadas:</strong> la iluminación, ángulo y resolución varían; las mediciones son orientativas.</li>
          <li><strong>Actualización continua:</strong> esta página se actualiza cuando hay nuevos casos; la fecha de actualización está arriba.</li>
        </ul>
        <p className="validacion-contacto">
          ¿Tienes un caso que documentar? Envía los datos a <a href="mailto:contacto@wiiki-3d.com">contacto@wiiki-3d.com</a> siguiendo la plantilla de <Link to="/contacto">corrección de guías</Link>.
        </p>
      </section>
    </article>
  );
}