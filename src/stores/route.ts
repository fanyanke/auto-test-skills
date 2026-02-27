import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';
import router from '@/router';

const useRouteStore = defineStore(
  StoreConst.PREFIX + 'route',
  () => {
    const isLoginPage = ref(false);
    const isHomePage = ref(false);

    const isTeacherRoute = computed(() => {
      return (router.currentRoute.value.meta?.roles as string[])?.includes('teacher');
    });

    const isInternalRoute = computed(() => {
      return (router.currentRoute.value.meta?.internal as boolean) || false;
    });

    return {
      isLoginPage,
      isHomePage,
      isTeacherRoute,
      isInternalRoute,
    };
  },
  {},
);

export default useRouteStore;
