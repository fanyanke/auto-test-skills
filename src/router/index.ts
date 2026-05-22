import { createRouter, createWebHistory } from 'vue-router';
import { routes } from './routes';
import { getUnifyToken, isTeacher, getUserLearnActiveState, isAdmin } from '@/utils';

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
  const token = getUnifyToken();

  // 检查是否需要登录，只有登录页不需要登录
  if (to.name !== 'Login') {
    if (!token) {
      // 未登录，跳转到登录页
      next({ name: 'Login' });
      return;
    }
  }
  // 如果是前往login页面，检查是否已经登录
  if (to.name === 'Login') {
    if (token) {
      // 已登录，跳转到首页
      next({ name: 'Home' });
      return;
    }
  }

  // 检查要前往的路由是否为教师专属路由
  if ((to.meta.roles as string[])?.includes('teacher')) {
    // 检查当前用户身份
    if (!isTeacher() && !isAdmin()) {
      // 如果不是教师或管理员，跳转到首页
      next({ name: 'Home' });
      return;
    }

    // 检查是否为管理员专属路由
    if ((to.meta.roles as string[])?.includes('admin') && !isAdmin()) {
      next({ name: 'Home' });
      return;
    }

    // 检查用户是否激活
    if (!getUserLearnActiveState()) {
      // 如果未激活，跳转到首页
      next({ name: 'Home' });
      return;
    }

    // 检测要前往的页面是否为课件设置页
    const { name } = to;
    if (name === 'CoursewareSetting') {
      // 该路由只能从创建课程以及课程详情页面跳转，其他页面跳转到课程管理页面
      const { name: fromName } = _from;
      if (fromName !== 'CreateCourse' && fromName !== 'TeacherCourseDetail') {
        next({ name: 'CourseManage' });
        return;
      }
    }
  }

  next();
});

export default router;
