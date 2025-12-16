import { createRouter, createWebHistory } from 'vue-router';
import { routes } from './routes';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

// 全局前置守卫
router.beforeEach((to, _from, next) => {
  // 设置页面标题
  document.title = `${to.meta.title || ''} - ${import.meta.env.VITE_APP_TITLE}`;

  // 检查是否需要登录，只有登录页不需要登录
  if (to.name !== 'Login') {
    const token = localStorage.getItem('token');
    if (!token) {
      // 未登录，跳转到登录页
      next({ name: 'Login' });
      return;
    }
  }

  next();
});

export default router;
