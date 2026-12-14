import { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import type { SavedCalculation } from '../../lib/coste-pro/tipos';
import { guardarCalculos, generarIdCalculo, getCalculosGuardados } from '../../lib/coste-pro/almacenamiento';

export interface SaveCalculationProps {
  /** Datos del cálculo actual; sin ellos el botón queda deshabilitado */
  currentData?: SavedCalculation['datos'];
  /** Se llama con el cálculo recién guardado */
  onSave?: (calc: SavedCalculation) => void;
  /** Texto del botón */
  saveButtonText?: string;
  /** Deshabilitado */
  disabled?: boolean;
}

/**
 * Botón «Guardar cálculo» y la ventana para ponerle nombre, etiquetas y notas.
 *
 * Guarda una copia en `localStorage` con la versión 1 de su historial. Volver a
 * ese cálculo, duplicarlo o restaurar una versión es cosa del historial
 * (`HistoryList`), no de aquí.
 */
export function SaveCalculation({
  currentData,
  onSave,
  saveButtonText = 'Guardar cálculo',
  disabled = false,
}: SaveCalculationProps) {
  const [showModal, setShowModal] = useState(false);
  const [nombre, setNombre] = useState('');
  const [tags, setTags] = useState('');
  const [notas, setNotas] = useState('');

  const cerrar = () => {
    setShowModal(false);
    setNombre('');
    setTags('');
    setNotas('');
  };

  const abrir = () => {
    setShowModal(true);
    setNombre(`Cálculo ${new Date().toLocaleDateString('es-ES')}`);
  };

  const handleSave = () => {
    if (!currentData || !nombre.trim()) return;

    const ahora = new Date().toISOString();
    const nuevo: SavedCalculation = {
      id: generarIdCalculo(),
      nombre: nombre.trim(),
      fecha: ahora,
      datos: currentData,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      notas: notas.trim() || undefined,
      version: 1,
      versionHistory: [{
        version: 1,
        fecha: ahora,
        cambios: 'Creado',
        datosAnteriores: currentData,
      }],
    };

    guardarCalculos([nuevo, ...getCalculosGuardados()]);
    onSave?.(nuevo);
    cerrar();
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>}
        onClick={abrir}
        disabled={!currentData || disabled}
      >
        {saveButtonText}
      </Button>

      {showModal && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
            padding: 'var(--space-4)',
          }}
          onClick={cerrar}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Guardar cálculo"
            style={{
              background: 'var(--bg-1)', border: '1px solid var(--bg-3)', borderRadius: 'var(--r-lg)',
              padding: 'var(--space-6)', width: '100%', maxWidth: '480px',
              boxShadow: 'var(--shadow-2)', maxHeight: '90vh', overflow: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <h3 style={{ fontFamily: 'var(--font-ui)', fontWeight: 600, fontSize: 'var(--h2)', color: 'var(--txt-0)' }}>
                Guardar cálculo
              </h3>
              <button
                onClick={cerrar}
                aria-label="Cerrar"
                style={{ background: 'none', border: 'none', color: 'var(--txt-2)', cursor: 'pointer', padding: 'var(--space-1)', lineHeight: 1 }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <Input
                label="Nombre del cálculo"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Llavero PLA - Cliente A"
                required
                error={nombre.trim() ? undefined : 'El nombre es obligatorio'}
                size="md"
              />
              <Input
                label="Etiquetas (separadas por comas)"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Ej: cliente, urgente, PLA"
                size="md"
              />
              <Input
                label="Notas"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Observaciones, recordatorios…"
                size="md"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', marginTop: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--bg-3)' }}>
              <Button variant="ghost" onClick={cerrar}>
                Cancelar
              </Button>
              <Button variant="primary" onClick={handleSave} disabled={!nombre.trim() || !currentData}>
                Guardar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SaveCalculation;
