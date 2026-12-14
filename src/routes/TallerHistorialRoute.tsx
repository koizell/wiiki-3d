import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input } from '../components/ui';
import CabeceraRuta from '../components/CabeceraRuta';
import { HistoryList } from '../components/taller';
import type { SavedCalculation } from '../lib/coste-pro/tipos';
import { descargarArchivo, generarNombreArchivo } from '../lib/coste-pro/format';
import {
  calculosACsv,
  generarIdCalculo,
  getCalculosGuardados,
  guardarCalculos,
  margenDeCalculo,
  restaurarVersion,
} from '../lib/coste-pro/almacenamiento';
import { registrarEvento } from '../lib/analitica';

const estiloSelector = {
  padding: 'var(--space-1) var(--space-2)',
  borderRadius: 'var(--r-md)',
  background: 'var(--bg-1)',
  border: '1px solid var(--bg-3)',
  color: 'var(--txt-0)',
  fontFamily: 'var(--font-txt)',
  fontSize: 'var(--texto-sm)',
  cursor: 'pointer',
} as const;

const estiloStat = {
  background: 'var(--bg-1)',
  border: '1px solid var(--bg-3)',
  borderRadius: 'var(--r-lg)',
  padding: 'var(--space-3) var(--space-4)',
} as const;

const estiloStatLabel = {
  fontSize: 'var(--etiqueta)',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: 'var(--etiqueta-interletraje)',
  color: 'var(--txt-1)',
  marginBottom: 'var(--space-1)',
} as const;

const estiloStatValor = {
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--h3)',
  fontWeight: 700,
  color: 'var(--txt-0)',
} as const;

/**
 * Historial del Taller: los cálculos guardados en este navegador.
 *
 * Se llega desde `/taller`. Aquí se buscan, se ordenan, se cargan otra vez en el
 * Taller, se duplican, se exportan a CSV y se restauran versiones anteriores.
 * Nada sale del navegador: no hay cuentas ni servidor, y borrar los datos del
 * sitio se lleva todo el historial.
 */
