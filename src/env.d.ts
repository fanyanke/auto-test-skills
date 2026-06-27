/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AES_KEY: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_BASE_API: string;
  readonly VITE_APP_PORT: string;
  readonly VITE_THEME?: string;
  readonly VITE_AIQP_BASE_URL: string;
  readonly VITE_APP_BASE_PATH: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

/** JSBridge - Android WebView 原生设备环境接口 */
interface NativeWebViewEnv {
  isTablet(): boolean;
  getDeviceInfo(): string;
  getWebViewPackageName(): string;
  getWebViewVersion(): string;
}

/** JSBridge - 平台控制接口 */
interface ZqzzBridge {
  getAvailablePlatforms(): string;
  getCurrentPlatform(): string;
  switchPlatform(key: string): void;
}

interface Window {
  NativeWebViewEnv?: NativeWebViewEnv;
  zqzz?: ZqzzBridge;
}

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_BASE_API: string;
  readonly VITE_APP_PORT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
