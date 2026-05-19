<template>
  <div class="flex flex-col flex-1 p-4 marking-manage-layout">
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

const defaultBreadcrumbs = [
  {
    name: '阅卷管理',
    clickable: false,
  },
];

const iframeRef = computed(() => {
  return (adminIframeRef.value as any)?.iframeRef || null;
});
</script>
