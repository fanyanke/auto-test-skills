<template>
  <div
    class="flex flex-col default-layout"
    :class="{
      'is-login-page': isLoginPage,
      'is-home-page': isHomePage,
      'is-theme-top-bg-img': !!ThemeTopBg,
      'is-teacher-page': isTeacherRoute,
      'min-h-screen': isHomePage,
      'h-full': !isHomePage,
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
          :key="`${item.path}-${index}`"
          :to="item.path && index !== breadcrumbItems.length - 1 ? item.path : undefined"
          @click="handleBreadcrumbClick(item, index)"
        >
          {{ item.title }}
        </ElBreadcrumbItem>
      </ElBreadcrumb>
    </div>

    <ElMain
      class="layout-main !p-0 !flex-1 !flex flex-col overflow-hidden"
      :class="{ '!pb-4': !isHomePage }"
    >
      <RouterView v-slot="{ Component, route }">
        <Transition name="fade" mode="out-in">
          <component
            :is="Component"
            :key="route.matched[0]?.path || route.path"
            @iframe-route-change="handleIframeRouteChange"
          />
        </Transition>
      </RouterView>
    </ElMain>

    <template v-if="isHomePage">
      <FooterLayout />
    </template>
  </div>

  <SelectEnterClassDialog />

  <ActiveCodeDialog
    v-if="!isLoginPage"
    v-model:visible="activeCodeDialogVisible"
    @confirm="handleActivationConfirm"
  />

  <!-- 未激活取消后的悬浮按钮 -->
  <div
    v-if="pendingClassInfo && !isLoginPage && isStudent()"
    class="pending-class-float"
    @click="handleFloatButtonClick"
  >
    有课堂待进入
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import type { ElBreadcrumb } from 'element-plus';
import HeaderLayout from '@/components/common/header/Index.vue';
import FooterLayout from '@/components/common/footer/Index.vue';
import SelectEnterClassDialog from '@/components/common/select-enter-class-dialog/Index.vue';
import ActiveCodeDialog from '@/components/common/active-code-dialog/Index.vue';

import useRouteStore from '@/stores/route';
import { useLayoutStore } from '@/stores/layout';
import { useDepartmentStore } from '@/stores/department';
import { useListStore } from '@/stores/list';
import { viewIframeMeta } from '@/utils/StaticData';
import { getPendingClassInfo, clearPendingClassInfo, showActivationPrompt } from '@/utils/user';
import { isStudent } from '@/utils';
import useUserStore from '@/stores/user';
import { ClassUtil } from '@/utils/ClassUtil';
import { imService } from '@/utils/IM/IMService';
import ExamCenterBgImg from '@/assets/images/exam-center/模拟考试bg.png';
import TrainingCenterBgImg from '@/assets/images/training-center/训练中心bg.png';
import QuestionTrainingBgImg from '@/assets/images/question-training/题库训练bg.png';
import UserCenterBgImg from '@/assets/images/user/个人中心bg.png';
import CourseBgImg from '@/assets/images/course/课程bg.png';
import AiToolsBgImg from '@/assets/images/ai-tools/AI工具bg.png';

const route = useRoute();

const routeStore = useRouteStore();
const layoutStore = useLayoutStore();
const departmentStore = useDepartmentStore();
const listStore = useListStore();

const { activeCodeDialogVisible, pendingClassInfo } = storeToRefs(layoutStore);

const { isLoginPage, isHomePage, isTeacherRoute, isInternalRoute } = storeToRefs(routeStore);

// 存储来自 iframe 的面包屑数据
const iframeBreadcrumbs = ref<BreadcrumbItem[]>([]);

/**
 * 根据 subjectModule 获取 AI 工具标题
 */
function getAiToolTitleByModule(module: string | undefined): string | undefined {
  if (!module) return undefined;
  const tool = listStore.aiToolsList.find(item => item.subjectModule === module);
  return tool?.title;
}

const ThemeTopBgMap = {
  AITools: AiToolsBgImg,
  ExamCenter: ExamCenterBgImg,
  TrainingCenter: TrainingCenterBgImg,
  QuestionBankTraining: QuestionTrainingBgImg,
  User: UserCenterBgImg,
  Course: CourseBgImg,
  CourseDetail: CourseBgImg,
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
  const filteredMatched = route.matched.filter((r) => {
    // 过滤掉没有 name 的路由和首页
    return r.name && r.name !== 'Home';
  });

  const extraItems = routeStore.extraBreadcrumbs;

  filteredMatched.forEach((matched, index) => {
    // 特殊处理 ViewIframe 路由 - 从 query 参数动态获取标题
    if (matched.name === 'ViewIframe' && route.query.name) {
      const dynamicTitle = viewIframeMeta[route.query.name as keyof typeof viewIframeMeta];
      if (dynamicTitle) {
        const itemPath = matched.path;

        items.push({
          title: dynamicTitle,
          path:
            iframeBreadcrumbs.value.length > 0
              ? itemPath
              : index === filteredMatched.length - 1
                ? undefined
                : itemPath,
        });
        return;
      }
    }

    // 特殊处理 AiToolViewIframe 路由 - 从 AI 工具列表获取标题
    if (matched.name === 'AiToolViewIframe') {
      const toolTitle = getAiToolTitleByModule(route.query.url as string);
      if (toolTitle) {
        items.push({
          title: toolTitle,
          path: index === filteredMatched.length - 1 ? undefined : matched.path,
        });
        return;
      }
    }

    // 注入额外面包屑到倒数第二个和最后一个之间
    if (
      extraItems.length > 0 &&
      index === filteredMatched.length - 1 &&
      filteredMatched.length > 1
    ) {
      extraItems.forEach((extra) => {
        items.push({
          title: extra.name,
          path: extra.path,
        });
      });
    }

    // 获取路由的标题
    const title = matched.meta?.title as string;
    if (title) {
      const itemPath = matched.path;

      items.push({
        title,
        path:
          iframeBreadcrumbs.value.length > 0
            ? itemPath
            : index === filteredMatched.length - 1
              ? undefined
              : itemPath,
      });
    }
  });
  if (iframeBreadcrumbs.value.length > 0) {
    items.push(...iframeBreadcrumbs.value);
  }
  return items;
});

