<template>
  <div class="flex items-center gap-2 pb-3 teacher-route-breadcrumb-layout">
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
import { useRoute, useRouter } from 'vue-router';
import type { BreadcrumbItem } from '@/types/breadcrumb';
import useRouteStore from '@/stores/route';

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const route = useRoute();
const router = useRouter();
const routeStore = useRouteStore();

const displayBreadcrumbs = computed<BreadcrumbItem[]>(() => {
  const extraItems = routeStore.extraBreadcrumbs;
  const matched = route.matched.filter(
    (record) => record.name !== 'TeacherHome' && record.meta.breadcrumb !== false,
  );
  const result: BreadcrumbItem[] = [];

  const baseItems = matched.map((record, index) => {
    return {
      name: record.meta?.title as string,
      path: record.path,
      clickable: index !== matched.length - 1,
      isMainPath: true,
    };
  });

  if (baseItems.length > 1 && extraItems.length > 0) {
    // 注入额外面包屑到倒数第二个和最后一个之间
    const lastItem = baseItems.pop()!;
    // 确保注入的分组项是可点击的
    const injectedItems = extraItems.map((item: BreadcrumbItem) => ({ ...item, clickable: true }));
    result.push(...baseItems, ...injectedItems, { ...lastItem, clickable: false });
    return result;
  }

  return baseItems;
});

function onBreadcrumbClick(item: BreadcrumbItem) {
  if (!item.clickable) {
    return;
  }

  routeStore.clearExtraBreadcrumbs();
  router.push({ path: item.path, state: item.state });
}

onMounted(() => {});
</script>
<style scoped lang="scss">
.teacher-route-breadcrumb-layout {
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
