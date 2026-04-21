import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';

const pinia = createPinia();

pinia.use(piniaPluginPersistedstate);

export default pinia;

// 统一导出所有 store
export * from './user';
export * from './app';
export * from './level';
export * from './menu';
export * from './department';
export * from './course';
export * from './imStore';
export * from './layout';
export { default as useSchoolSwitchStore } from './schoolSwitch';
