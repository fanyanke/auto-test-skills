<template>
  <div class="default-layout size-full flex flex-col">
    <HeaderLayout />

    <ElMain class="layout-main !p-0">
      <router-view />
    </ElMain>
  </div>
</template>

<script setup lang="ts">
import HeaderLayout from '@/components/common/header/Index.vue';
</script>

<style scoped lang="scss">
.default-layout {
  background-image: url('@/assets/images/login/登录页面bg.png');
  background-size: 100% 100%;
}
</style>
