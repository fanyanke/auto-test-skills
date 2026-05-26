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
        <img :src="isFullScreen ? ExitFullScreen : FullScreen" alt="" class="size-full">
      </ElTooltip>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue';

import { useIframeLoading } from '@/composables/useIframeLoading';
import fullscreen from '@/utils/fullscreen';
import { CompleteFileChecker } from '@/utils/FileTypeChecker.ts';
import type { ResourceType } from '@/types/modules/department';
import { getFileViewUrl } from '@/utils/comm';
import { ClassUtil } from '@/utils/ClassUtil';
import { useCourseStore } from '@/stores';
import { SysResourceType } from '@/utils/statusMap';
import FullScreen from '@/assets/images/comm/全屏.svg';
import ExitFullScreen from '@/assets/images/comm/缩小.svg';
import { useExperimentForm } from '@/composables/useExperimentForm';

const courseStore = useCourseStore();

const props = withDefaults(
  defineProps<{ selectResourceItem: ResourceType; className?: string; isIframe?: boolean; fileType?: string }>(),
  {
    className: 'size-full rounded-lg overflow-hidden bg-white',
    isIframe: true,
    fileType: '',
  },
);

const emit = defineEmits<{}>();

/**---------- ref引用 ----------*/
const containerRef = ref<HTMLElement | null>(null);
const iframeRef = ref<HTMLIFrameElement | null>(null);

/**---------- ref状态 ----------*/
const { loading, onLoad } = useIframeLoading(1000);
const isFullScreen = ref(false);

/**
 * 实验任务单通信实例
 * autoManage=false 由组件手动管理生命周期，因为 fileId 随 selectResourceItem 变化
 */
let experimentForm = useExperimentForm({
  fileId: '',
  preview: true,
  iframeRef,
  autoManage: false,
});

/**---------- 计算属性 ----------*/
const fileType = computed(() =>
  CompleteFileChecker.getFileCategory(
    props.selectResourceItem?.fileType,
    props.selectResourceItem?.viewUrl || props.selectResourceItem?.fileUrl || '',
  ),
);

const url = ref('');

/**---------- 方法 ----------*/
/** 全屏切换 */
function handleFullScreen() {
  fullscreen.toggleViewportFullScreen(containerRef.value!, isFullScreen);
}

/** BC 编创课件 URL */
function resolveBCUrl(item: ResourceType) {
  const BCCourseware = courseStore.findBCCourseware(item);
  url.value = ClassUtil.getBCPreviewUrl(BCCourseware);
}

/** 实验任务单：重建通信实例并设置 iframe src */
function resolveExperimentUrl(item: ResourceType) {
  experimentForm.destroy();
  experimentForm = useExperimentForm({
    fileId: item.fileId!,
    preview: true,
    iframeRef,
    autoManage: false,
  });
  experimentForm.init();
  url.value = experimentForm.iframeSrc.value;
}

/** 通用资源 URL */
async function resolveGenericUrl(item: ResourceType) {
  url.value = await getFileViewUrl(item);
}

/**
 * 根据资源类型解析对应的展示 URL
 * 切换资源前开启 loading，等 iframe @load 后自动关闭
 */
async function resolveUrl(item: ResourceType | null) {
  if (!item) {
    url.value = '';
    return;
  }
  loading.value = true;
  if (item.fileType === SysResourceType.BC) return resolveBCUrl(item);
  if (item.fileType === SysResourceType.EXPERIMENTAL_FORM) return resolveExperimentUrl(item);
  await resolveGenericUrl(item);
}

/**---------- 侦听器 ----------*/
watch(() => props.selectResourceItem, resolveUrl, { immediate: true });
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
