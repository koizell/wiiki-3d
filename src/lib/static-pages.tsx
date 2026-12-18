/*
 * Este módulo NO entra en el bundle del navegador: sólo lo carga
 * `scripts/export-static.mjs` con `server.ssrLoadModule()` durante el build
 * estático. Nunca pasa por el HMR, así que la regla de fast-refresh
 * (`react-refresh/only-export-components`) no aplica: es un falso positivo.
 * El fichero exporta dos funciones de render (`paginasEstaticas` y
 * `paginasDeHerramienta`) y, para montarlas, define varios componentes
 * privados. Extraerlos a otro fichero no aportaría nada —son de un solo uso y
 * sólo existen en el render del servidor—, así que se desactiva aquí, con motivo.
 */
/* eslint-disable react-refresh/only-export-components */
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import WikiIndexRoute from '../routes/WikiIndexRoute';
import GuiaRoute from '../routes/GuiaRoute';
import InfoRoute from '../routes/InfoRoute';
import MaquinasRoute from '../routes/MaquinasRoute';
import FilamentosRoute from '../routes/FilamentosRoute';
import ValidacionRoute from '../routes/ValidacionRoute';
import Inicio from '../components/Inicio';
import SiteFooter from '../components/SiteFooter';
import { AnalysisProvider } from '../state/AnalysisContext';
import { ProveedorGuia } from '../state/useGuia.tsx';
import { GUIAS } from './guias';
import { SEO_PAGINAS, seoGuia } from './seo';
import type { SeoPagina } from './seo';
import { calcularCosteCompleto } from './coste-pro';
import { formatearMoneda } from './coste-pro/format';

/**
 * El caso trabajado que comparten `/taller` y `/taller/comparar`.
 *
 * Las cifras **no se escriben aquí**: las calcula el mismo motor que usa la
 * herramienta con un caso concreto y declarado (100 g de PLA Basic en una
 * Bambu Lab A1, 2 h, electricidad de España). Si cambia un precio del
 * catálogo, cambia el ejemplo; no puede quedarse una cifra vieja en la
 * página mientras la calculadora da otra.
 */
const EJEMPLO_TALLER = {
  filamentoPrincipalG: 100,
  tiempoImpresionSeg: 2 * 3600,
  impresoraId: 'bambu-a1',
  filamentoPrincipalId: 'bambu-pla-basic',
  moneda: 'EUR' as const,
  precioVenta: 10,
  marketplaceFeePct: 6.5,
} as const;

function costeDelEjemplo() {
  const base = {
    filamentoPrincipalG: EJEMPLO_TALLER.filamentoPrincipalG,
    tiempoImpresionSeg: EJEMPLO_TALLER.tiempoImpresionSeg,
    impresoraId: EJEMPLO_TALLER.impresoraId,
    filamentoPrincipalId: EJEMPLO_TALLER.filamentoPrincipalId,
    moneda: EJEMPLO_TALLER.moneda,
  };
  return {
    sinVenta: calcularCosteCompleto({ ...base, extras: { marketplaceFeePct: EJEMPLO_TALLER.marketplaceFeePct } }),
    conVenta: calcularCosteCompleto({
      ...base,
      precioVenta: EJEMPLO_TALLER.precioVenta,
      extras: { marketplaceFeePct: EJEMPLO_TALLER.marketplaceFeePct },
    }),
  };
}

