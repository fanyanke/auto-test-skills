<template>
  <div class="ai-tool-iframe-view-layout main-center-layout flex flex-col overflow-hidden">
    <iframe
      v-if="safeUrl"
      v-show="!loading"
      ref="iframeRef"
      :src="safeUrl"
      frameborder="0"
      @load="onLoadFunc"
      class="ai-tool-iframe-view size-full flex-1"
    >
    </iframe>

    <LoadingIframe :visible="loading" class-name="size-full flex-1" />
  </div>
</template>
<script setup lang="ts">
import { useRouteQuery } from '@vueuse/router';
import { useIframeLoading } from '@/composables/useIframeLoading';
import { sanitizeIframeUrl } from '@/utils/validate';

const { loading, onLoad: onLoadFunc } = useIframeLoading(1000);

const safeUrl = computed(() => {
  const url = useRouteQuery('url').value as string;
  return sanitizeIframeUrl(url);
});
</script>
<style scoped lang="scss"></style>
