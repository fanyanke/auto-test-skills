<template>
  <div class="teacher-home-layout flex h-full">
    <MenuLayout />
    <RouterView />
  </div>
</template>
<script setup lang="ts">
import MenuLayout from '@/components/common/teacher/menu/Index.vue';

onMounted(() => {});
</script>
<style scoped lang="scss">
.teacher-home-layout {
}
</style>
