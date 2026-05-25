<template>
  <div class="flex flex-col flex-1 p-4 experimental-form-layout">
    <IframeBreadcrumb :iframe-ref="iframeRef" :default-breadcrumbs="defaultBreadcrumbs" />

    <div class="flex-1">
      <AdminViewIframeLayout ref="adminIframeRef" />
    </div>
  </div>
</template>
<script setup lang="ts">
import AdminViewIframeLayout from '@/components/common/admin-view-iframe/Index.vue';
import IframeBreadcrumb from '@/components/common/iframe-breadcrumb/Index.vue';

defineOptions({
  name: 'ExperimentalForm',
});

/**
 * 默认面包屑数据，iframe 未加载时显示
 */
const defaultBreadcrumbs = [
  {
    name: '实验任务单',
    clickable: false,
  },
];

const adminIframeRef = ref<InstanceType<typeof AdminViewIframeLayout> | null>(null);

/**
 * 获取 iframe 元素引用，供面包屑组件使用
 */
const iframeRef = computed(() => {
  return (adminIframeRef.value as any)?.iframeRef || null;
});

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
