/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AES_KEY: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_BASE_API: string;
  readonly VITE_APP_PORT: string;
  readonly VITE_THEME?: string;
  readonly VITE_AIQP_BASE_URL: string;
  readonly VITE_TKGL_BASE_URL_DEV: string;
  readonly VITE_TKXL_BASE_URL: string;
  readonly VITE_TKXL_BASE_URL_DEV: string;
  readonly VITE_TKGL_BASE_URL: string;
  readonly VITE_TKGL_BASE_URL_DEV: string;
  readonly VITE_STGL_BASE_URL: string;
  readonly VITE_STGL_BASE_URL_DEV: string;
  readonly VITE_SJGL_BASE_URL: string;
  readonly VITE_SJGL_BASE_URL_DEV: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_BASE_API: string;
  readonly VITE_APP_PORT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
