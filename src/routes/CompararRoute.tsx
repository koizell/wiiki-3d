import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui';
import CabeceraRuta from '../components/CabeceraRuta';
import { useAnalysis } from '../state/useAnalysis';
import { calcularCosteCompleto, type InputsCalculo, type ResultadoCalculo, type Moneda } from '../lib/coste-pro';
import { formatCurrency } from '../lib/coste-pro/format';
import { registrarEvento } from '../lib/analitica';
import { ComparisonCard, createStandardComparisonOptions, type ComparisonOption, ComparisonPanel } from '../components/taller';

/**
 * Comparar: Hacer vs Comprar vs Encargar
 * 
 * Permite comparar el coste de hacerlo tú mismo (con tu impresora y materiales)
 * contra comprar la pieza hecha o encargarla a un servicio de impresión.
 */
function CompararRoute({ exportEstatico = false }: { exportEstatico?: boolean } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fileType, metadata } = useAnalysis();

  // Estado del formulario (inicializado desde URL params)
  const [formValues, setFormValues] = useState(() => {
    const params = new URLSearchParams(searchParams.toString());
    return {
      // Datos base (desde G-code o manual)
      filamentoPrincipalG: params.get('filamentoG') ? parseFloat(params.get('filamentoG')!) : 100,
      tiempoImpresionSeg: params.get('tiempoSeg') ? parseInt(params.get('tiempoSeg')!) : 7200,
      filamentoSoporteG: 0,
      cambiosFilamento: 0,
      // Configuración hacer
      impresoraId: params.get('impresora') || 'bambu-a1',
      filamentoPrincipalId: params.get('filamento') || 'bambu-pla-basic',
      filamentoSoporteId: params.get('filamentoSoporte') || '',
      moneda: (params.get('moneda') as Moneda) || 'EUR',
      precioElectricidadKwh: undefined as number | undefined,
      packaging: 0,
      envio: 0,
      marketplaceFeePct: 6.5,
      horasDiseno: 0,
      tarifaDisenoHora: 30,
      // Configuración comprar
      precioComprar: params.get('precioComprar') ? parseFloat(params.get('precioComprar')!) : 25,
      tiempoComprar: params.get('tiempoComprar') || '2-5 días',
      // Configuración encargar
      precioEncargar: params.get('precioEncargar') ? parseFloat(params.get('precioEncargar')!) : 45,
      tiempoEncargar: params.get('tiempoEncargar') || '5-10 días',
      // Objetivo
      precioVenta: params.get('precioVenta') ? parseFloat(params.get('precioVenta')!) : undefined,
      margenObjetivoPct: params.get('margen') ? parseFloat(params.get('margen')!) : undefined,
      objetivoTipo: (params.get('precioVenta') ? 'precio' : params.get('margen') ? 'margen' : 'precio') as 'precio' | 'margen',
    };
  });

  // Resultados
  const [resultadoHacer, setResultadoHacer] = useState<ResultadoCalculo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Datos del G-code, o los del formulario cuando no hay archivo: la
  // comparativa también funciona sola, con los valores que se editen en el panel.
  const esGcode = fileType === 'gcode' && metadata !== null;
  const gramos = metadata?.filamentUsed ?? formValues.filamentoPrincipalG;
  const tiempoSeg = metadata?.printTime ?? formValues.tiempoImpresionSeg;
  const materialDetectado = metadata?.material;
  const filamentoSoporteG = 0;
  const cambiosFilamento = 0;

  // Actualizar URL params
  const updateSearchParams = useCallback((key: string, value: string | number | undefined) => {
    const newParams = new URLSearchParams(searchParams.toString());
    if (value !== undefined && value !== null && value !== '') {
      newParams.set(key, String(value));
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  // Manejar cambios
  const handleChange = useCallback((key: string, value: unknown) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
    if (['filamentoPrincipalG', 'tiempoImpresionSeg', 'impresoraId', 'filamentoPrincipalId', 'moneda', 'precioVenta', 'margenObjetivoPct', 'precioComprar', 'precioEncargar'].includes(key)) {
      updateSearchParams(key, value as string | number | undefined);
    }
  }, [updateSearchParams]);

  // Generar opciones de comparación
  const comparisonOptions = useMemo(() => {
    if (!resultadoHacer) return null;
    
    const desgloseHacer = resultadoHacer.conceptos
      .filter(c => c.category !== 'total')
      .map(c => ({ label: c.label, amount: c.amount }));

    return createStandardComparisonOptions({
      costeHacer: resultadoHacer.totalCoste,
      desgloseHacer,
      tiempoHacer: `${Math.round(formValues.tiempoImpresionSeg / 3600)}h ${Math.round((formValues.tiempoImpresionSeg % 3600) / 60)}min`,
      precioComprar: formValues.precioComprar,
      tiempoComprar: formValues.tiempoComprar,
      precioEncargar: formValues.precioEncargar,
      tiempoEncargar: formValues.tiempoEncargar,
      currency: formValues.moneda,
    });
  }, [resultadoHacer, formValues]);

  // Calcular "Hacer"
  useEffect(() => {
    if (gramos === undefined || tiempoSeg === undefined) return;
    if (!formValues.impresoraId || !formValues.filamentoPrincipalId) return;

    const inputs: InputsCalculo = {
      filamentoPrincipalG: gramos,
      tiempoImpresionSeg: tiempoSeg,
      filamentoSoporteG: filamentoSoporteG,
      cambiosFilamento: cambiosFilamento,
      precioVenta: formValues.precioVenta,
      moneda: formValues.moneda,
      impresoraId: formValues.impresoraId,
      filamentoPrincipalId: formValues.filamentoPrincipalId,
      filamentoSoporteId: formValues.filamentoSoporteId,
      margenObjetivoPct: formValues.margenObjetivoPct,
      extras: {
        packaging: formValues.packaging || 0,
        envio: formValues.envio || 0,
        marketplaceFeePct: formValues.marketplaceFeePct,
        horasDiseno: formValues.horasDiseno || 0,
        tarifaDisenoHora: formValues.tarifaDisenoHora || 30,
      },
      precioElectricidadKwh: formValues.precioElectricidadKwh,
    };

    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      try {
        const res = calcularCosteCompleto(inputs);
        setResultadoHacer(res);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error calculando');
        setResultadoHacer(null);
      } finally {
        setLoading(false);
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [
    esGcode, gramos, tiempoSeg, filamentoSoporteG, cambiosFilamento,
    formValues.impresoraId, formValues.filamentoPrincipalId, formValues.filamentoSoporteId,
    formValues.moneda, formValues.precioVenta, formValues.margenObjetivoPct,
    formValues.packaging, formValues.envio, formValues.marketplaceFeePct,
    formValues.horasDiseno, formValues.tarifaDisenoHora, formValues.precioElectricidadKwh,
  ]);

  // Exportar CSV
  const handleExportCsv = useCallback(() => {
    if (!comparisonOptions) return;
    const headers = ['Opción', 'Coste Total', 'Tiempo', 'Ventajas', 'Desventajas'];
    const filas = comparisonOptions.map(opt => [
      opt.label,
      formatCurrency(opt.precio, opt.currency),
      opt.tiempoEstimado || '—',
      opt.ventajas.join('; '),
      opt.desventajas.join('; '),
    ]);
    const csv = [headers, ...filas].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `comparativa-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    registrarEvento('comparar_export_csv', { currency: formValues.moneda });
  }, [comparisonOptions, formValues.moneda]);

  const handleShare = useCallback(() => {
    const texto = comparisonOptions 
      ? `Comparativa wiiki-3d: Hacer ${formatCurrency(comparisonOptions[0]?.precio || 0, formValues.moneda)} vs Comprar ${formatCurrency(comparisonOptions[1]?.precio || 0, formValues.moneda)} vs Encargar ${formatCurrency(comparisonOptions[2]?.precio || 0, formValues.moneda)}`
      : 'Comparativa wiiki-3d';
    if (navigator.share) {
      navigator.share({ title: 'Comparativa wiiki-3d', text: texto, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  }, [comparisonOptions, formValues.moneda]);

  // Render estático
  if (exportEstatico) {
    return (
      <article className="wiki-info inicio-estatico">
        <h1>Comparativa: Hacer vs Comprar vs Encargar</h1>
        <p>
          Herramienta para decidir si imprimir tú mismo, comprar la pieza hecha o encargarla a un servicio.
          Compara coste total, tiempo, ventajas y desventajas de cada opción.
        </p>
        <h2>Tres opciones</h2>
        <ul>
          <li><strong>Hacerlo tú</strong>: Coste real con tu impresora, filamento, electricidad, amortización, mantenimiento</li>
          <li><strong>Comprar hecho</strong>: Precio mercado + envío + impuestos, disponible ya (si hay stock)</li>
          <li><strong>Encargar a servicio</strong>: Servicios industriales (PCBWay, JLCPCB, locales), materiales avanzados, escalable</li>
        </ul>
        <h2>Qué incluye la comparativa</h2>
        <ul>
          <li>Coste total por opción (filamento, electricidad, amortización, mantenimiento vs precio mercado + envío vs precio servicio)</li>
          <li>Tiempo estimado (impresión vs envío vs lead time servicio)</li>
          <li>Ventajas/desventajas de cada opción</li>
          <li>Recomendación automática según tu configuración</li>
          <li>Exportación CSV y compartir</li>
        </ul>
        <p className="inicio-estatico-aviso">
          Para comparar necesitas JavaScript: introduce tus datos o ven desde Taller Pro con un G-code cargado.
        </p>
      </article>
    );
  }

  if (!comparisonOptions) {
    return (
      <div className="comparar">
        <CabeceraRuta numero="03" nombre="Comparar" estado="Cargando…" />
        <h1 className="comparar-titulo">Comparar</h1>
        <div style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '3px solid var(--bg-3)', borderTopColor: 'var(--acc)', animation: 'spin 0.8s linear infinite', margin: '0 auto var(--space-4)' }} />
          <p style={{ color: 'var(--txt-1)' }}>Calculando comparativa…</p>
        </div>
      </div>
    );
  }

  // Determinar recomendación
  const recomendado = comparisonOptions.find(o => o.recomendado)?.id || 'hacer';
  const mejorCoste = comparisonOptions.reduce((min, o) => o.precio < min.precio ? o : min, comparisonOptions[0]);

  return (
    <div className="comparar">
      <CabeceraRuta numero="03" nombre="Comparar" estado={resultadoHacer ? 'Con datos' : 'Sin datos'} />
      <h1 className="comparar-titulo">Comparar: Hacer vs Comprar vs Encargar</h1>

      {/* Panel de entrada rápida */}
      <ComparisonPanel
        gcodeData={esGcode && gramos !== undefined ? {
          filamentoPrincipalG: gramos,
          tiempoImpresionSeg: tiempoSeg || 0,
          materialDetectado,
          filamentoSoporteG: 0,
          cambiosFilamento: 0,
        } : undefined}
        formValues={formValues}
        onChange={handleChange}
        loading={loading}
        error={error ?? undefined}
      />

      {/* Tarjetas de comparación */}
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <ComparisonCard
          options={comparisonOptions as ComparisonOption[]}
          selectedId={recomendado}
          onSelect={() => {}}
          variant="cards"
        />
      </div>

      {/* Veredicto */}
      <div style={{ 
        background: recomendado === 'hacer' ? 'rgba(34, 197, 94, 0.1)' : recomendado === 'comprar' ? 'rgba(34, 211, 232, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
        border: `1px solid ${recomendado === 'hacer' ? 'var(--ok)' : recomendado === 'comprar' ? 'var(--acc)' : 'var(--warn)'}`, 
        borderRadius: 'var(--r-lg)', 
        padding: 'var(--space-4)', 
        marginBottom: 'var(--space-4)' 
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
          <div style={{ 
            width: '40px', height: '40px', borderRadius: '50%', 
            background: recomendado === 'hacer' ? 'var(--ok)' : recomendado === 'comprar' ? 'var(--acc)' : 'var(--warn)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              {recomendado === 'hacer' && <polyline points="20 6 9 17 4 12" />}
              {recomendado === 'comprar' && <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />}
              {recomendado === 'encargar' && <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />}
            </svg>
          </div>
          <div>
            <h3 style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--h3)', fontWeight: 600, color: 'var(--txt-0)', marginBottom: 'var(--space-1)' }}>
              Recomendación: {comparisonOptions.find(o => o.id === recomendado)?.label || 'Hacerlo tú'}
            </h3>
            <p style={{ color: 'var(--txt-1)', lineHeight: 1.6 }}>
              {recomendado === 'hacer' && `Imprimir tú mismo cuesta ${formatCurrency(mejorCoste.precio, formValues.moneda)} y tarda ~${Math.round(formValues.tiempoImpresionSeg / 3600)}h. Tienes control total de calidad y materiales.`}
              {recomendado === 'comprar' && `Comprar hecho cuesta ${formatCurrency(mejorCoste.precio, formValues.moneda)} y llega en ${formValues.tiempoComprar}. Sin riesgo de fallos, pero menos personalizable.`}
              {recomendado === 'encargar' && `Encargar a servicio cuesta ${formatCurrency(mejorCoste.precio, formValues.moneda)} con lead time ${formValues.tiempoEncargar}. Ideal para materiales industriales o series.`}
            </p>
          </div>
        </div>

        {/* Acciones */}
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: 'var(--space-2)', 
          justifyContent: 'flex-end',
          paddingTop: 'var(--space-3)',
          borderTop: '1px solid var(--bg-3)' 
        }}>
          <Button variant="ghost" size="sm" onClick={handleExportCsv} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>}>
            Exportar CSV
          </Button>
          <Button variant="ghost" size="sm" onClick={handleShare} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="19" r="3" /><path d="M13.66 5a8 8 0 0 1 7.33 11.34" /><path d="M3 21a8 8 0 0 1-2.66-11.34" /></svg>}>
            Compartir
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/taller')} leftIcon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 16l4-4-4-4" /><path d="M6 8l-4 4 4 4" /><path d="M2 12h20" /></svg>}>
            Volver a Taller Pro
          </Button>
        </div>

        <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
      </div>
    </div>
  );
}

export default CompararRoute;