/** El desglose de un resultado del motor, tal cual sale. */
function Desglose({ resultado }: { resultado: ReturnType<typeof calcularCosteCompleto> }) {
  return (
    <dl className="ejemplo-desglose">
      {resultado.conceptos.map((concepto) => (
        <div key={concepto.key}>
          <dt>{concepto.label}</dt>
          <dd>
            {formatearMoneda(concepto.amount, resultado.moneda)}
            <span className="ejemplo-detalle">{concepto.detail}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Las páginas que se exportan a HTML estático.
 *
 * ## Por qué aquí hay los mismos proveedores que en el navegador
 *
 * Porque el árbol tiene que ser **el mismo**, no uno equivalente. Las rutas de la
 * wiki leen dos contextos: `useAnalysis`, para saber si hay un G-code que preconteste
 * el material de una variable, y `useGuiaEstado`, para leer y escribir las
 * respuestas del diagnóstico.
 *
 * La primera vez que se exportó sin ellos, el fallo fue inmediato y delataba
 * exactamente el problema: `useAnalysis()` fuera de `<AnalysisProvider>` tira, y
 * el build se moría con un error que no señalaba la línea del componente que lo
 * pidió. Dos opciones:
 *
 * - **Que las rutas no leyeran los contextos.** Habría que pasar el estado por
 *   props desde otro sitio, y en la exportación estática no hay a quién pasarle nada.
 * - **Poner los proveedores aquí también.** Una línea, y el HTML exportado es el
 *   mismo que el que pinta React en el navegador para la misma ruta.
 *
 * Se eligió la segunda, y además deja una ventaja: como el estado inicial de los
 * dos contextos es vacío, lo que se exporta es exactamente la guía sin
 * diagnosticar, que es lo que puede leer alguien con JavaScript apagado.
 *
 * ## Lo que el HTML exportado no puede contener
 *
 * El diagnóstico interactivo, porque no hay quién lo maneje. Las etapas 1, 2 y las
 * fuentes sí están, y son texto. El `<noscript>` lo dice.
 *
 * ## Y por eso la etapa 4 se exporta en modo recetario
 *
 * «No puede contener el diagnóstico interactivo» no puede significar «no puede
 * contener las acciones», y durante un tiempo significó eso: sin respuestas,
 * `reglasQueSalen` devuelve el array vacío y **ocho de las nueve guías publicaban
 * «Qué cambiar» con cero acciones**. La etapa que es el producto de la guía era la
 * única que no aparecía.
 *
 * La salida es `exportEstatico`: la misma etapa, contada como recetario completo
 * con todas las condiciones junto a cada acción. Misma información, forma distinta, y
 * sin necesidad de estado. Cada regla aparece una vez con sus condiciones completas.
 *
 * El flag se pasa **a la ruta** y no se lee de un contexto a propósito: es una
 * propiedad del render —se está exportando o no— y no un estado de la aplicación.
 * Un contexto lo convertiría en algo que alguien puede cambiar en tiempo de
 * ejecución, y eso no tiene ningún sentido para una bandera de compilación.
 *
 * ## La portada, que antes no estaba aquí
 *
 * `/` se exportaba en `export-static.mjs` con un HTML escrito a mano que decía
 * «Esta herramienta necesita JavaScript». Era **toda** la portada: 44 palabras, y
 * ninguna de ellas contenido. La página que ve quien llega desde un buscador —y la
 * que ve un revisor— no podía decir menos.
 *
 * Ahora `/` se renderiza como las demás, con `Inicio`, que es contenido
 * real: qué es el sitio, la tabla de temperaturas por material con su fuente, cómo
 * funciona el análisis, los nueve problemas cubiertos y las preguntas frecuentes.
 * Y `/taller` deja de ser un aviso para ser una página que explica qué calcula, con
 * qué fórmula y qué **no** calcula.
 */
function Pagina({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link-static" href="#contenido-principal">
        Saltar al contenido
      </a>
      <header className="wiki-info">
        <nav aria-label="Navegación del sitio">
          <a href="/">Inicio</a> · <a href="/wiki">Wiki 3D</a> · <a href="/taller">Taller</a>
        </nav>
        <noscript>
          <p>
            Las guías y esta página se pueden leer sin JavaScript. El diagnóstico
            interactivo y las herramientas necesitan activarlo.
          </p>
        </noscript>
      </header>
      <main id="contenido-principal" tabIndex={-1}>{children}</main>
      <SiteFooter />
    </>
  );
}

/**
 * Una página de herramienta: contenido de verdad, sin la herramienta.
 *
 * Las tres rutas que necesitan JavaScript para funcionar —`/taller`, `/historial`
 * y `/proyectos`— se exportan con su texto y **sin** el formulario ni la lista: lo
 * que no se puede hacer sin el navegador es usar la herramienta, no entender para
 * qué sirve. Antes eran un párrafo de aviso; ahora son una página.
 *
 * El aviso de que hace falta JavaScript **se queda**, pero al final y después de
 * haber dicho lo que hay. Un aviso primero es una disculpa; un aviso después es una
 * instrucción.
 */
function PaginaHerramienta({
  titulo,
  children,
  aviso,
}: {
  titulo: string;
  children: React.ReactNode;
  aviso: string;
}) {
  return (
    <article className="wiki-info inicio-estatico">
      <h1>{titulo}</h1>
      {children}
      <p className="inicio-estatico-aviso">{aviso}</p>
    </article>
  );
}

/** El texto de `/taller`: qué calcula, con qué, y qué no. */
function TallerProEstatico() {
  const { sinVenta, conVenta } = costeDelEjemplo();
  const filamento = sinVenta.conceptos.find((concepto) => concepto.category === 'filamento');
  const electricidad = sinVenta.conceptos.find((concepto) => concepto.category === 'electricidad');
  return (
    <PaginaHerramienta
      titulo="Taller Pro: Calculadora de coste y ganancia de impresión 3D"
      aviso="Para calcular hace falta JavaScript y un G-code cargado: la herramienta toma los gramos del propio archivo, no de un número que se teclee."
    >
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
        <li>Línea de verificación reproducible: gramos ÷ 1000 × precio por kilo</li>
        <li>Exportación CSV, copia de la verificación, compartir URL</li>
      </ul>

      <h2>Un caso resuelto</h2>
      <p>
        Una pieza de 100 g en PLA Basic de Bambu Lab, 2 h de impresión en una
        Bambu Lab A1, con la electricidad de España (
        {formatearMoneda(sinVenta.precioElectricidadKwh, 'EUR')}/kWh). Esto es lo
        que devuelve el motor, concepto a concepto:
      </p>
      <Desglose resultado={sinVenta} />
      <p>
        La línea de verificación que da la herramienta es{' '}
        <code>{sinVenta.lineaVerificacion}</code>. El filamento (
        {formatearMoneda(filamento?.amount ?? 0, 'EUR')}) es casi todo el coste;
        la electricidad de dos horas ({formatearMoneda(electricidad?.amount ?? 0, 'EUR')})
        es la parte más pequeña.
      </p>
      {conVenta.ganancia && (
        <p>
          Vendida a {formatearMoneda(EJEMPLO_TALLER.precioVenta, 'EUR')} con un{' '}
          {EJEMPLO_TALLER.marketplaceFeePct} % de comisión de marketplace: coste
          total {formatearMoneda(conVenta.totalCoste, 'EUR')}, ganancia{' '}
          <strong>{formatearMoneda(conVenta.ganancia.margenAbsoluto, 'EUR')}</strong>{' '}
          ({conVenta.ganancia.margenPorcentaje} % de margen,{' '}
          {conVenta.ganancia.roi} % de ROI).
        </p>
      )}
      <p>
        Son los valores del catálogo de este sitio: precios de filamento publicados
        por el fabricante y consumo declarado de la impresora. Con tu máquina y tu
        filamento cambian los números, no las cuentas.
      </p>

      <h2>Con qué se combina</h2>
      <p>
        Con la guía de <a href="/wiki/material">material</a> para entender por qué dos
        filamentos con el mismo precio no cuestan lo mismo por pieza —densidad,
        contracción y humedad cambian el resultado—, y con el{' '}
        <a href="/wiki">índice de síntomas</a> cuando el problema no es el coste sino
        el resultado.
      </p>
    </PaginaHerramienta>
  );
}

/** El texto de `/taller/comparar`: qué compara y qué no. */
function CompararEstatico() {
  const { sinVenta } = costeDelEjemplo();
  const precioComprar = 25;
  const precioEncargar = 45;
  return (
    <PaginaHerramienta
      titulo="Comparativa: Hacer vs Comprar vs Encargar"
      aviso="Para comparar hace falta JavaScript: introduce tus datos o ven desde Taller Pro con un G-code cargado."
    >
      <p>
        La comparativa evalúa tres opciones para obtener una pieza impresa en 3D:
      </p>
      <ol>
        <li><strong>Hacerlo tú</strong>: con tu impresora, filamento y electricidad. Coste real, control total, sin márgenes.</li>
        <li><strong>Comprar hecho</strong>: precio de mercado + envío. Inmediato si hay stock, sin riesgo de fallos.</li>
        <li><strong>Encargar a servicio</strong>: servicios industriales (PCBWay, JLCPCB, locales). Materiales avanzados, escalable para series.</li>
      </ol>
      <h2>Qué incluye la comparativa</h2>
      <ul>
        <li>Coste total por opción (filamento, electricidad, amortización, mantenimiento vs precio mercado + envío vs precio servicio)</li>
        <li>Tiempo estimado: impresión vs envío vs lead time servicio</li>
        <li>Ventajas/desventajas de cada opción con recomendación automática</li>
        <li>Exportación CSV y compartir</li>
      </ul>
      <h2>Qué no compara</h2>
      <ul>
        <li>Calidad final de la pieza (depende de impresora, filamento, ajustes)</li>
        <li>Soporte técnico post-venta (solo servicios lo ofrecen)</li>
        <li>Garantías legales (comprar tiene más protección)</li>
      </ul>

      <h2>Un caso resuelto</h2>
      <p>
        La misma pieza del Taller —100 g de PLA Basic, 2 h en una Bambu Lab A1,
        electricidad de España— frente a comprarla o encargarla, suponiendo{' '}
        {formatearMoneda(precioComprar, 'EUR')} de compra y{' '}
        {formatearMoneda(precioEncargar, 'EUR')} de servicio (los dos se editan en
        la herramienta):
      </p>
      <dl className="ejemplo-desglose">
        <div>
          <dt>Hacerlo tú</dt>
          <dd>
            {formatearMoneda(sinVenta.totalCoste, 'EUR')}
            <span className="ejemplo-detalle">
              filamento, electricidad, amortización y mantenimiento · 2 h
            </span>
          </dd>
        </div>
        <div>
          <dt>Comprar hecho</dt>
          <dd>
            {formatearMoneda(precioComprar, 'EUR')}
            <span className="ejemplo-detalle">precio supuesto de mercado · 2–5 días</span>
          </dd>
        </div>
        <div>
          <dt>Encargar a servicio</dt>
          <dd>
            {formatearMoneda(precioEncargar, 'EUR')}
            <span className="ejemplo-detalle">precio supuesto de servicio · 5–10 días</span>
          </dd>
        </div>
      </dl>
      <p>
        Para esta pieza, imprimir cuesta {formatearMoneda(sinVenta.totalCoste, 'EUR')}
        : la diferencia con los otros dos precios es lo que cobran quien la vende
        o quien la fabrica. Pero comprar llega antes y sin riesgo de fallo de
        impresión, y un servicio abre materiales que una FDM doméstica no imprime.
        La comparativa no elige por ti: enseña los tres números con tus datos.
      </p>
    </PaginaHerramienta>
  );
}

/** El texto de `/taller/historial`. */
function HistorialTallerEstatico() {
  return (
    <PaginaHerramienta
      titulo="Historial del Taller: tus cálculos guardados"
      aviso="El historial vive en el almacenamiento de tu navegador, así que la lista necesita JavaScript."
    >
      <p>
        Cada cálculo guardado desde el Taller se queda aquí con su nombre,
        etiquetas y notas: el coste total, el desglose, la ganancia o el precio
        sugerido, tal y como estaban cuando lo guardaste.
      </p>
      <h2>Qué puedes hacer con ellos</h2>
      <ul>
        <li>Buscarlos por nombre, etiqueta o nota, y ordenarlos por fecha, nombre o margen.</li>
        <li>Volver a cargarlos en el Taller con su configuración, gramos y tiempo.</li>
        <li>Duplicarlos como base de un cálculo nuevo.</li>
        <li>Restaurar una versión anterior: se guarda como versión nueva, sin perder la actual.</li>
        <li>Exportarlos a CSV, uno a uno o todos a la vez.</li>
      </ul>
      <h2>Dónde vive</h2>
      <p>
        En <code>localStorage</code>, en tu navegador. No hay cuentas, no se sube
        nada y no se sincroniza entre dispositivos: si borras los datos del sitio,
        el historial se va con ellos. Los detalles están en la{' '}
        <a href="/privacidad">política de privacidad</a>.
      </p>
    </PaginaHerramienta>
  );
}

/** El texto de `/historial`. */
function HistorialEstatico() {
  return (
    <PaginaHerramienta
      titulo="Historial local de análisis"
      aviso="La lista de análisis vive en el almacenamiento de tu navegador, así que necesita JavaScript para leerse."
    >
      <p>
        Cada vez que analizas un G-code, wiiki-3d guarda el resultado en tu propio
        navegador para que puedas volver a consultarlo sin subir el archivo otra vez.
      </p>
      <h2>Qué se guarda</h2>
      <p>
        El nombre y el tamaño del archivo, su tipo, la fecha, los metadatos extraídos
        y el diagnóstico. <strong>El archivo completo no se guarda</strong>, ni su
        geometría, y nada se sincroniza con otros dispositivos.
      </p>
      <h2>Dónde está y cómo se borra</h2>
      <p>
        En IndexedDB, la base de datos local del navegador: no hay cuentas ni
        servidor. Cerrar la pestaña no lo borra; puedes eliminar una entrada o
        vaciarlo desde la propia página, o borrar los datos del sitio desde tu
        navegador. Los detalles están en la{' '}
        <a href="/privacidad">política de privacidad</a>.
      </p>
    </PaginaHerramienta>
  );
}

/** El texto de `/proyectos`. */
function ProyectosEstatico() {
  return (
    <PaginaHerramienta
      titulo="Proyectos: tus análisis guardados"
      aviso="Los proyectos se leen del almacenamiento de tu navegador, así que la lista necesita JavaScript."
    >
      <p>
        Un proyecto es un análisis guardado con un nombre propio. Sirve para volver a
        él sin acordarse del nombre del archivo, que es como se llaman las cosas por
        defecto y no como las recuerdas.
      </p>
      <h2>Qué lo distingue del historial</h2>
      <p>
        El historial es lo que acabas de hacer y se ordena por fecha. Un proyecto es
        lo que has decidido conservar y se ordena por el nombre que le pusiste.
      </p>
      <h2>Dónde vive</h2>
      <p>
        En el almacenamiento de tu navegador, igual que el historial. No hay cuentas,
        no se sube nada y no se sincroniza entre dispositivos: si borras los datos
        del sitio, se van con ellos.
      </p>
    </PaginaHerramienta>
  );
}

export function paginasEstaticas(): { seo: SeoPagina; html: string }[] {
  const paginas = [
    SEO_PAGINAS['/'],
    SEO_PAGINAS['/taller'],
    SEO_PAGINAS['/taller/comparar'],
    SEO_PAGINAS['/wiki'],
    SEO_PAGINAS['/acerca-de'],
    SEO_PAGINAS['/contacto'],
    SEO_PAGINAS['/privacidad'],
    SEO_PAGINAS['/autor'],
    SEO_PAGINAS['/metodologia'],
    SEO_PAGINAS['/terminos'],
    SEO_PAGINAS['/maquinas'],
    SEO_PAGINAS['/filamentos'],
    SEO_PAGINAS['/validacion'],
    ...GUIAS.map(seoGuia),
  ];
  return paginas.map((seo) => ({
    seo,
    html: renderToStaticMarkup(
      <AnalysisProvider>
        <ProveedorGuia>
          <MemoryRouter initialEntries={[seo.path]}>
            <Pagina>
              <Routes>
                <Route path="/" element={<Inicio interactivo={false} />} />
                <Route path="/taller" element={<TallerProEstatico />} />
                <Route path="/taller/comparar" element={<CompararEstatico />} />
                <Route path="/wiki" element={<WikiIndexRoute />} />
                <Route path="/wiki/:slug" element={<GuiaRoute exportEstatico />} />
                <Route path="/acerca-de" element={<InfoRoute pagina="acerca-de" />} />
                <Route path="/contacto" element={<InfoRoute pagina="contacto" />} />
                <Route path="/privacidad" element={<InfoRoute pagina="privacidad" />} />
                <Route path="/autor" element={<InfoRoute pagina="autor" />} />
                <Route path="/metodologia" element={<InfoRoute pagina="metodologia" />} />
                <Route path="/terminos" element={<InfoRoute pagina="terminos" />} />
                <Route path="/maquinas" element={<MaquinasRoute exportEstatico />} />
                <Route path="/filamentos" element={<FilamentosRoute exportEstatico />} />
                <Route path="/validacion" element={<ValidacionRoute exportEstatico />} />
              </Routes>
            </Pagina>
          </MemoryRouter>
        </ProveedorGuia>
      </AnalysisProvider>
    ),
  }));
}

/**
 * Las páginas de herramienta que sólo existen como texto.
 *
 * Van aparte de `paginasEstaticas()` porque su ruta **no** se puede renderizar: en
 * la aplicación, `/historial` y `/proyectos` leen el almacenamiento del navegador y
 * su primer render no tiene nada que enseñar. Exportarlas con el renderizador daría
 * una página vacía con el pie, que es peor que el texto de arriba.
 */
export function paginasDeHerramienta(): { seo: SeoPagina; html: string }[] {
  const definiciones: { seo: SeoPagina; nodo: React.ReactNode }[] = [
    { seo: SEO_PAGINAS['/historial'], nodo: <HistorialEstatico /> },
    { seo: SEO_PAGINAS['/taller/historial'], nodo: <HistorialTallerEstatico /> },
    { seo: SEO_PAGINAS['/proyectos'], nodo: <ProyectosEstatico /> },
  ];
  return definiciones.map(({ seo, nodo }) => ({
    seo,
    html: renderToStaticMarkup(
      <MemoryRouter initialEntries={[seo.path]}>
        <Pagina>{nodo}</Pagina>
      </MemoryRouter>
    ),
  }));
}
