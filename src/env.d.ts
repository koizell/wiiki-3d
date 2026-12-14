/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base del Worker de tasas de cambio, p. ej. https://wiiki-3d-worker.example.workers.dev */
  readonly VITE_TASAS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
