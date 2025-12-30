<template>
  <div v-if="displayBreadcrumbs.length > 0" class="iframe-breadcrumb flex items-center gap-2 pb-3">
    <template v-for="(item, index) in displayBreadcrumbs" :key="index">
      <!-- 面包屑项 -->
      <span
        :class="['breadcrumb-item', item.clickable ? 'clickable' : 'disabled']"
        @click="onBreadcrumbClick(item)"
      >
        {{ item.name }}
      </span>

      <!-- 分隔符 -->
      <span v-if="index < displayBreadcrumbs.length - 1" class="separator">/</span>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useMenuStore } from '@/stores';
import type { BreadcrumbItem } from '@/types/breadcrumb';
import { useIframeBreadcrumb } from '@/composables/useIframeBreadcrumb';

const router = useRouter();
const menuStore = useMenuStore();

/**
 * 组件属性定义
 */
interface Props {
  /**
   * iframe 元素的 ref 引用
   * 必须传入以便与子项目通信
   */
  iframeRef: HTMLIFrameElement | null;

  /**
   * 可选，允许的源白名单
   * 用于验证消息来源，提高安全性
   * @example ['http://localhost:8080', 'https://child.example.com']
   */
  allowedOrigins?: string[];

  /**
   * 可选，默认面包屑数据
   * 在 iframe 未加载完毕或未接收到子项目消息时显示
   * @example [{ name: '题库管理', path: '/admin/repo', clickable: false }]
   */
  defaultBreadcrumbs?: BreadcrumbItem[];
}

const props = defineProps<Props>();

/**
 * 组件事件定义
 */
interface Emits {
  /**
   * 面包屑点击事件
   * 当用户点击可点击的面包屑项时触发
   * @param item - 被点击的面包屑项
   */
  (e: 'breadcrumb-click', item: BreadcrumbItem): void;
}

const emit = defineEmits<Emits>();

/**
 * 使用 iframe 面包屑通信 composable
 */
const { breadcrumbs, handleBreadcrumbClick } = useIframeBreadcrumb(
  toRef(() => props.iframeRef),
  props.allowedOrigins,
);

/**
 * 显示的面包屑数据
 * 优先显示从子项目接收到的面包屑，如果没有则显示默认面包屑
 */
const displayBreadcrumbs = computed(() => {
  return breadcrumbs.value.length > 0 ? breadcrumbs.value : props.defaultBreadcrumbs || [];
});

/**
 * 监听reloadSignal变化，触发面包屑点击事件
 */
watch(
  () => menuStore.reloadSignal,
  () => {
    onBreadcrumbClick(displayBreadcrumbs.value[0]!);
  },
);

/**
 * 处理面包屑点击
 * @param item - 被点击的面包屑项
 */
function onBreadcrumbClick(item: BreadcrumbItem) {
  if (item.isMainPath) {
    router.push({ path: item.path });
    return;
  }

  // 触发点击事件，供父组件使用
  emit('breadcrumb-click', item);

  // 执行默认的点击处理（向子项目发送导航消息）
  handleBreadcrumbClick(item);
}
</script>

<style scoped lang="scss">
.iframe-breadcrumb {
  border-radius: 8px;

  .breadcrumb-item {
    font-size: 14px;
    transition: color 0.3s ease;

    // 可点击状态
    &.clickable {
      color: var(--el-color-primary);
      cursor: pointer;

      &:hover {
        color: var(--el-color-primary-dark-2);
        text-decoration: underline;
      }
    }

    // 禁用状态（当前页面）
    &.disabled {
      color: var(--text-200);
      cursor: default;
    }
  }

  .separator {
    color: var(--text-200);
    user-select: none;
    font-size: 14px;
  }
}
</style>
