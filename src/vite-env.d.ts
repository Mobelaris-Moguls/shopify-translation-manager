/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SHOPIFY_ACCESS_TOKEN: string;
  readonly VITE_SHOPIFY_STORE_DOMAIN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
