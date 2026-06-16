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
import { useSchoolSwitchReload } from '@/composables/useSchoolSwitchReload';
import IFRAME_SRC from '@/config/iframe-src';

const isDev = import.meta.env.MODE === 'development';
const EXAMIDKEY = 'examId';

const route = useRoute();
const props = defineProps<{}>();

const emit = defineEmits<{}>();

const { loading, onLoad } = useIframeLoading(1000);

const iframeRef = useTemplateRef('iframeRef');

const iframeUrl = computed(() => {
  const routeName = route.name as string;
  let baseUrl: string;

  if (routeName === 'ExamCenter') {
    baseUrl = isDev ? IFRAME_SRC.KSZX_BASE_URL_DEV : IFRAME_SRC.KSZX_BASE_URL;
    const examId = route.query[EXAMIDKEY];
    if (examId) {
      baseUrl += `?${EXAMIDKEY}=${examId}`;
    }
  } else {
    baseUrl = isDev ? IFRAME_SRC.TKXL_BASE_URL_DEV : IFRAME_SRC.TKXL_BASE_URL;
  }

  return route.query.repoId ? `${baseUrl}/view/${route.query.repoId}` : baseUrl;
});

useSchoolSwitchReload();
</script>
<style scoped lang="scss"></style>
