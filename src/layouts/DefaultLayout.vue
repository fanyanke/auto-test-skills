<template>
  <div class="default-layout size-full flex flex-col">
    <HeaderLayout />

    <ElMain class="layout-main">
      <router-view />
    </ElMain>
  </div>
</template>

<script setup lang="ts">
import HeaderLayout from '@/components/common/header/Index.vue';
</script>

<style scoped lang="scss"></style>
