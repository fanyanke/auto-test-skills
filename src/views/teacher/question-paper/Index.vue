<template>
  <div class="question-paper-layout p-4 flex-1">
    <AdminViewIframeLayout />
  </div>
</template>
<script setup lang="ts">
import AdminViewIframeLayout from '@/components/common/admin-view-iframe/Index.vue';

const props = defineProps<{}>();

const emit = defineEmits<{}>();

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