function TallerHistorialRoute() {
  const navigate = useNavigate();
  const [calculos, setCalculos] = useState<SavedCalculation[]>(() => getCalculosGuardados());
  const [busqueda, setBusqueda] = useState('');
  const [etiqueta, setEtiqueta] = useState('');
  const [orden, setOrden] = useState<'fecha' | 'nombre' | 'rentabilidad'>('fecha');
  const [expandidoId, setExpandidoId] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const etiquetas = useMemo(
    () => [...new Set(calculos.flatMap((c) => c.tags ?? []))].sort((a, b) => a.localeCompare(b)),
    [calculos],
  );

  const filtrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return calculos
      .filter((c) => !etiqueta || (c.tags ?? []).includes(etiqueta))
      .filter((c) =>
        !termino ||
        c.nombre.toLowerCase().includes(termino) ||
        (c.tags ?? []).some((t) => t.toLowerCase().includes(termino)) ||
        (c.notas ?? '').toLowerCase().includes(termino),
      )
      .sort((a, b) => {
        if (orden === 'nombre') return a.nombre.localeCompare(b.nombre);
        if (orden === 'rentabilidad') return margenDeCalculo(b) - margenDeCalculo(a);
        return new Date(b.fecha).getTime() - new Date(a.fecha).getTime();
      });
  }, [calculos, busqueda, etiqueta, orden]);

  const estadisticas = useMemo(() => {
    const conGanancia = calculos.filter((c) => c.datos.resultado.ganancia);
    const margenMedio = conGanancia.length
      ? conGanancia.reduce((suma, c) => suma + c.datos.resultado.ganancia!.margenPorcentaje, 0) / conGanancia.length
      : undefined;
    return { total: calculos.length, conGanancia: conGanancia.length, margenMedio };
  }, [calculos]);

  const persistir = (nuevos: SavedCalculation[]) => {
    setCalculos(nuevos);
    guardarCalculos(nuevos);
  };

  const mostrarAviso = (texto: string) => {
    setAviso(texto);
    setTimeout(() => setAviso(null), 3000);
  };

  /** Reabre el cálculo en el Taller con todo lo guardado en la URL. */
  const handleCargar = (calc: SavedCalculation) => {
    const d = calc.datos;
    const params = new URLSearchParams();
    params.set('filamentoG', String(d.filamentoPrincipalG));
    params.set('tiempoSeg', String(d.tiempoImpresionSeg));
    params.set('impresora', d.impresoraId);
    params.set('filamento', d.filamentoPrincipalId);
    if (d.filamentoSoporteId) params.set('filamentoSoporte', d.filamentoSoporteId);
    params.set('moneda', d.moneda);
    if (d.precioVenta !== undefined) params.set('precioVenta', String(d.precioVenta));
    if (d.margenObjetivoPct !== undefined) params.set('margen', String(d.margenObjetivoPct));
    registrarEvento('taller_loaded', { calcId: calc.id });
    navigate(`/taller?${params.toString()}`);
  };

  const handleDuplicar = (calc: SavedCalculation) => {
    const ahora = new Date().toISOString();
    const copia: SavedCalculation = {
      ...calc,
      id: generarIdCalculo(),
      nombre: `${calc.nombre} (copia)`,
      fecha: ahora,
      version: 1,
      versionHistory: [{
        version: 1,
        fecha: ahora,
        cambios: `Duplicado de ${calc.nombre}`,
        datosAnteriores: calc.datos,
      }],
    };
    persistir([copia, ...calculos]);
    mostrarAviso(`Duplicado: ${copia.nombre}`);
  };

  const handleEliminar = (calc: SavedCalculation) => {
    if (!confirm(`¿Eliminar «${calc.nombre}»? No se puede deshacer.`)) return;
    persistir(calculos.filter((c) => c.id !== calc.id));
    if (expandidoId === calc.id) setExpandidoId(null);
    mostrarAviso(`Eliminado: ${calc.nombre}`);
  };

  const handleRestaurar = (calc: SavedCalculation, indice: number) => {
    const version = calc.versionHistory?.[indice]?.version;
    persistir(calculos.map((c) => (c.id === calc.id ? restaurarVersion(calc, indice) : c)));
    mostrarAviso(`Restaurada la versión ${version ?? '?'} de ${calc.nombre}`);
  };

  const handleExportarUno = (calc: SavedCalculation) => {
    const nombre = calc.nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'calculo';
    descargarArchivo(calculosACsv([calc]), `${nombre}.csv`, 'text/csv');
    registrarEvento('taller_export_csv', { currency: calc.datos.moneda, origen: 'historial' });
  };

  const handleExportarTodo = () => {
    descargarArchivo(calculosACsv(filtrados), generarNombreArchivo('historial-taller'), 'text/csv');
    registrarEvento('taller_export_csv', { origen: 'historial-todo', cantidad: filtrados.length });
  };

  return (
    <div className="taller-historial">
      <CabeceraRuta
        numero="04"
        nombre="Historial"
        estado={`${calculos.length} guardado${calculos.length === 1 ? '' : 's'}`}
      />
      <h1 className="taller-titulo">Historial del Taller</h1>
      <p style={{ color: 'var(--txt-1)', marginBottom: 'var(--space-4)', maxWidth: '70ch' }}>
        Los cálculos que has guardado desde el Taller, en este navegador. Se pueden buscar,
        volver a cargar, duplicar y restaurar versiones anteriores. Nada sale de tu equipo.
      </p>

      {/* Resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
        <div style={estiloStat}>
          <div style={estiloStatLabel}>Guardados</div>
          <div style={estiloStatValor}>{estadisticas.total}</div>
        </div>
        <div style={estiloStat}>
          <div style={estiloStatLabel}>Con ganancia</div>
          <div style={estiloStatValor}>{estadisticas.conGanancia}</div>
        </div>
        <div style={estiloStat}>
          <div style={estiloStatLabel}>Margen medio</div>
          <div style={estiloStatValor}>
            {estadisticas.margenMedio !== undefined ? `${estadisticas.margenMedio.toFixed(1)}%` : '—'}
          </div>
        </div>
      </div>

      {/* Barra de filtros */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <Input
            placeholder="Buscar por nombre, etiquetas, notas…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            size="sm"
            aria-label="Buscar cálculos"
            style={{ width: '100%' }}
          />
        </div>
        {etiquetas.length > 0 && (
          <select
            value={etiqueta}
            onChange={(e) => setEtiqueta(e.target.value)}
            style={estiloSelector}
            aria-label="Filtrar por etiqueta"
          >
            <option value="">Todas las etiquetas</option>
            {etiquetas.map((t) => (
              <option key={t} value={t}>#{t}</option>
            ))}
          </select>
        )}
        <select
          value={orden}
          onChange={(e) => setOrden(e.target.value as 'fecha' | 'nombre' | 'rentabilidad')}
          style={estiloSelector}
          aria-label="Ordenar cálculos"
        >
          <option value="fecha">Más recientes</option>
          <option value="nombre">Nombre (A-Z)</option>
          <option value="rentabilidad">Mayor margen</option>
        </select>
        <Button variant="outline" size="sm" onClick={handleExportarTodo} disabled={filtrados.length === 0}>
          Exportar todo CSV
        </Button>
        <Link to="/taller" className="enlace-guia" style={{ fontSize: 'var(--texto-sm)' }}>
          ← Volver al Taller
        </Link>
      </div>

      {/* Lista */}
      <HistoryList
        calculations={filtrados}
        expandedId={expandidoId}
        onToggleExpand={setExpandidoId}
        onLoad={handleCargar}
        onDuplicate={handleDuplicar}
        onDelete={handleEliminar}
        onExportCsv={handleExportarUno}
        onRestoreVersion={handleRestaurar}
        textoVacio={
          calculos.length === 0
            ? 'Todavía no hay cálculos guardados.'
            : 'Ningún cálculo coincide con la búsqueda.'
        }
      />

      {aviso && (
        <div style={{
          position: 'fixed', bottom: 'var(--space-6)', right: 'var(--space-6)', zIndex: 100,
          padding: 'var(--space-3) var(--space-4)', background: 'var(--ok)', color: 'var(--bg-0)',
          borderRadius: 'var(--r-md)', fontWeight: 600, fontSize: 'var(--texto-sm)',
          boxShadow: 'var(--shadow-2)', animation: 'slideIn 0.3s ease-out',
        }}>
          {aviso}
          <style>{`@keyframes slideIn { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }`}</style>
        </div>
      )}
    </div>
  );
}

export default TallerHistorialRoute;
