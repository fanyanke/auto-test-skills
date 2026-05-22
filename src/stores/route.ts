import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';
import router from '@/router';
import type { BreadcrumbItem } from '@/types/breadcrumb';

const useRouteStore = defineStore(
  StoreConst.PREFIX + 'route',
  () => {
    const isLoginPage = ref(false);
    const isHomePage = ref(false);

    const isTeacherRoute = computed(() => {
      const roles = router.currentRoute.value.meta?.roles as string[] | undefined;
      return roles?.includes('teacher') || roles?.includes('admin');
    });

    const isInternalRoute = computed(() => {
      return (router.currentRoute.value.meta?.internal as boolean) || false;
    });

    const extraBreadcrumbs = ref<BreadcrumbItem[]>([]);

    function setExtraBreadcrumbs(items: BreadcrumbItem[]) {
      extraBreadcrumbs.value = items;
    }

    function clearExtraBreadcrumbs() {
      extraBreadcrumbs.value = [];
    }

    return {
      isLoginPage,
      isHomePage,
      isTeacherRoute,
      isInternalRoute,
      extraBreadcrumbs,
      setExtraBreadcrumbs,
      clearExtraBreadcrumbs,
    };
  },
  {},
);

export default useRouteStore;
