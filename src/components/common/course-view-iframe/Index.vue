<template>
  <div ref="containerRef" class="flex course-view-iframe-layout" :class="className">
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="url"
      @load="onLoad"
      frameborder="0"
      class="flex-1 exam-view-iframe size-full"
    >
    </iframe>

    <LoadingIframe :visible="loading" />

    <div
      class="absolute z-10 cursor-pointer fullscreen-btn size-10 right-8 bottom-8 hover:opacity-80"
      @click="handleFullScreen"
      v-if="!loading"
    >
      <ElTooltip :content="isFullScreen ? '退出全屏' : '全屏'">
        <FullScreen class="size-full" />
      </ElTooltip>
    </div>
  </div>
</template>
<script setup lang="ts">
import { type WatchStopHandle } from 'vue';

import { FullScreen } from '@element-plus/icons-vue';

import { useIframeLoading } from '@/composables/useIframeLoading';
import fullscreen from '@/utils/fullscreen';

const props = withDefaults(defineProps<{ url: string; className?: string }>(), {
  className: 'size-full rounded-lg overflow-hidden',
});

const emit = defineEmits<{}>();

/**---------- ref引用 ----------*/
const containerRef = ref<HTMLElement | null>(null);

/**---------- ref状态 ----------*/
const { loading, onLoad } = useIframeLoading(1000);
const isFullScreen = ref(false);

/**---------- 监听器 ----------*/
let urlWatch: WatchStopHandle | undefined;

function handleFullScreen() {
  fullscreen.toggleViewportFullScreen(containerRef.value!, isFullScreen);
}

onMounted(() => {
  urlWatch = watch(
    () => props.url,
    newUrl => {
      loading.value = true;
    },
  );

  console.log('Iframe loaded');
});

onUnmounted(() => {
  urlWatch?.();
});
</script>
<style scoped lang="scss"></style>
44
