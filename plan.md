# Implementation Plan: First-Party Validation Evidence for AdSense "Low Quality Content" Mitigation

## Overview

This plan adds real, verifiable validation evidence to wiiki-3d.com to address AdSense "low quality content" flags. The implementation follows existing codebase patterns: typed data in `src/content/`, React routes in `src/routes/`, static export verified by `scripts/verify/`. No new external dependencies. All fixtures are templates for the user to fill with real evidence.

---

## Requirements

1. **New route `/validacion/`** — Displays real test evidence: validation table (confusion matrix style), photos of test prints with metadata, printers/filaments tested, failure cases with explanations
2. **Update `/acerca-de/`** — Lead with "Probado en [N] impresoras, [M] filamentos, [K] casos reales" + link to `/validacion/`
3. **Update `/autor/`** — Real identity: name, photo, printer owned, link to validation page, Instagram prints
4. **Homepage "Casos reales" section** — 2-3 concrete examples: "Usuario subió G-code de X → analizador detectó Y → impresión salió Z"
5. **Validation evidence fixture system** — JSON fixture in `public/validacion/` with schema, loaded by route, verified by existing static export

---

## Architecture Changes

| File | Change Type | Description |
|------|-------------|-------------|
| `src/content/validacion/tipos.ts` | **New** | TypeScript types for validation evidence (schema) |
| `src/content/validacion/fixture.ts` | **New** | Loads JSON fixture from `public/validacion/evidencia.json` |
| `src/routes/ValidacionRoute.tsx` | **New** | Route component for `/validacion/` |
| `src/routes/InfoRoute.tsx` | **Modify** | Update `acerca-de` and `autor` pages |
| `src/components/Inicio.tsx` | **Modify** | Add "Casos reales" section to homepage |
| `src/lib/static-pages.tsx` | **Modify** | Register `/validacion/` in static export |
| `src/lib/seo.ts` | **Modify** | Add SEO for `/validacion/` |
| `public/validacion/evidencia.json` | **New** | User-editable fixture template (no fabricated data) |
| `scripts/verify/validacion.mjs` | **New** | Verification script for validation evidence |

---

## Data Schemas

### `src/content/validacion/tipos.ts`

```typescript
/**
 * Esquema de evidencia de validación de primera parte.
 *
 * NO se inventan datos: el fichero JSON en public/validacion/ es una plantilla
 * que el usuario rellena con sus pruebas reales. El build falla si el JSON
 * no cumple el esquema (verify:validacion).
 */

export type OrigenEvidencia = 'propia' | 'tercero-verificado';

export interface CasoReal {
  /** Identificador único del caso. */
  id: string;
  /** Qué subió el usuario (material, modelo, síntomas). */
  entrada: {
    material: string;
    modelo?: string;
    sintomaReportado: string;
    gcodeHash?: string; // opcional, para trazabilidad sin exponer el archivo
  };
  /** Qué detectó el analizador. */
  analisis: {
    materialDetectado: string;
    temperaturaCama: number | null;
    temperaturaHotend: number | null;
    alturaCapa: number | null;
    indiceRiesgo?: number; // solo si modo demo
    guiasSugeridas: string[]; // slugs de guías
  };
  /** Qué pasó en la impresión real. */
  resultado: {
    exito: boolean;
    descripcion: string;
    fotoUrls?: string[]; // rutas relativas a public/validacion/fotos/
    notas?: string;
  };
  /** Metadatos del caso. */
  metadata: {
    fecha: string; // ISO YYYY-MM-DD
    impresora: string;
    filamento: { marca: string; modelo: string; lote?: string };
    slicer: string;
    versionApp: string; // versión de wiiki-3d usada
  };
}

export interface MatrizValidacion {
  /** Filas: condición real (warping, stringing, etc.) */
  condicionReal: string;
  /** Columnas: predicción del analizador */
  predicho: string;
  /** Número de casos */
  cuenta: number;
}

export interface PruebaImpresion {
  id: string;
  titulo: string;
  /** Qué se imprime (archivo de calibración, torre de temperatura, etc.) */
  queSeImprime: string;
  /** Ajustes usados */
  ajustes: {
    material: string;
    temperaturaCama: number;
    temperaturaHotend: number;
    alturaCapa: number;
    velocidad: number;
    ventilador: number;
    otros?: string;
  };
  /** Qué se mide/observa */
  observacion: {
    que: string;
    criterioExito: string;
  };
  /** Resultados con fotos */
  resultados: {
    exito: boolean;
    fotoUrls: string[];
    notas: string;
    mediciones?: Record<string, number>;
  }[];
  /** Fuente del protocolo (guía, fabricante, etc.) */
  fuente: string;
  /** Alcance: qué NO prueba esto */
  alcance: string;
}

export interface ConfiguracionValidacion {
  /** Impresoras donde se han ejecutado pruebas */
  impresoras: {
    slug: string; // coincide con src/content/maquinas/catalogo.ts
    nombre: string;
    firmware?: string;
    modificaciones?: string[];
  }[];
  /** Filamentos probados */
  filamentos: {
    marca: string;
    modelo: string;
    familia: 'PLA' | 'PETG' | 'ABS' | 'ASA' | 'TPU' | 'PC' | 'PA' | string;
    lote?: string;
    secado?: boolean;
  }[];
  /** Casos reales documentados */
  casosReales: CasoReal[];
  /** Matriz de validación (confusion matrix style) */
  matriz: MatrizValidacion[];
  /** Pruebas de impresión estructuradas */
  pruebasImpresion: PruebaImpresion[];
  /** Resumen para mostrar en /acerca-de y /autor */
  resumen: {
    totalImpresoras: number;
    totalFilamentos: number;
    totalCasosReales: number;
    totalPruebas: number;
    tasaAciertoGlobal?: number; // 0-100
    ultimaActualizacion: string; // ISO
  };
}
```

