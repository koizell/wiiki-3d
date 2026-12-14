import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CabeceraRuta from '../components/CabeceraRuta';
import { Input, Select } from '../components/ui';
import { FAMILIA_COLORS, FAMILIA_LABELS, FILAMENTOS_CATALOGO } from '../lib/coste-pro/catalogos';
import type { FamiliaFilamento } from '../lib/coste-pro/tipos';

const FAMILIAS = [...new Set(FILAMENTOS_CATALOGO.map((f) => f.familia))].sort() as FamiliaFilamento[];

const OPCIONES_FAMILIA = [
  { value: '', label: 'Todas las familias' },
  ...FAMILIAS.map((f) => ({ value: f, label: FAMILIA_LABELS[f] })),
];

const OPCIONES_ORDEN = [
  { value: 'precio-asc', label: 'Precio: menor primero' },
  { value: 'precio-desc', label: 'Precio: mayor primero' },
  { value: 'nombre', label: 'Nombre (A-Z)' },
];

const etiqueta = {
  fontSize: 'var(--etiqueta)',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: 'var(--etiqueta-interletraje)',
  color: 'var(--txt-1)',
} as const;

/**
 * El catálogo de filamentos: los perfiles que usa el motor del Taller, con su
 * precio base por kilo, densidad, temperaturas y si piden secado.
 *
 * ## Qué es y qué no
 *
 * Es la tabla que el motor de cálculo tiene cargada (`FILAMENTOS_CATALOGO`),
 * enseñada entera y con un botón para llevarte al Taller con el perfil ya
 * elegido. No es una tienda ni un comparador de precios de mercado: los precios
 * son la base en EUR por kilo con la que se calcula, no ofertas de ninguna
 * tienda, y por eso no hay enlaces de compra.
 *
 * ## La exportación estática
 *
 * Sin JavaScript se lee el catálogo completo —las fichas son datos, no estado—
 * pero no se puede filtrar, y los controles desaparecen en vez de quedarse
 * muertos. Llevarte al Taller sí se puede: es un enlace.
 */
