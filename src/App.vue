<template>
  <DefaultLayout />
</template>

<script setup lang="ts">
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import { useImStore } from './stores/imStore';

const imStore = useImStore();

// 页面加载时自动重连
onMounted(() => {
  imStore.autoLogin();
});
</script>

<style></style>