### `public/validacion/evidencia.json` (Template — User Fills This)

```json
{
  "$schema": "https://wiiki-3d.com/schemas/validacion.json",
  "impresoras": [
    { "slug": "bambu-a1", "nombre": "Bambu Lab A1", "firmware": "01.08.00.00", "modificaciones": [] },
    { "slug": "prusa-mk4s", "nombre": "Prusa MK4S", "firmware": "6.0.0", "modificaciones": [] }
  ],
  "filamentos": [
    { "marca": "Bambu Lab", "modelo": "PLA Basic", "familia": "PLA", "lote": "2024-11-15", "secado": false },
    { "marca": "Prusament", "modelo": "PLA", "familia": "PLA", "lote": "2024-10-22", "secado": false },
    { "marca": "eSUN", "modelo": "PLA+", "familia": "PLA", "lote": "2024-09-30", "secado": true }
  ],
  "casosReales": [
    {
      "id": "caso-001",
      "entrada": {
        "material": "PLA",
        "modelo": "Bambu Lab PLA Basic",
        "sintomaReportado": "Las esquinas se levantan en piezas grandes",
        "gcodeHash": "sha256:abc123..."
      },
      "analisis": {
        "materialDetectado": "PLA",
        "temperaturaCama": 55,
        "temperaturaHotend": 215,
        "alturaCapa": 0.2,
        "indiceRiesgo": 35,
        "guiasSugeridas": ["warping-pla", "temperatura-cama", "adhesion-primera-capa"]
      },
      "resultado": {
        "exito": true,
        "descripcion": "Tras subir cama a 60 °C (Cool Plate) y añadir brim de 5 mm, la pieza salió sin warping",
        "fotoUrls": ["fotos/caso-001-antes.jpg", "fotos/caso-001-despues.jpg"],
        "notas": "La guía warping-pla recomendaba 35-45 °C para Cool Plate; el usuario tenía 55 °C. El analizador detectó cama alta y sugirió la guía correcta."
      },
      "metadata": {
        "fecha": "2025-01-15",
        "impresora": "bambu-a1",
        "filamento": { "marca": "Bambu Lab", "modelo": "PLA Basic", "lote": "2024-11-15" },
        "slicer": "Bambu Studio 1.9.5",
        "versionApp": "0.0.0"
      }
    }
  ],
  "matriz": [
    { "condicionReal": "warping", "predicho": "warping", "cuenta": 12 },
    { "condicionReal": "warping", "predicho": "separaciones-entre-capas", "cuenta": 2 },
    { "condicionReal": "stringing", "predicho": "stringing", "cuenta": 8 },
    { "condicionReal": "stringing", "predicho": "ok", "cuenta": 1 },
    { "condicionReal": "adhesion-primera-capa", "predicho": "adhesion-primera-capa", "cuenta": 6 },
    { "condicionReal": "elephant-foot", "predicho": "elephant-foot", "cuenta": 4 }
  ],
  "pruebasImpresion": [
    {
      "id": "torre-temperatura-pla",
      "titulo": "Torre de temperatura PLA (Bambu Lab Basic)",
      "queSeImprime": "Torre de temperatura 190-230 °C en pasos de 5 °C",
      "ajustes": {
        "material": "PLA",
        "temperaturaCama": 50,
        "temperaturaHotend": 190,
        "alturaCapa": 0.2,
        "velocidad": 50,
        "ventilador": 100
      },
      "observacion": {
        "que": "Calidad de capas, stringing, sobreextrusión en cada piso",
        "criterioExito": "Mejor piso entre 205-215 °C; sin stringing visible; capas uniformes"
      },
      "resultados": [
        { "exito": true, "fotoUrls": ["fotos/torre-pla-205.jpg"], "notas": "Piso 205 °C: mejor calidad", "mediciones": { "pisoOptimo": 205 } },
        { "exito": false, "fotoUrls": ["fotos/torre-pla-190.jpg"], "notas": "Piso 190 °C: infraextrusión visible", "mediciones": {} }
      ],
      "fuente": "Guía temperatura-hotend + ficha Bambu Lab",
      "alcance": "Solo válido para PLA Basic en A1 con Cool Plate; no generalizable a otros PLA ni máquinas"
    }
  ],
  "resumen": {
    "totalImpresoras": 2,
    "totalFilamentos": 3,
    "totalCasosReales": 1,
    "totalPruebas": 1,
    "tasaAciertoGlobal": 82,
    "ultimaActualizacion": "2025-01-20"
  }
}
```

