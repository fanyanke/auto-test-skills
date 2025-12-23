<template>
  <div class="exam-view-iframe-layout main-center-layout flex flex-col overflow-hidden">
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="onLoad"
      class="exam-view-iframe size-full flex-1"
    >
    </iframe>

    <!-- 全局 LoadingIframe 组件 -->
    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
import { useIframeLoading } from '@/composables/useIframeLoading';
import {useRoute} from 'vue-router'
const isDev = import.meta.env.MODE === 'development';
const {query} = useRoute();
const props = defineProps<{}>();

const emit = defineEmits<{}>();

const { loading, onLoad } = useIframeLoading(1000);

const iframeRef = useTemplateRef('iframeRef');
console.log('route',query)
const iframeUrl = computed(() => {
  const baseUrl = isDev 
    ? import.meta.env.VITE_TKXL_BASE_URL_DEV 
    : import.meta.env.VITE_TKXL_BASE_URL;
  
  return query.repoId 
    ? `/exam/web/repo/view/${query.repoId}` 
    : baseUrl;
});
</script>
<style scoped lang="scss"></style>
