<template>
  <div class="question-bank-training-layout main-center-layout">
    <ExamViewIframe></ExamViewIframe>
  </div>
</template>
<script setup lang="ts">
import ExamViewIframe from '@/components/common/exam-view-iframe/Index.vue';
const props = defineProps<{}>();

const emit = defineEmits<{}>();

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
