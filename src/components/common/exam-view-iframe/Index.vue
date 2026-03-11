<template>
  <div class="flex flex-col overflow-hidden exam-view-iframe-layout main-center-layout">
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="onLoad"
      class="flex-1 exam-view-iframe size-full"
    >
    </iframe>

    <!-- 全局 LoadingIframe 组件 -->
    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
import { useIframeLoading } from '@/composables/useIframeLoading';
import { useRoute } from 'vue-router';
import IFRAME_SRC from '@/config/iframe-src';

const isDev = import.meta.env.MODE === 'development';
const { query } = useRoute();
const props = defineProps<{}>();

const emit = defineEmits<{}>();

const { loading, onLoad } = useIframeLoading(1000);

const iframeRef = useTemplateRef('iframeRef');

const iframeUrl = computed(() => {
  const baseUrl = isDev ? IFRAME_SRC.TKXL_BASE_URL_DEV : IFRAME_SRC.TKXL_BASE_URL;

  return query.repoId ? `${baseUrl}/view/${query.repoId}` : baseUrl;
});
</script>
<style scoped lang="scss"></style>
