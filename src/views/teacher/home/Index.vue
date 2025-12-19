<template>
  <div class="teacher-home-layout">
    教学管理首页
    <RouterView />
  </div>
</template>
<script setup lang="ts">
const props = defineProps<{}>();

const emit = defineEmits<{}>();

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
