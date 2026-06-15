<template>
  <div
    ref="wrapperRef"
    class="video-player-wrapper size-full relative rounded-lg overflow-hidden bg-black"
  >
    <video
      ref="videoRef"
      :src="src"
      class="size-full"
      @loadedmetadata="onLoadedMetadata"
      @timeupdate="onTimeUpdate"
      @dblclick="toggleFullscreen"
    ></video>

    <!-- 自定义控件 -->
    <div
      class="absolute bottom-0 left-0 right-0 flex flex-col px-4 pb-2 transition-opacity duration-300"
      style="background: linear-gradient(transparent, rgba(0, 0, 0, 0.7))"
    >
      <!-- 进度条行：当前时间 + 进度条 + 总时长 -->
      <div class="flex items-center gap-3 mb-1">
        <span class="text-white text-xs font-mono shrink-0">{{ formatTime(currentTime) }}</span>
        <div
          ref="progressRef"
          class="progress-bar relative flex-1 h-1 bg-white rounded cursor-pointer"
          @click="seekTo"
        >
          <div
            class="absolute top-0 left-0 h-full bg-[var(--el-color-primary)] rounded"
            :style="{ width: progressPercent + '%' }"
          />
          <div
            v-for="m in markers"
            :key="m.timeSeconds"
            class="marker-dot"
            :style="{ left: duration > 0 ? `${(m.timeSeconds / duration) * 100}%` : '0%' }"
          ></div>
        </div>
        <span class="text-white/70 text-xs font-mono shrink-0">{{ formatTime(duration) }}</span>
      </div>

      <!-- 底部行：播放 + 视频名称 + 音量 + 全屏 -->
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="flex items-center justify-center w-6 h-6 text-white"
          @click="togglePlay"
        >
          <ElIcon>
            <VideoPause v-if="playing" />
            <VideoPlay v-else />
          </ElIcon>
        </button>
        <span class="text-white/80 text-xs truncate flex-1">{{ name }}</span>
        <!-- <button class="flex items-center justify-center w-6 h-6 text-white" @click="toggleMute">
          <ElIcon size="14" :class="{ 'opacity-40': muted }">
            <Mute />
          </ElIcon>
        </button> -->
        <button
          type="button"
          class="flex items-center justify-center w-6 h-6 text-white"
          @click="toggleFullscreen"
        >
          <ElIcon><FullScreen /></ElIcon>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { VideoPlay, VideoPause, FullScreen, Mute } from '@element-plus/icons-vue';

defineProps<{
  src: string;
  name?: string;
  markers?: { timeSeconds: number }[];
}>();

const emit = defineEmits<{
  loaded: [duration: number];
}>();

const videoRef = ref<HTMLVideoElement | null>(null);
const progressRef = ref<HTMLDivElement | null>(null);
const wrapperRef = ref<HTMLDivElement | null>(null);

const duration = ref(0);
const currentTime = ref(0);
const playing = ref(false);
const muted = ref(false);

function onLoadedMetadata() {
  duration.value = videoRef.value?.duration || 0;
  emit('loaded', duration.value);
}

function onTimeUpdate() {
  if (!videoRef.value) return;
  currentTime.value = videoRef.value.currentTime;
  playing.value = !videoRef.value.paused;
}

const progressPercent = computed(() =>
  duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0,
);

function togglePlay() {
  if (!videoRef.value) return;
  if (videoRef.value.paused) {
    videoRef.value.play();
    playing.value = true;
  } else {
    videoRef.value.pause();
    playing.value = false;
  }
}

function seekTo(e: MouseEvent) {
  if (!progressRef.value || !videoRef.value) return;
  const rect = progressRef.value.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  videoRef.value.currentTime = ratio * duration.value;
}

function toggleMute() {
  if (!videoRef.value) return;
  videoRef.value.muted = !videoRef.value.muted;
  muted.value = videoRef.value.muted;
}

function toggleFullscreen() {
  if (!wrapperRef.value) return;
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    wrapperRef.value.requestFullscreen();
  }
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

defineExpose({ videoRef, duration });
</script>

<style scoped lang="scss">
.progress-bar {
  .marker-dot {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--el-color-primary);
    border: 2px solid #fff;
    box-shadow: 0 0 2px rgba(0, 0, 0, 0.3);
    pointer-events: none;
    z-index: 1;
  }
}
</style>