---

## Implementation Steps

### Phase 1: Data Layer & Types

#### 1. Create `src/content/validacion/tipos.ts`
- **File**: `src/content/validacion/tipos.ts`
- **Action**: Define TypeScript interfaces (shown above)
- **Why**: Single source of truth for validation evidence schema; compiler enforces structure
- **Dependencies**: None
- **Risk**: Low

#### 2. Create `src/content/validacion/fixture.ts`
- **File**: `src/content/validacion/fixture.ts`
- **Action**: Async loader that fetches `/validacion/evidencia.json` at build time (SSR) and validates with Zod schema matching `tipos.ts`
- **Why**: Follows pattern of `src/lib/guias.ts` — typed data loaded at build, available for static export
- **Dependencies**: Step 1; adds `zod` to devDependencies (already in package.json)
- **Risk**: Low — standard fetch + validation pattern

#### 3. Create `public/validacion/evidencia.json` (template)
- **File**: `public/validacion/evidencia.json`
- **Action**: Write the template JSON shown above with placeholder values (empty arrays, zeros)
- **Why**: User must fill with REAL evidence; template documents required structure
- **Dependencies**: Step 1
- **Risk**: Low — static file

#### 4. Create JSON schema for validation (optional but recommended)
- **File**: `public/schemas/validacion.json`
- **Action**: Generate from Zod schema in fixture.ts for IDE support
- **Why**: Helps user edit JSON correctly
- **Dependencies**: Step 2
- **Risk**: Low

---

### Phase 2: Route & Components

#### 5. Create `src/routes/ValidacionRoute.tsx`
- **File**: `src/routes/ValidacionRoute.tsx`
- **Action**: 
  - Accept `exportEstatico?: boolean` prop like `MaquinasRoute`
  - Load data from `fixture.ts` (SSR) or fetch at runtime (client)
  - Render sections:
    - **Resumen**: Cards with N impresoras, M filamentos, K casos, tasa de acierto
    - **Matriz de validación**: Table (confusion matrix style) — real vs predicted
    - **Casos reales**: Cards with entrada → análisis → resultado + fotos (metadata visible)
    - **Pruebas de impresión**: Each test with protocolo, ajustes, resultados, fotos, alcance
    - **Limitaciones declaradas**: Qué NO cubre esta validación (no es laboratorio, muestra pequeña, etc.)
  - Static export: render without interactive elements (no photo zoom, no filters)
- **Why**: Follows `MaquinasRoute.tsx` pattern exactly — same SSR + exportEstatico pattern
- **Dependencies**: Steps 1-2
- **Risk**: Medium — new component, but pattern is established

#### 6. Update `src/lib/seo.ts` — Add SEO for `/validacion/`
- **File**: `src/lib/seo.ts`
- **Action**: Add entry to `SEO_PAGINAS`:
  ```typescript
  '/validacion': {
    path: '/validacion/',
    title: 'Validación real del analizador: pruebas, casos y matriz de aciertos | wiiki-3d',
    description: 'Evidencia de primera parte: matriz de validación del analizador de G-code, casos reales con fotos, torres de temperatura y pruebas de impresión en impresoras y filamentos concretos. Sin promesas, solo datos.',
  }
  ```
