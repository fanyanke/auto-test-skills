<template>
  <div ref="containerRef" class="flex course-view-iframe-layout max-h-[616px]" :class="className">
    <iframe
      v-show="!loading && !fileType?.yes"
      ref="iframeRef"
      :src="url"
      @load="onLoad"
      frameborder="0"
      class="flex-1 exam-view-iframe size-full"
    >
    </iframe>

    <div v-show="!loading && fileType?.yes"
         class="not-iframe-layout flex size-full justify-center items-center">
      <audio controls v-if="fileType?.type === 'audio'">
        <source :src="url" type="audio/mpeg"></source>
      </audio>
      <video controls v-if="fileType?.type === 'video'">
        <source :src="url" type="video/mp4"></source>
      </video>
      <img v-if="fileType?.type === 'image'" :src="url" alt="">
    </div>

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
import { CompleteFileChecker }  from '@/utils/FileTypeChecker.ts';

const props = withDefaults(
  defineProps<{ url: string; className?: string; isIframe?: boolean; fileType?: string }>(),
  {
    className: 'size-full rounded-lg overflow-hidden bg-white',
    isIframe: true,
    fileType: '',
  },
);

const emit = defineEmits<{}>();

/**---------- ref引用 ----------*/
const containerRef = ref<HTMLElement | null>(null);

/**---------- ref状态 ----------*/
const { loading, onLoad } = useIframeLoading(1000);
const isFullScreen = ref(false);

/**---------- 监听器 ----------*/
let urlWatch: WatchStopHandle | undefined;

const fileType = computed(() => {
  let type;
  type = CompleteFileChecker.getFileCategory(props.url);
  return type;
})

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
<style scoped lang="scss">
.not-iframe-layout {
  audio {
    width: 100%;
  }

  video,
  img {
    width: 100%;
    height: 100%;
  }
}
</style>
