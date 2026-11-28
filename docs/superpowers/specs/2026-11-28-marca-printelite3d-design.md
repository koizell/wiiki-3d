# Design: marca PrintElite3D sin cambiar la firma

**Intent:** reforzar autoría y marca para la revisión de AdSense sin revertir la decisión previa de no exponer el nombre personal en cada ficha.

**Decisión aprobada por el propietario:** `wiiki-3d` sigue siendo la firma (`AUTOR.nombre` no cambia). `PrintElite3D` aparece sólo como marca en las páginas de autor y contacto, junto al enlace a `https://www.instagram.com/printelite3d/` (verificado HTTP 200).

**Approaches considerados:**
1. Cambiar `AUTOR.nombre` a `PrintElite3D` — descartado: revierte una decisión explícita anterior del propietario y expondría la marca como firma de cada guía.
2. (Elegido) Mantener `wiiki-3d` como firma y añadir la marca + Instagram en `/autor/` y `/contacto/` — coste mínimo, sin tocar el JSON-LD ni las guías.
3. No publicar nada — descartado: el propietario pidió expresamente añadir la marca y su Instagram.

**Constraints:** no tocar `wiki/raw/`, no cambiar el correo `contacto@wiiki-3d.com`, no añadir datos personales nuevos, enlaces externos con `target="_blank"` y `rel="noopener noreferrer"`, sin commit/push sin autorización explícita.

**Queda al implementador:** redacción concreta de los dos párrafos y verificación con lint/build/checks de contenido.