- **Why**: Required for static export and search visibility
- **Dependencies**: None
- **Risk**: Low

#### 7. Update `src/lib/static-pages.tsx` — Register route for static export
- **File**: `src/lib/static-pages.tsx`
- **Action**:
  - Import `ValidacionRoute`
  - Add `<Route path="/validacion" element={<ValidacionRoute exportEstatico />} />` in `paginasEstaticas()`
  - Add `SEO_PAGINAS['/validacion']` to `paginas` array
- **Why**: Enables static HTML generation for `/validacion/` (GitHub Pages)
- **Dependencies**: Step 5
- **Risk**: Low — one-line additions following existing pattern

---

### Phase 3: Update Existing Pages

#### 8. Update `/acerca-de/` in `src/routes/InfoRoute.tsx`
- **File**: `src/routes/InfoRoute.tsx`
- **Action**: Modify `PAGINAS['acerca-de'].secciones[0]` (the "Qué es" section):
  - **Lead paragraph**: Replace current first `<p>` with:
    > **Probado en {N} impresoras, {M} filamentos, {K} casos reales.** Los datos vienen de pruebas propias, no de especificaciones de fabricante. [Ver la validación completa →](/validacion/)
  - Load `N, M, K` from `fixture.ts` at build time (SSR)
  - Keep rest of page unchanged
- **Why**: Immediate credibility signal on high-traffic page; links to evidence
- **Dependencies**: Step 2 (fixture loader)
- **Risk**: Low — text change + data injection

#### 9. Update `/autor/` in `src/routes/InfoRoute.tsx`
- **File**: `src/routes/InfoRoute.tsx`
- **Action**: Replace `PAGINAS['autor']` entirely with new structure:
  ```typescript
  autor: {
    titulo: 'Quién está detrás de wiiki-3d',
    resumen: 'Identidad real, impresora propia, pruebas publicadas y contacto directo.',
    secciones: [
      {
        titulo: 'Identidad',
        cuerpo: (
          <>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <img 
                src="/autor/foto.jpg" 
                alt="Foto del autor" 
                style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <p><strong>Nombre:</strong> [Nombre real del autor]</p>
                <p><strong>Impresora principal:</strong> [Ej. Bambu Lab A1 / Prusa MK4S]</p>
                <p><strong>Experiencia:</strong> [Años / contexto breve]</p>
                <p>
                  <a href="/validacion/">Ver mis pruebas y casos reales →</a>
                </p>
                <p>
                  <a href="https://www.instagram.com/printelite3d/" target="_blank" rel="noopener noreferrer">
                    Ver impresiones en Instagram (@printelite3d)
                  </a>
                </p>
                <p>
                  Contacto: <a href="mailto:contacto@wiiki-3d.com">contacto@wiiki-3d.com</a>
                </p>
              </div>
            </div>
          </>
        ),
      },
      { 
        titulo: 'Cómo se hace cada guía', 
        cuerpo: /* existing content */ 
      },
      { 
        titulo: 'Las guías publicadas', 
        cuerpo: /* existing content */ 
      },
    ],
  }
  ```
- **Why**: E-E-A-T requires real identity; photo + printer + validation link = trust signals
- **Dependencies**: Step 2; user must provide `/public/autor/foto.jpg`
- **Risk**: Low — content replacement

