<template>
  <div class="flex flex-col flex-1 p-4 mall-query-layout">
    <IframeBreadcrumb :iframe-ref="iframeRef" :default-breadcrumbs="defaultBreadcrumbs" />

    <div class="flex-1">
      <AdminViewIframeLayout ref="adminIframeRef" />
    </div>
  </div>
</template>
<script setup lang="ts">
import AdminViewIframeLayout from '@/components/common/admin-view-iframe/Index.vue';
import IframeBreadcrumb from '@/components/common/iframe-breadcrumb/Index.vue';

const adminIframeRef = ref<InstanceType<typeof AdminViewIframeLayout> | null>(null);

/**
 * 默认面包屑数据
 * 在 iframe 未加载或未接收到子项目消息时显示
 */
const defaultBreadcrumbs = [
  {
    name: '激活码查询',
    clickable: false,
  },
];

/**
 * 获取 iframe 元素引用
 * 通过访问子组件暴露的 iframeRef
 */
const iframeRef = computed(() => {
  return (adminIframeRef.value as any)?.iframeRef || null;
});
</script>
<style scoped lang="scss"></style>
