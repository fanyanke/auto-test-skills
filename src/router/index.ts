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

  // 角色权限检查
  const roles = (to.meta.roles as string[]) || [];
  const hasTeacher = roles.includes('teacher');
  const hasAdmin = roles.includes('admin');

  if (hasTeacher || hasAdmin) {
    // 非教师且非管理员 → 无权限
    if (!isTeacher() && !isAdmin()) {
      next({ name: 'Home' });
      return;
    }

    // 仅教师角色（无 admin）→ 管理员不可访问
    if (hasTeacher && !hasAdmin && isAdmin() && !isTeacher()) {
      next({ name: 'Home' });
      return;
    }

    // 仅管理员角色（无 teacher）→ 非管理员不可访问
    if (hasAdmin && !hasTeacher && !isAdmin()) {
      next({ name: 'Home' });
      return;
    }

    // 管理员跳过激活检查
    if (!isAdmin()) {
      // 检查用户是否激活
      if (!getUserLearnActiveState()) {
        next({ name: 'Home' });
        return;
      }

      // 检测要前往的页面是否为课件设置页
      const { name } = to;
      if (name === 'CoursewareSetting') {
        const { name: fromName } = _from;
        if (fromName !== 'CreateCourse' && fromName !== 'TeacherCourseDetail') {
          next({ name: 'CourseManage' });
          return;
        }
      }
    }
  }

  next();
});

export default router;