#### 10. Add "Casos reales" section to Homepage (`src/components/Inicio.tsx`)
- **File**: `src/components/Inicio.tsx`
- **Action**: After `<section className="inicio-preguntas">`, add new section:
  ```tsx
  <section className="inicio-casos-reales" aria-labelledby="inicio-casos-titulo">
    <h2 id="inicio-casos-titulo"><span className="plano-numero" aria-hidden="true">06 ·</span>Casos reales</h2>
    <p className="inicio-casos-intro">
      Usuarios subieron su G-code, el analizador detectó el problema y la impresión salió así.
      Cada caso enlaza a la validación completa con fotos y metadatos.
    </p>
    <ul className="inicio-casos-lista">
      {casosReales.slice(0, 3).map((caso) => (
        <li key={caso.id} className="inicio-caso">
          <div className="inicio-caso-flujo">
            <span className="inicio-caso-paso">G-code subido</span>
            <span className="inicio-caso-flecha" aria-hidden="true">→</span>
            <span className="inicio-caso-paso">Analizador detectó <strong>{caso.analisis.guiasSugeridas[0]?.replace(/-/g, ' ')}</strong></span>
            <span className="inicio-caso-flecha" aria-hidden="true">→</span>
            <span className="inicio-caso-paso">{caso.resultado.exito ? '✓ Impresión correcta' : '✗ Fallo documentado'}</span>
          </div>
          <p className="inicio-caso-detalle">
            {caso.entrada.material} · {caso.metadata.impresora} · {caso.metadata.filamento.marca} {caso.metadata.filamento.modelo}
          </p>
          <Link to="/validacion/" className="btn-ghost inicio-caso-ver">Ver caso completo</Link>
        </li>
      ))}
    </ul>
    <Link className="inicio-casos-enlace" to="/validacion/">
      Ver todos los {casosReales.length} casos documentados →
    </Link>
  </section>
  ```
- Load `casosReales` from `fixture.ts` (SSR: top 3; client: all if needed)
- **Why**: Homepage is highest traffic; concrete examples beat abstract claims
- **Dependencies**: Step 2
- **Risk**: Low — additive section, follows existing patterns

---

### Phase 4: Verification & Quality Gates

#### 11. Create `scripts/verify/validacion.mjs`
- **File**: `scripts/verify/validacion.mjs`
- **Action**: Verification script that:
  - Loads `public/validacion/evidencia.json`
  - Validates against Zod schema (reuse from `fixture.ts`)
  - Checks:
    - All `casosReales` have required fields (entrada, analisis, resultado, metadata)
    - All `fotoUrls` reference existing files in `public/validacion/fotos/`
    - `matriz` entries have non-zero counts
    - `resumen` totals match actual array lengths
    - `impresoras.slug` values exist in `src/content/maquinas/catalogo.ts`
    - `filamentos.familia` values are valid
    - No fabricated placeholder data (detect "TODO", "ejemplo", "placeholder", empty strings in required fields)
  - Exits with code 1 on failure
- **Why**: Enforces evidence quality at build time; prevents empty/placeholder deployments
- **Dependencies**: Steps 1-3
- **Risk**: Low — standard verification pattern

#### 12. Add `verify:validacion` to `package.json` scripts
- **File**: `package.json`
- **Action**: Add `"verify:validacion": "node --experimental-strip-types scripts/verify/validacion.mjs"`
- **Why**: Integrates with existing `npm run verify:dist` / CI pipeline
- **Dependencies**: Step 11
- **Risk**: Low

#### 13. Update `verify:dist` to include `verify:validacion`
- **File**: `package.json`
- **Action**: Change `verify:dist` to:
  ```json
  "verify:dist": "npm run verify:enlaces && npm run verify:seo && npm run verify:wiki && npm run verify:redirecciones && npm run verify:validacion"
  ```
- **Why**: New page must pass all dist verifications
- **Dependencies**: Step 12
- **Risk**: Low

---

### Phase 5: Assets & Polish

#### 14. Create placeholder photo structure
- **Directory**: `public/validacion/fotos/`
- **Action**: Create directory; add `.gitkeep` and README explaining naming convention (`caso-{id}-{descripcion}.jpg`, `prueba-{id}-{paso}.jpg`)
- **Why**: User drops real photos here; verification script checks existence
- **Dependencies**: Step 3
- **Risk**: Low

#### 15. Author photo
- **File**: `public/autor/foto.jpg`
- **Action**: User provides real photo (120x120px recommended, square)
- **Why**: Required for `/autor/` update (Step 9)
- **Dependencies**: Step 9
- **Risk**: Low — user action

#### 16. CSS for new components (if needed)
- **File**: `src/estilos/validacion.css` (new) or extend `src/index.css`
- **Action**: Add styles for:
  - `.validacion-matriz` table
  - `.caso-real` card
  - `.prueba-impresion` card
  - `.inicio-casos-reales` section
  - Photo grids
- Follow existing CSS variables (`--bg-panel`, `--border`, `--accent`, `--radio-*`, `--texto-*`)
- **Why**: Consistent visual language
- **Dependencies**: Step 5
- **Risk**: Low

---

## Verification Commands