// 处理来自 iframe 的路由变化
const handleIframeRouteChange = (breadcrumbs: BreadcrumbItem[]) => {
  iframeBreadcrumbs.value = breadcrumbs;
};

// 处理面包屑点击事件
const handleBreadcrumbClick = (item: BreadcrumbItem, index: number) => {
  if (item.title == '题库训练' && item.path) {
    iframeBreadcrumbs.value = [];
    const iframeTraining: HTMLIFrameElement | null = document.querySelector(
      '.question-bank-training-layout iframe',
    );
    if (iframeTraining && iframeTraining.contentWindow) {
      iframeTraining.contentWindow.postMessage(
        {
          type: 'IFRAME_ROUTE_JUMP',
          data: {
            breadcrumbs: '/web/repo',
          },
        },
        window.location.origin,
      );
    }
  }
};

// 监听来自 iframe 的消息
const handleMessage = (event: MessageEvent) => {
  if (event.origin !== window.location.origin) {
    return;
  }
  const { type, data } = event.data;
  if (type === 'IFRAME_ROUTE_CHANGE') {
    iframeBreadcrumbs.value = data.breadcrumbs || [];
  }
};

/**
 * 激活码激活成功回调
 * 比较激活的等级与正在上课的课堂等级，相同则跳转课堂
 */
const handleActivationConfirm = async () => {
  const pendingClass = getPendingClassInfo();
  const userStore = useUserStore();

  // 标记激活成功
  layoutStore.activationSuccess = true;

  try {
    // 有待处理课堂时，解析课堂等级并与已激活等级比较
    if (pendingClass) {
      const classInfo = JSON.parse(pendingClass.introduction || '{}');
      const grade = classInfo.grade || '';
      // 线上课程不触发进入课堂逻辑
      if (
        grade &&
        userStore.activatedGradeTitles.includes(grade) &&
        !ClassUtil.isOnlineCourseClass(pendingClass)
      ) {
        ClassUtil.enterClassByGroupInfo(pendingClass);
      }
      return;
    }

    // 无待处理课堂时（如从课程管理页激活），主动查询当前授课群组
    if (imService.chat && isStudent()) {
      const groupList = await imService.chat.getGroupList();
      const groups = groupList?.data?.groupList || [];
      if (groups.length === 0) return;

      const res = await imService.chat.getGroupProfile({ groupID: groups[0].groupID });
      const groupInfo = res?.data?.group;
      if (!groupInfo) return;

      const classInfo = JSON.parse(groupInfo.introduction || '{}');
      const grade = classInfo.grade || '';
      // 线上课程不触发进入课堂逻辑
      if (
        grade &&
        userStore.activatedGradeTitles.includes(grade) &&
        !ClassUtil.isOnlineCourseClass(groupInfo)
      ) {
        ClassUtil.enterClassByGroupInfo(groupInfo);
      }
    }
  } catch (e) {
    console.error('[DefaultLayout] 激活后跳转课堂失败:', e);
  } finally {
    clearPendingClassInfo();
  }
};

/**
 * 悬浮按钮点击：再次唤起激活提示弹窗
 */
const handleFloatButtonClick = () => {
  const pendingClass = getPendingClassInfo();
  if (!pendingClass) return;
  showActivationPrompt(pendingClass);
};

const routeNameWatch = watch(
  () => route.name,
  (_newName, oldName) => {
    if (route.name === 'Login') {
      isLoginPage.value = true;
    } else {
      // 从登录页跳转至其他页面时加载课程等级数据
      if (oldName === 'Login') {
        departmentStore.getCourseFileList();
      }
      isLoginPage.value = false;
    }
    if (route.name === 'Home') {
      isHomePage.value = true;
    } else {
      isHomePage.value = false;
    }
    iframeBreadcrumbs.value = [];
  },
  {
    immediate: true,
  },
);

onMounted(() => {
  window.addEventListener('message', handleMessage);
});

onUnmounted(() => {
  routeNameWatch();
  window.removeEventListener('message', handleMessage);
});
</script>

<style scoped lang="scss">
.default-layout {
  background-color: var(--bg-pageBg);
  background-repeat: no-repeat;
}

.default-layout.is-login-page {
  background-image: url('@/assets/images/login/登录页面bg.png');
  background-size: 100% 100%;
}

.default-layout.is-home-page {
  background-image: url('@/assets/images/home/banner.png');
  background-size: 100% 800px;
  background-position: top center;
  // background-attachment: scroll; /* 背景图跟随页面滚动 */
}

.default-layout.is-theme-top-bg-img {
  background-size: 100% 272px;
}

.default-layout.is-teacher-page {
  background-image: url('@/assets/images/teacher/bg.png');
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

// 未激活取消后的悬浮按钮
.pending-class-float {
  position: fixed;
  left: 20px;
  bottom: 20px;
  padding: 10px 20px;
  background-color: var(--el-color-primary);
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  z-index: 999;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--el-color-primary-light-3);
  }
}
</style>
