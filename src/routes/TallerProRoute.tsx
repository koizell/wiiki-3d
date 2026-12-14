import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui';
import CabeceraRuta from '../components/CabeceraRuta';
import { useAnalysis, useAnalysisActions } from '../state/useAnalysis';
import { calcularCosteCompleto, type InputsCalculo, type ResultadoCalculo, type Moneda } from '../lib/coste-pro';
import { generarCsvDesglose } from '../lib/coste-pro/format';
import { registrarEvento } from '../lib/analitica';
import { ConfigPanel, ResultCard, CostBreakdown, ActionBar } from '../components/taller';

/**
 * Taller Pro: Coste & Ganancia real de impresión 3D
 * 
 * Calcula el coste completo (filamento, electricidad, amortización, mantenimiento, 
 * packaging, envío, fee marketplace, diseño) y la ganancia/precio sugerido.
 * Multi-moneda nativo con tasas ECB.
 */
function TallerProRoute({ exportEstatico = false }: { exportEstatico?: boolean } = {}) {
  const { file, fileType, metadata } = useAnalysis();
  const { openFilePicker } = useAnalysisActions();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Estado del formulario (inicializado desde URL params)
  const [formValues, setFormValues] = useState(() => {
    const params = new URLSearchParams(searchParams.toString());
    return {
      impresoraId: params.get('impresora') || 'bambu-a1',
      filamentoPrincipalId: params.get('filamento') || 'bambu-pla-basic',
      filamentoSoporteId: params.get('filamentoSoporte') || undefined,
      moneda: (params.get('moneda') as Moneda) || 'EUR',
      precioElectricidadKwh: undefined as number | undefined,
      packaging: 0,
      envio: 0,
      marketplaceFeePct: 6.5,
      horasDiseno: 0,
      tarifaDisenoHora: 30,
      precioVenta: params.get('precioVenta') ? parseFloat(params.get('precioVenta')!) : undefined,
      margenObjetivoPct: params.get('margen') ? parseFloat(params.get('margen')!) : undefined,
      objetivoTipo: (params.get('precioVenta') ? 'precio' : params.get('margen') ? 'margen' : 'precio') as 'precio' | 'margen',
    };
  });

  // Resultado del cálculo
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardadoExitoso, setGuardadoExitoso] = useState(false);

  // Datos del G-code (usando nombres correctos de ProjectMetadata)
  const esGcode = fileType === 'gcode' && metadata !== null;
  // Modo manual: el historial puede traer los gramos y el tiempo en la URL,
  // porque un cálculo guardado no tiene por qué venir con su G-code. Un
  // parámetro que no sea un número positivo se ignora en vez de colarse como NaN.
  const leerNumeroPositivo = (clave: string): number | undefined => {
    const valor = parseFloat(searchParams.get(clave) ?? '');
    return Number.isFinite(valor) && valor > 0 ? valor : undefined;
  };
  const gramosUrl = leerNumeroPositivo('filamentoG');
  const tiempoSegUrl = leerNumeroPositivo('tiempoSeg');
  const gramos = metadata?.filamentUsed ?? gramosUrl;
  const tiempoSeg = metadata?.printTime ?? tiempoSegUrl;
  const puedeCalcular = gramos !== undefined && tiempoSeg !== undefined;
  const materialDetectado = metadata?.material;
  const filamentoSoporteG = undefined; // ProjectMetadata no tiene supportFilamentUsed
  const cambiosFilamento = undefined; // ProjectMetadata no tiene filamentChanges

  // Actualizar URL params cuando cambian valores clave
  const updateSearchParams = useCallback((key: string, value: string | number | undefined) => {
    const newParams = new URLSearchParams(searchParams.toString());
    if (value !== undefined && value !== null && value !== '') {
      newParams.set(key, String(value));
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  // Manejar cambios del formulario
  const handleFormChange = useCallback((key: string, value: unknown) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
    if (['impresoraId', 'filamentoPrincipalId', 'moneda', 'precioVenta', 'margenObjetivoPct'].includes(key)) {
      updateSearchParams(key, value as string | number | undefined);
    }
  }, [updateSearchParams]);

  // Calcular cuando cambian inputs relevantes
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
        setResultado(res);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error calculando');
        setResultado(null);
      } finally {
        setLoading(false);
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [
    gramos, tiempoSeg, filamentoSoporteG, cambiosFilamento,
    formValues.impresoraId, formValues.filamentoPrincipalId, formValues.filamentoSoporteId,
    formValues.moneda, formValues.precioVenta, formValues.margenObjetivoPct,
    formValues.packaging, formValues.envio, formValues.marketplaceFeePct,
    formValues.horasDiseno, formValues.tarifaDisenoHora, formValues.precioElectricidadKwh,
  ]);

  /*
   * El evento de analítica del coste, que vivía en la ruta anterior del
   * Taller y se perdió al sustituirla. Sólo se emite cuando hay un objetivo
   * (precio o margen): sin él el resultado es un coste suelto, no un cálculo
   * completo, y emitirlo en cada cambio de configuración sería ruido.
   */
  useEffect(() => {
    if (!resultado) return;
    if (!resultado.ganancia && resultado.precioSugerido === undefined) return;
    registrarEvento('cost_calculated', { currency: formValues.moneda });
  }, [resultado, formValues.moneda]);

  // Guardar cálculo
  const handleSave = useCallback(() => {
    setGuardadoExitoso(true);
    setTimeout(() => setGuardadoExitoso(false), 3000);
    registrarEvento('taller_saved', { 
      currency: formValues.moneda,
      hasProfit: !!resultado?.ganancia,
      totalCost: resultado?.totalCoste,
    });
  }, [formValues.moneda, resultado]);

  // Exportar CSV
  const handleExportCsv = useCallback(() => {
    if (!resultado) return;
    const csv = generarCsvDesglose(resultado.conceptos, formValues.moneda);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `taller-coste-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    registrarEvento('taller_export_csv', { currency: formValues.moneda });
  }, [resultado, formValues.moneda]);

  // Copiar verificación
  const handleCopyVerification = useCallback((line: string) => {
    navigator.clipboard.writeText(line).catch(() => {
      const textarea = document.createElement('textarea');
      textarea.value = line;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    });
    registrarEvento('taller_copy_verification', {});
  }, []);

  // Ir a comparar con los datos actuales en la URL
  const handleCompare = useCallback(() => {
    const params = new URLSearchParams();
    if (gramos !== undefined) params.set('filamentoG', String(gramos));
    if (tiempoSeg !== undefined) params.set('tiempoSeg', String(tiempoSeg));
    params.set('impresora', formValues.impresoraId);
    params.set('filamento', formValues.filamentoPrincipalId);
    params.set('moneda', formValues.moneda);
    if (formValues.precioVenta !== undefined) params.set('precioVenta', String(formValues.precioVenta));
    if (formValues.margenObjetivoPct !== undefined) params.set('margen', String(formValues.margenObjetivoPct));
    registrarEvento('taller_compare_click', {});
    navigate(`/taller/comparar?${params.toString()}`);
  }, [navigate, gramos, tiempoSeg, formValues]);

  // Datos para ConfigPanel
  const gcodeData = esGcode && gramos !== undefined ? {
    filamentoPrincipalG: gramos,
    tiempoImpresionSeg: tiempoSeg || 0,
    materialDetectado,
  } : undefined;

  // Render estático
  if (exportEstatico) {
    return (
      <article className="wiki-info inicio-estatico">
        <h1>Taller Pro: Calculadora de coste y ganancia de impresión 3D</h1>
        <p>
          El Taller Pro calcula el coste real completo de una pieza impresa en 3D:
          filamento, electricidad, amortización de máquina, mantenimiento, 
          packaging, envío, fees de marketplace y mano de obra de diseño.
        </p>
        <h2>Cómo funciona</h2>
        <ol>
          <li>Sube un G-code (extrae gramos, tiempo, material automáticamente)</li>
          <li>Selecciona tu impresora (consumo W real, precio, vida útil)</li>
          <li>Elige tu filamento (precio base EUR/kg, densidad, temps, secado)</li>
          <li>Define tu moneda (50+ disponibles, tasas ECB tiempo real)</li>
          <li>Introduce precio de venta O margen % objetivo</li>
          <li>Obtén coste total, ganancia, ROI, precio sugerido</li>
        </ol>
        <h2>Qué incluye el coste</h2>
        <ul>
          <li>Filamento principal + soporte + secado si el material lo requiere</li>
          <li>Electricidad: vatios reales × horas × €/kWh de tu país</li>
          <li>Amortización: precio máquina / horas vida útil × horas impresión</li>
          <li>Mantenimiento: coste anual prorrateado (5 años vida útil)</li>
          <li>Extras opcionales: packaging, envío, fee marketplace (Etsy 6.5%, Amazon 15%), horas diseño</li>
        </ul>
        <h2>Resultados</h2>
        <ul>
          <li>Coste total desglosado con % por categoría</li>
          <li>Ganancia absoluta, % margen y ROI si hay precio venta</li>
          <li>Precio sugerido si defines margen objetivo</li>
          <li>Línea de verificación audible: "100,00 g ÷ 1000 × 20,00 €/kg = 2,00 €"</li>
          <li>Exportación CSV, copia verificación, compartir URL</li>
        </ul>
        <p className="inicio-estatico-aviso">
          Para calcular necesitas JavaScript y un G-code cargado: la herramienta toma los gramos del propio archivo, no de un número que se teclee.
        </p>
      </article>
    );
  }

  // Layout principal: ConfigPanel (izq) + ResultCard (der)
  return (
    <div className="taller-pro">
      {/* Cabecera de plano */}
      <CabeceraRuta
        numero="02"
        nombre="Taller Pro"
        estado={esGcode ? 'Con análisis' : puedeCalcular ? 'Datos manuales' : 'Sin archivo'}
      />
      <h1 className="taller-titulo">Taller Pro</h1>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
        <Link className="enlace-guia" to="/taller/historial" style={{ alignSelf: 'center', fontSize: 'var(--texto-sm)' }}>
          Ver historial de cálculos guardados →
        </Link>
      </div>

      {/* Estados sin datos */}
      {!file && !puedeCalcular && (
        <div style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
          <p style={{ color: 'var(--txt-1)', marginBottom: 'var(--space-4)' }}>
            Sube un G-code para calcular el coste y ganancia real de tu pieza.
          </p>
          <Button onClick={openFilePicker} size="lg" leftIcon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>}>
            Seleccionar G-code
          </Button>
        </div>
      )}

      {file && fileType !== 'gcode' && !puedeCalcular && (
        <div style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
          <p style={{ color: 'var(--warn)', marginBottom: 'var(--space-4)' }}>
            El visor 3D no lleva datos de impresión. Sube un G-code para calcular el coste.
          </p>
          <Button onClick={openFilePicker} size="lg">
            Seleccionar G-code
          </Button>
        </div>
      )}

      {esGcode && gramos === undefined && !puedeCalcular && (
        <div style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
          <p style={{ color: 'var(--warn)', marginBottom: 'var(--space-4)' }}>
            Tu slicer no escribió los gramos consumidos. Sin ese dato no se puede calcular el coste.
          </p>
          <Button onClick={openFilePicker} size="lg">
            Seleccionar otro G-code
          </Button>
        </div>
      )}

      {/* Layout principal: ConfigPanel (izq) + ResultCard (der) */}
      {puedeCalcular && (
        <div style={{ 
          display: 'grid', 
          // `minmax(0, 1fr)` y no `1fr`: con `1fr` la columna no baja del
          // ancho mínimo del contenido (los select de catálogo son largos) y
          // la página desborda en horizontal en móvil.
          gridTemplateColumns: 'minmax(0, 1fr)', 
          gap: 'var(--space-4)',
          marginTop: 'var(--space-4)',
        }}>
          {/* Panel de configuración */}
          <ConfigPanel
            gcodeData={gcodeData}
            values={formValues}
            onChange={handleFormChange}
            loading={loading}
            error={error ?? undefined}
          />

          {/* Resultado + Desglose + Acciones */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/*
              Lo que se imprime. La vista de papel la decide `.taller-informe` en
              App.css: fuera de la impresión no cambia nada, y al imprimir se
              oculta el resto de la página y se pinta esto en negro sobre blanco.
            */}
            <div className="taller-informe">
              <div className="taller-print-cabecera" aria-hidden="true">
                <strong>wiiki-3d · Taller Pro</strong>
                {resultado && <> · {new Date(resultado.fechaCalculo).toLocaleDateString('es-ES')}</>}
              </div>
              <ResultCard
                className="taller-resultado"
                resultado={resultado}
                loading={loading}
                onCopyVerification={handleCopyVerification}
                onExportCsv={handleExportCsv}
                onCompare={handleCompare}
              />

              <CostBreakdown
                conceptos={resultado?.conceptos || []}
                totalCoste={resultado?.totalCoste || 0}
                moneda={formValues.moneda}
                verificationLine={resultado?.lineaVerificacion}
                onExportCsv={handleExportCsv}
                onCopyVerification={handleCopyVerification}
              />
            </div>

            <ActionBar
              currentData={resultado ? ({
                filamentoPrincipalG: gramos,
                tiempoImpresionSeg: tiempoSeg || 0,
                filamentoSoporteG: filamentoSoporteG,
                cambiosFilamento: cambiosFilamento,
                impresoraId: formValues.impresoraId,
                filamentoPrincipalId: formValues.filamentoPrincipalId,
                filamentoSoporteId: formValues.filamentoSoporteId,
                moneda: formValues.moneda,
                precioVenta: formValues.precioVenta,
                margenObjetivoPct: formValues.margenObjetivoPct,
                objetivoTipo: formValues.objetivoTipo,
                extras: {
                  packaging: formValues.packaging || 0,
                  envio: formValues.envio || 0,
                  marketplaceFeePct: formValues.marketplaceFeePct,
                  horasDiseno: formValues.horasDiseno || 0,
                  tarifaDisenoHora: formValues.tarifaDisenoHora || 30,
                },
                resultado: {
                  costeTotal: resultado.totalCoste,
                  ganancia: resultado.ganancia,
                  precioSugerido: resultado.precioSugerido,
                  desglose: resultado.conceptos.reduce((acc, c) => {
                    if (c.category !== 'total') acc[c.category] = { coste: c.amount, detalle: c.detail };
                    return acc;
                  }, {} as Record<string, { coste: number; detalle: string }>),
                  avisos: resultado.avisos,
                },
              }) : undefined}
              onSave={handleSave}
              onExportCsv={handleExportCsv}
              onPrint={() => window.print()}
              onCopyVerification={handleCopyVerification}
              onCompare={handleCompare}
              verificationLine={resultado?.lineaVerificacion}
              disabled={loading}
            />
          </div>
        </div>
      )}

      {/* Explicación cuando no hay archivo */}
      {!file && !puedeCalcular && (
        <div className="taller-explica" style={{ marginTop: 'var(--space-8)', padding: 'var(--space-4)', background: 'var(--bg-2)', border: '1px solid var(--bg-3)', borderRadius: 'var(--r-lg)' }}>
          <p style={{ fontWeight: 600, marginBottom: 'var(--space-2)', color: 'var(--txt-0)' }}>
            ¿Qué calcula el Taller Pro?
          </p>
          <ul style={{ margin: 0, paddingLeft: 'var(--space-6)', lineHeight: 1.8, color: 'var(--txt-1)' }}>
            <li><strong>Coste filamento</strong> desde los gramos reales de tu G-code, precio base EUR/kg del catálogo, secado si el material lo requiere</li>
            <li><strong>Electricidad</strong> con vatios reales de tu impresora (imprimiendo + calentando) × €/kWh de tu país</li>
            <li><strong>Amortización máquina</strong> precio compra ÷ horas vida útil × horas de impresión</li>
            <li><strong>Mantenimiento</strong> coste anual prorrateado (5 años vida útil asumidos)</li>
            <li><strong>Extras</strong> packaging, envío, fee marketplace (Etsy 6.5%, Amazon 15%), horas de diseño</li>
          </ul>
          <p style={{ marginTop: 'var(--space-4)', fontSize: 'var(--texto-sm)', color: 'var(--txt-1)' }}>
            Introduce tu <strong>precio de venta</strong> para ver ganancia real, margen % y ROI, 
            o define un <strong>margen objetivo %</strong> para obtener el precio de venta sugerido.
            Todo multi-moneda (50+ monedas, tasas ECB tiempo real).
          </p>
          <p style={{ marginTop: 'var(--space-2)', fontSize: 'var(--texto-sm)', color: 'var(--txt-2)' }}>
            Si tu problema no es el coste sino que la impresión sale mal,{' '}
            <Link className="enlace-guia" to="/wiki">empieza por el síntoma</Link>.
          </p>
        </div>
      )}

      {guardadoExitoso && (
        <div style={{ 
          position: 'fixed', bottom: 'var(--space-6)', right: 'var(--space-6)', zIndex: 100,
          padding: 'var(--space-3) var(--space-4)', background: 'var(--ok)', color: 'var(--bg-0)',
          borderRadius: 'var(--r-md)', fontWeight: 600, fontSize: 'var(--texto-sm)',
          boxShadow: 'var(--shadow-2)', animation: 'slideIn 0.3s ease-out',
        }}>
          ✓ Cálculo guardado correctamente
          <style>{`@keyframes slideIn { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }`}</style>
        </div>
      )}
    </div>
  );
}

export default TallerProRoute;