| Command | Purpose |
|---------|---------|
| `npm run build` | Full build + static export (must pass) |
| `npm run lint` | ESLint (must pass) |
| `npm run verify:validacion` | Validates evidence JSON schema, file existence, data integrity |
| `npm run verify:dist` | Includes new `verify:validacion` + existing checks |
| `npm run verify:revision` | Content verification (unchanged) |
| `npm run verify:adsense-contenido` | Content quality for AdSense (unchanged) |
| `npm run verify:adsense-ui` | UI/privacy regression (unchanged) |

**All must pass before deploy.**

---

## User Action Items (Required — No Fabriacted Data)

The following **must be provided by the user** before the feature is complete. The codebase provides templates; the user fills real evidence.

| Item | Location | Description |
|------|----------|-------------|
| **Validation evidence JSON** | `public/validacion/evidencia.json` | Fill all arrays with real data: printers tested, filaments, real cases (user uploads → analyzer output → print outcome), confusion matrix numbers, test print protocols with photos |
| **Case photos** | `public/validacion/fotos/` | Real photos of test prints (before/after, tower floors, failure modes). Filenames must match `fotoUrls` in JSON |
| **Author photo** | `public/autor/foto.jpg` | Real photo of the author (square, ~120px) |
| **Author real name** | `src/routes/InfoRoute.tsx` (Step 9) | Replace `[Nombre real del autor]` in the autor page |
| **Author printer** | `src/routes/InfoRoute.tsx` (Step 9) | Replace `[Ej. Bambu Lab A1 / Prusa MK4S]` with actual printer owned |
| **Author experience** | `src/routes/InfoRoute.tsx` (Step 9) | Replace `[Años / contexto breve]` with real background |

**No placeholder data will be deployed.** The `verify:validacion` script fails on:
- Empty required strings
- "TODO", "ejemplo", "placeholder" in required fields
- Missing photo files referenced in JSON
- Mismatched totals in `resumen`

---

## Risks & Mitigations

| Risk | Severity | Mitigation |
|------|----------|------------|
| User doesn't provide real evidence | High | `verify:validacion` blocks deploy with clear error messages; template documents exactly what's needed |
| Photos too wide for reading column | Medium | CSS enforces `max-width: 100%`; verification could check image dimensions |
| Validation page too heavy for static export | Low | Data is JSON (few KB); photos loaded via `<img>` not inlined; follows `MaquinasRoute` pattern |
| Schema changes break existing JSON | Low | Zod schema versioned; breaking changes require user to update JSON (explicit, not silent) |
| AdSense still flags "low quality" | Medium | This is **evidence infrastructure**; content quality depends on user's real data. Plan delivers the *structure* to show evidence. |

---

## Success Criteria

- [ ] `npm run build` passes (includes static export of `/validacion/`)
- [ ] `npm run lint` passes
- [ ] `npm run verify:validacion` passes with user's real data
- [ ] `npm run verify:dist` passes (includes new verification)
- [ ] `/validacion/` renders in static export (check `dist/validacion/index.html`)
- [ ] `/acerca-de/` shows "Probado en N impresoras, M filamentos, K casos reales" with live numbers
- [ ] `/autor/` shows real name, photo, printer, validation link, Instagram link
- [ ] Homepage shows "Casos reales" section with 2-3 concrete examples linking to `/validacion/`
- [ ] No fabricated data in deployed site (verified by `verify:validacion`)
- [ ] AdSense ads remain OFF (current state preserved)

---

## File List Summary

### New Files
```
src/content/validacion/tipos.ts
src/content/validacion/fixture.ts
src/routes/ValidacionRoute.tsx
public/validacion/evidencia.json
public/schemas/validacion.json
public/validacion/fotos/.gitkeep
public/autor/foto.jpg (user-provided)
scripts/verify/validacion.mjs
src/estilos/validacion.css (if needed)
```

### Modified Files
```
src/lib/seo.ts
src/lib/static-pages.tsx
src/routes/InfoRoute.tsx
src/components/Inicio.tsx
package.json
```

---

## Implementation Order

1. **Types & fixture loader** (Steps 1-2) — Foundation
2. **Template JSON** (Step 3) — User starts filling immediately
3. **Route component** (Step 5) — Core feature
4. **Static export registration** (Steps 6-7) — Makes it deployable
5. **Page updates** (Steps 8-10) — Cross-linking evidence
6. **Verification script** (Steps 11-13) — Quality gate
7. **Assets & polish** (Steps 14-16) — Visual completeness

Each step is independently verifiable. The user can fill `evidencia.json` in parallel after Step 3.
