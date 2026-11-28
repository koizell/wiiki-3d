# Marca PrintElite3D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** mostrar `PrintElite3D` como marca y enlazar su Instagram en `/autor/` y `/contacto/` sin cambiar la firma `wiiki-3d`.

**Architecture:** una constante `INSTAGRAM` en `src/routes/InfoRoute.tsx` y dos párrafos añadidos en las secciones `autor` y `contacto` de `PAGINAS`. No hay cambios en guías, datos ni configuración.

**Tech Stack:** TypeScript/React, Vite.

**Spec:** `docs/superpowers/specs/2026-11-28-marca-printelite3d-design.md`

## Global Constraints

- `AUTOR.nombre` sigue siendo `wiiki-3d`.
- URL exacta: `https://www.instagram.com/printelite3d/`.
- Enlaces externos: `target="_blank"` y `rel="noopener noreferrer"`.
- No tocar `wiki/raw/`, el correo de contacto ni la política de privacidad.
- Sin commit/push/publicación sin autorización explícita.

## Review Focus

- Que la firma siga siendo `wiiki-3d` en las guías y en `/autor/`.
- Que el enlace a Instagram apunte a la URL exacta y tenga `rel="noopener noreferrer"`.
- Que `/contacto/` y `/autor/` sigan teniendo el correo `contacto@wiiki-3d.com`.
- Que no aparezcan datos personales nuevos ni texto de relleno.
- Que el build y las comprobaciones de contenido sigan en verde.

---

### Task 1: Marca e Instagram en InfoRoute

**Files:**
- Modify: `src/routes/InfoRoute.tsx:62` (constante), `:152-159` (contacto), `:414-418` (autor)

- [ ] **Step 1:** añadir `const INSTAGRAM = 'https://www.instagram.com/printelite3d/';` junto a `const CONTACTO`.
- [ ] **Step 2:** en la sección `contacto`, añadir un párrafo con `PrintElite3D` y el enlace a Instagram.
- [ ] **Step 3:** en la sección `autor`, añadir un párrafo con la marca y el enlace a Instagram, manteniendo `AUTOR.nombre`.
- [ ] **Step 4:** verificar con `npm run lint`, `npm run build`, `npm run verify:contenido` y `git diff --check`.
- [ ] **Step 5:** comprobar en `dist/` que `/autor/` y `/contacto/` contienen `PrintElite3D` y la URL exacta, y que `/autor/` sigue diciendo `wiiki-3d`.

**Commit:** no incluido; requiere autorización explícita del propietario.
