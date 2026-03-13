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

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const route = useRoute();
const router = useRouter();

const displayBreadcrumbs = computed<BreadcrumbItem[]>(() => {
  const matched = route.matched.filter(record => record.name !== 'TeacherHome');
  const result: BreadcrumbItem[] = [];

  if (matched.length === 1) {
    result.push({
      name: matched[0]?.meta?.title as string,
      path: matched[0]?.path,
      clickable: false,
      isMainPath: true,
    });

    return result;
  }

  return route.matched
    .filter(record => record.name !== 'TeacherHome')
    .map((record, index) => {
      return {
        name: record.meta?.title as string,
        path: record.path,
        clickable: index !== matched.length - 1,
        isMainPath: true,
      };
    });
});

function onBreadcrumbClick(item: BreadcrumbItem) {
  console.log(item);
  if (!item.clickable) {
    return;
  }

  router.push({ path: item.path });
}

onMounted(() => {
  console.log(displayBreadcrumbs.value);
});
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
