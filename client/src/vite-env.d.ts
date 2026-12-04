/// <reference types="vite/client" />

// Keep in sync with client/.env.example.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
