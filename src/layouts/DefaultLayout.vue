<template>
  <div
    class="default-layout min-h-screen flex flex-col"
    :class="{
      'is-login-page': isLoginPage,
      'is-home-page': isHomePage,
      'is-theme-top-bg-img': !!ThemeTopBg,
    }"
    :style="{
      'background-image': ThemeTopBg ? `url(${ThemeTopBg})` : '',
    }"
  >
    <HeaderLayout />

    <!-- 动态面包屑导航 -->
    <div
      v-if="!isLoginPage && !isHomePage && breadcrumbItems.length > 0 && !isTeacherRoute"
      class="breadcrumb-wrapper"
    >
      <ElBreadcrumb separator="/">
        <ElBreadcrumbItem
          v-for="(item, index) in breadcrumbItems"
          :key="item.path"
          :to="item.path && index !== breadcrumbItems.length - 1 ? item.path : undefined"
        >
          {{ item.title }}
        </ElBreadcrumbItem>
      </ElBreadcrumb>
    </div>

    <ElMain class="layout-main !p-0 !flex-1 !flex flex-col">
      <RouterView v-slot="{ Component, route }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" :key="route.matched[0]?.path || route.path" />
        </Transition>
      </RouterView>
    </ElMain>

    <template v-if="isHomePage">
      <FooterLayout />
    </template>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import type { ElBreadcrumb } from 'element-plus';
import HeaderLayout from '@/components/common/header/Index.vue';
import FooterLayout from '@/components/common/footer/Index.vue';
import useRouteStore from '@/stores/route';
import { viewIframeMeta } from '@/utils/StaticData';
import ExamCenterBgImg from '@/assets/images/exam-center/模拟考试bg.png';
import TrainingCenterBgImg from '@/assets/images/training-center/训练中心bg.png';
import QuestionTrainingBgImg from '@/assets/images/question-training/题库训练bg.png';
import UserCenterBgImg from '@/assets/images/user/个人中心bg.png';
import CourseBgImg from '@/assets/images/course/课程bg.png';
import AiToolsBgImg from '@/assets/images/ai-tools/AI工具bg.png';

const route = useRoute();

const routeStore = useRouteStore();

const { isLoginPage, isHomePage, isTeacherRoute } = storeToRefs(routeStore);

const ThemeTopBgMap = {
  AITools: AiToolsBgImg,
  ExamCenter: ExamCenterBgImg,
  TrainingCenter: TrainingCenterBgImg,
  QuestionBankTraining: QuestionTrainingBgImg,
  User: UserCenterBgImg,
  Course: CourseBgImg,
};

const ThemeTopBg = computed(() => {
  return ThemeTopBgMap[route.name as keyof typeof ThemeTopBgMap];
});

// 面包屑数据
interface BreadcrumbItem {
  title: string;
  path?: string;
}

const breadcrumbItems = computed<BreadcrumbItem[]>(() => {
  const items: BreadcrumbItem[] = [];

  // 总是添加首页作为第一项
  items.push({
    title: '首页',
    path: '/home',
  });

  // 遍历匹配的路由，构建完整的面包屑路径
  // route.matched 包含了从根路由到当前路由的所有匹配路由
  const filteredMatched = route.matched.filter(r => {
    // 过滤掉没有 name 的路由和首页
    return r.name && r.name !== 'Home';
  });

  filteredMatched.forEach((matched, index) => {
    // 特殊处理 ViewIframe 路由 - 从 query 参数动态获取标题
    if (matched.name === 'ViewIframe' && route.query.name) {
      const dynamicTitle = viewIframeMeta[route.query.name as keyof typeof viewIframeMeta];
      if (dynamicTitle) {
        items.push({
          title: dynamicTitle,
          path: index === filteredMatched.length - 1 ? undefined : matched.path,
        });
        return;
      }
    }

    // 获取路由的标题
    const title = matched.meta?.title as string;
    if (title) {
      items.push({
        title,
        // 最后一项（当前页）不需要路径，其他项需要
        path: index === filteredMatched.length - 1 ? undefined : matched.path,
      });
    }
  });

  return items;
});

const routeNameWatch = watch(
  () => route.name,
  () => {
    if (route.name === 'Login') {
      isLoginPage.value = true;
    } else {
      isLoginPage.value = false;
    }
    if (route.name === 'Home') {
      isHomePage.value = true;
    } else {
      isHomePage.value = false;
    }
  },
  {
    immediate: true,
  },
);

onUnmounted(() => {
  routeNameWatch();
});
</script>

<style scoped lang="scss">
.default-layout {
  background-color: var(--bg-pageBg);
}

.default-layout.is-login-page {
  background-image: url('@/assets/images/login/登录页面bg.png');
  background-size: 100% 100%;
}

.default-layout.is-home-page {
  background-image: url('@/assets/images/home/banner.png');
  background-size: 100% 800px;
  background-repeat: no-repeat;
  background-position: top center;
  // background-attachment: scroll; /* 背景图跟随页面滚动 */
}

.default-layout.is-theme-top-bg-img {
  background-repeat: no-repeat;
  background-size: 100% 272px;
}

.layout-main {
  .theme-top-bg-img {
    height: 272px;
  }
}

// 面包屑样式
.breadcrumb-wrapper {
  min-width: 1600px;
  padding: 20px 160px;
  padding-top: 38px;
  // position: sticky;
  // top: 76px;
  // z-index: 100;

  :deep(.el-breadcrumb) {
    font-size: 16px;

    .el-breadcrumb__item {
      .el-breadcrumb__inner {
        color: var(--el-color-primary);
        font-weight: 400;
        transition: color 0.2s ease;

        &:hover {
          color: var(--el-color-primary);
        }

        &.is-link {
          cursor: pointer;
          &:hover {
            // 添加下划线
            text-decoration: underline;
          }
        }
      }

      &:last-child {
        .el-breadcrumb__inner {
          color: var(--text-200);
          font-weight: 500;
        }
      }
    }

    .el-breadcrumb__separator {
      color: var(--text-200);
      margin: 0 8px;
    }
  }
}

// 路由切换过渡效果
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
