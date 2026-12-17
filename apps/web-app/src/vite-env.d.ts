/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Development only: loopback HTTP origin of the local API, e.g. http://localhost:8080.
  readonly VITE_API_ORIGIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
