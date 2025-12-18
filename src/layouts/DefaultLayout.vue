<template>
  <div
    class="default-layout min-h-screen flex flex-col"
    :class="{
      'is-login-page': isLoginPage,
      'is-home-page': isHomePage,
      'is-theme-top-bg': !!ThemeTopBg,
    }"
    :style="{
      'background-image': ThemeTopBg ? `url(${ThemeTopBg})` : '',
    }"
  >
    <HeaderLayout />

    <ElMain class="layout-main !p-0 !flex-1 !flex flex-col">
      <!-- 动态面包屑导航 -->
      <div
        v-if="!isLoginPage && !isHomePage && breadcrumbItems.length > 0"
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

      <router-view v-slot="{ Component, route }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </router-view>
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
import AiToolsBgImg from '@/assets/images/route/模拟考试bg.png';

const route = useRoute();

const routeStore = useRouteStore();

const { isLoginPage, isHomePage } = storeToRefs(routeStore);

const ThemeTopBgMap = {
  AITools: AiToolsBgImg,
  TrainingCenter: AiToolsBgImg,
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

  // 添加当前页面（从路由 meta 中获取标题）
  if (route.meta?.title && route.name !== 'Home') {
    items.push({
      title: route.meta.title as string,
      path: route.path,
    });
  }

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

.default-layout.is-theme-top-bg {
  background-repeat: no-repeat;
  background-size: 100% 272px;
}

.layout-main {
  .theme-top-bg {
    height: 272px;
  }
}

// 面包屑样式
.breadcrumb-wrapper {
  min-width: 1200px;
  padding: 20px 360px;
  margin-top: 46px;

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
