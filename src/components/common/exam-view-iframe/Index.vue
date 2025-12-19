<template>
  <div class="exam-view-iframe-layout main-center-layout flex flex-col overflow-hidden">
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="loading = false"
      class="exam-view-iframe size-full flex-1"
    >
    </iframe>

    <!-- 全局 LoadingIframe 组件 -->
    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
const isDev = import.meta.env.MODE === 'development';

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const loading = ref(true);
const iframeRef = useTemplateRef('iframeRef');

const iframeUrl = computed(() => {
  return isDev ? '/exam/web/repo' : 'https://examination.epubedu.com/web/repo';
});
</script>
<style scoped lang="scss"></style>
