<template>
  <div class="question-manage-layout p-4 flex-1 flex flex-col">
    <!-- 面包屑组件 -->
    <IframeBreadcrumb :iframe-ref="iframeRef" :default-breadcrumbs="defaultBreadcrumbs" />

    <!-- iframe 容器 -->
    <div class="flex-1">
      <AdminViewIframeLayout ref="adminIframeRef" />
    </div>
  </div>
</template>
<script setup lang="ts">
import AdminViewIframeLayout from '@/components/common/admin-view-iframe/Index.vue';
import IframeBreadcrumb from '@/components/common/iframe-breadcrumb/Index.vue';

const props = defineProps<{}>();

const emit = defineEmits<{}>();

/**
 * AdminViewIframeLayout 组件引用
 */
const adminIframeRef = ref<InstanceType<typeof AdminViewIframeLayout> | null>(null);

/**
 * 默认面包屑数据
 * 在 iframe 未加载或未接收到子项目消息时显示
 */
const defaultBreadcrumbs = [
  {
    path: '/',
    name: '首页',
    clickable: true,
    isMainPath: true,
  },
  {
    name: '题库管理',
    clickable: false,
  },
  {
    name: '题库管理',
    clickable: false,
  },
];

/**
 * 获取 iframe 元素引用
 * 通过访问子组件暴露的 iframeRef
 */
const iframeRef = computed(() => {
  // 注意：这需要 AdminViewIframeLayout 组件使用 defineExpose 暴露 iframeRef
  // 或者直接通过 $refs 访问
  return (adminIframeRef.value as any)?.iframeRef || null;
});

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
