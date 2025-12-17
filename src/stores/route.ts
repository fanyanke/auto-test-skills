import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';

const routeStore = defineStore(
  StoreConst.PREFIX + 'route',
  () => {
    const isLoginPage = ref(false);
    const isHomePage = ref(false);

    return {
      isLoginPage,
      isHomePage,
    };
  },
  {},
);

export default routeStore;
