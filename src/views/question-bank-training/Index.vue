<template>
  <div class="question-bank-training-layout main-center-layout">
    <TrainingCenterIframeView></TrainingCenterIframeView>
  </div>
</template>
<script setup lang="ts">
import TrainingCenterIframeView from '@/components/common/training-center-iframe-view/Index.vue';
const props = defineProps<{}>();

const emit = defineEmits<{}>();

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