export default function FilamentosRoute({ exportEstatico = false }: { exportEstatico?: boolean } = {}) {
  const [busqueda, setBusqueda] = useState('');
  const [familia, setFamilia] = useState('');
  const [orden, setOrden] = useState('precio-asc');

  const visibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return FILAMENTOS_CATALOGO
      .filter((f) => !familia || f.familia === familia)
      .filter((f) =>
        !termino ||
        f.marca.toLowerCase().includes(termino) ||
        f.modelo.toLowerCase().includes(termino) ||
        FAMILIA_LABELS[f.familia].toLowerCase().includes(termino),
      )
      .sort((a, b) => {
        if (orden === 'nombre') return `${a.marca} ${a.modelo}`.localeCompare(`${b.marca} ${b.modelo}`);
        if (orden === 'precio-desc') return b.precioBaseKg - a.precioBaseKg;
        return a.precioBaseKg - b.precioBaseKg;
      });
  }, [busqueda, familia, orden]);

  return (
    <div className="filamentos">
      <CabeceraRuta
        numero="05"
        nombre="Filamentos"
        estado={`${FILAMENTOS_CATALOGO.length} perfiles`}
      />
      <h1 className="taller-titulo">Catálogo de filamentos</h1>
      <p style={{ color: 'var(--txt-1)', maxWidth: '70ch', marginBottom: 'var(--space-3)' }}>
        Los perfiles con los que calcula el Taller: precio base por kilo, densidad,
        temperaturas de boquilla y cama, y si el material pide secado. Elige uno y
        el Taller se abre con él ya cargado.
      </p>
      <p style={{ color: 'var(--txt-2)', fontSize: 'var(--texto-sm)', maxWidth: '70ch', marginBottom: 'var(--space-4)' }}>
        Los precios son la base de cálculo en EUR por kilo del catálogo, no ofertas de
        ninguna tienda: ajusta el tuyo en la propia ficha del Taller si lo compraste a otro precio.
      </p>

      {exportEstatico ? (
        <p style={{ color: 'var(--txt-2)', fontSize: 'var(--texto-sm)', marginBottom: 'var(--space-4)' }}>
          Buscar, filtrar y ordenar necesitan JavaScript. Todas las fichas se leen igualmente.
        </p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', alignItems: 'flex-end', marginBottom: 'var(--space-4)' }}>
          <div style={{ flex: '1 1 240px', minWidth: 0 }}>
            <Input
              label="Buscar"
              placeholder="Marca, modelo o familia…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              size="sm"
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ flex: '0 1 200px', minWidth: 0 }}>
            <Select
              label="Familia"
              options={OPCIONES_FAMILIA}
              value={familia}
              onValueChange={setFamilia}
              size="sm"
              fullWidth
            />
          </div>
          <div style={{ flex: '0 1 200px', minWidth: 0 }}>
            <Select
              label="Ordenar"
              options={OPCIONES_ORDEN}
              value={orden}
              onValueChange={setOrden}
              size="sm"
              fullWidth
            />
          </div>
        </div>
      )}

      <p role="status" style={{ color: 'var(--txt-1)', fontSize: 'var(--texto-sm)', marginBottom: 'var(--space-3)' }}>
        {exportEstatico
          ? `${FILAMENTOS_CATALOGO.length} perfiles.`
          : `${visibles.length} de ${FILAMENTOS_CATALOGO.length} perfiles${familia ? ` en ${FAMILIA_LABELS[familia as FamiliaFilamento]}` : ''}.`}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 'var(--space-3)' }}>
        {(exportEstatico ? FILAMENTOS_CATALOGO : visibles).map((f) => (
          <article
            key={f.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)',
              padding: 'var(--space-4)',
              background: 'var(--bg-1)',
              border: '1px solid var(--bg-3)',
              borderRadius: 'var(--r-lg)',
              minWidth: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0 }}>
              <span
                aria-hidden="true"
                style={{
                  width: '12px', height: '12px', borderRadius: '50%', flexShrink: 0,
                  background: f.color ?? FAMILIA_COLORS[f.familia],
                  border: '1px solid var(--bg-3)',
                }}
              />
              <h2 style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--body)', fontWeight: 600, color: 'var(--txt-0)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {f.marca} {f.modelo}
              </h2>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--h3)', fontWeight: 700, color: 'var(--txt-0)' }}>
                {f.precioBaseKg.toFixed(2)} <span style={{ fontSize: 'var(--texto-sm)', fontWeight: 500, color: 'var(--txt-1)' }}>€/kg</span>
              </span>
              <span style={{
                padding: '2px 8px', borderRadius: 'var(--r-pill)', fontSize: 'var(--etiqueta)',
                fontWeight: 600, color: FAMILIA_COLORS[f.familia], background: 'var(--bg-2)',
                border: '1px solid var(--bg-3)', whiteSpace: 'nowrap',
              }}>
                {FAMILIA_LABELS[f.familia]}
              </span>
            </div>

            <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2px var(--space-3)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)', margin: 0 }}>
              <dt style={etiqueta}>Boquilla</dt>
              <dd style={{ margin: 0, fontFamily: 'var(--font-mono)' }}>{f.tempBoquilla[0]}–{f.tempBoquilla[1]} °C</dd>
              <dt style={etiqueta}>Cama</dt>
              <dd style={{ margin: 0, fontFamily: 'var(--font-mono)' }}>{f.tempCama[0]}–{f.tempCama[1]} °C</dd>
              <dt style={etiqueta}>Densidad</dt>
              <dd style={{ margin: 0, fontFamily: 'var(--font-mono)' }}>{f.densidad} g/cm³</dd>
              <dt style={etiqueta}>Secado</dt>
              <dd style={{ margin: 0, fontFamily: 'var(--font-mono)', color: f.requiereSecado ? 'var(--warn)' : 'var(--txt-1)' }}>
                {f.requiereSecado ? (f.secadoWhPorKg ? `Sí (${f.secadoWhPorKg} Wh/kg)` : 'Sí') : 'No'}
              </dd>
            </dl>

            <Link
              to={`/taller?filamento=${f.id}`}
              className="enlace-guia"
              style={{ fontSize: 'var(--texto-sm)', marginTop: 'auto', paddingTop: 'var(--space-2)' }}
            >
              Calcular en el Taller →
            </Link>
          </article>
        ))}
      </div>

      {!exportEstatico && visibles.length === 0 && (
        <p style={{ color: 'var(--txt-1)', padding: 'var(--space-6)', textAlign: 'center' }}>
          Ningún filamento coincide con la búsqueda. <button type="button" onClick={() => { setBusqueda(''); setFamilia(''); }} style={{ background: 'none', border: 'none', color: 'var(--acc)', cursor: 'pointer', textDecoration: 'underline', font: 'inherit' }}>Quitar filtros</button>
        </p>
      )}

      <p style={{ marginTop: 'var(--space-6)', color: 'var(--txt-2)', fontSize: 'var(--texto-sm)' }}>
        ¿Buscas una impresora en vez de un material? <Link className="enlace-guia" to="/maquinas">Catálogo de impresoras</Link>.
      </p>
    </div>
  );
}
