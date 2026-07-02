<template>
  <div class="pseudo-live-section flex flex-col gap-4 ml-[68px]">
    <!-- 左右分栏 -->
    <div class="flex gap-6">
      <!-- 左侧：视频上传 + 预览 -->
      <div class="flex flex-col gap-4 w-[1010px] h-[568px] shrink-0">
        <!-- 视频未上传时显示上传区域 -->
        <ElUpload
          v-if="!config.videoUrl"
          :show-file-list="false"
          v-bind="uploadConfig"
          :accept="'video/mp4,video/quicktime'"
          :before-upload="handleVideoBefore"
          :on-success="handleVideoSuccess"
          class="video-uploader"
        >
          <div v-loading="videoUploading" class="upload-trigger">
            <img src="@/assets/images/course/上传.svg" alt="上传视频" class="w-12 h-12" />
            <span class="text-base font-medium">上传录播课程视频</span>
            <span class="text-sm text-gray-400">支持mp4、mov格式、文件不超过2G</span>
            <ElButton type="primary" class="upload-btn">立即上传</ElButton>
          </div>
        </ElUpload>

        <!-- 视频已上传：预览播放器 -->
        <template v-else>
          <div class="video-wrapper">
            <VideoPlayer
              ref="videoPlayerRef"
              :src="config.videoUrl"
              :markers="config.markers"
              :name="courseware.coursewareName"
              @loaded="handleVideoLoaded"
            />
            <ElButton
              class="video-delete-btn"
              type="danger"
              circle
              :icon="Delete"
              @click="handleReupload"
            />
          </div>
        </template>
      </div>

      <!-- 右侧：打点配置卡片 -->
      <div
        v-if="showConfigCard"
        class="text-200 marker-config-card flex flex-col p-5 bg-[#f5f5f5] rounded-lg flex-1 h-[568px]"
      >
        <div class="flex items-center gap-2 text-100 font-bold mb-4">
          <span>互动节点配置</span>
          <ElTooltip content="拖动视频进度条或已设置的节点，进行配置节点时间" placement="top">
            <ElIcon size="14" class="text-gray-300 cursor-pointer opacity-50"
              ><QuestionFilled
            /></ElIcon>
          </ElTooltip>
        </div>

        <ElForm class="flex flex-col gap-3 flex-1 overflow-y-auto" label-position="top">
          <ElFormItem label="节点时间" required>
            <div class="flex items-center justify-between w-full">
              <ElInput
                v-model="timeHour"
                placeholder="HH"
                class="w-20 max-w-20 form-input text-center"
                @blur="handleTimeBlur"
              />
              <span class="text-gray-400">:</span>
              <ElInput
                v-model="timeMinute"
                placeholder="MM"
                class="w-20 max-w-20 form-input text-center"
                @blur="handleTimeBlur"
              />
              <span class="text-gray-400">:</span>
              <ElInput
                v-model="timeSecond"
                placeholder="SS"
                class="w-20 max-w-20 form-input text-center"
                @blur="handleTimeBlur"
              />
            </div>
          </ElFormItem>

          <ElFormItem label="节点标题" required>
            <ElInput
              v-model="formData.title"
              placeholder="请输入节点标题"
              maxlength="50"
              class="form-input"
            />
          </ElFormItem>

          <ElFormItem required>
            <template #label>
              <span class="inline-flex items-center">
                <span>答题时长（分钟）</span>
                <ElTooltip content="设置学生在观看该环节时，互动弹出的持续时间" placement="top">
                  <ElIcon size="14" class="text-gray-300 cursor-pointer opacity-50 ml-1"
                    ><QuestionFilled
                  /></ElIcon>
                </ElTooltip>
              </span>
            </template>
            <ElInputNumber
              v-model="formData.duration"
              :min="1"
              :max="120"
              controls-position="right"
              class="form-input !w-full"
            />
          </ElFormItem>

          <ElFormItem required>
            <template #label>
              <span class="inline-flex items-center">
                <span>关联内容</span>
                <ElTooltip content="每个节点只可关联一个内容" placement="top">
                  <ElIcon size="14" class="text-gray-300 cursor-pointer opacity-50 ml-1"
                    ><QuestionFilled
                  /></ElIcon>
                </ElTooltip>
              </span>
            </template>
            <div class="flex flex-col gap-2 w-full">
              <div class="flex gap-2">
                <ElButton
                  v-for="opt in MARKER_CONTENT_TYPE_OPTIONS"
                  :key="opt.value"
                  size="small"
                  :type="'default'"
                  plain
                  @click="handleSelectResourceByType(opt.value)"
                >
                  {{ opt.label }}
                </ElButton>
              </div>
              <div v-if="formData.content" class="flex items-center justify-between gap-2 h-8 mt-2">
                <div class="flex items-center gap-2 min-w-0">
                  <img class="w-8 h-8 shrink-0" :src="contentIcon" alt="" />
                  <span class="text-sm truncate">{{ formData.content.title }}</span>
                </div>
                <ElButton size="small" text type="danger" :icon="Delete" @click="clearContent" />
              </div>
            </div>
          </ElFormItem>
        </ElForm>

        <div class="flex justify-center gap-3 pt-3 border-t mt-auto">
          <ElButton type="primary" class="confirm-btn" @click="confirmMarker">完成配置</ElButton>
          <ElButton @click="cancelMarker">取消</ElButton>
        </div>
      </div>

      <!-- 未打开配置卡片时：占位区域 -->
      <div
        v-else
        class="flex-1 flex flex-col gap-4 p-4 bg-[#fafafa] rounded-lg h-[568px] border border-[#d9d9d9]"
      >
        <div class="flex items-center gap-2 text-100 font-bold">
          <span>互动节点配置</span>
          <ElTooltip content="拖动视频进度条或已设置的节点，进行配置节点" placement="top">
            <ElIcon size="14" class="text-gray-300 cursor-pointer opacity-50"
              ><QuestionFilled
            /></ElIcon>
          </ElTooltip>
        </div>
        <div class="flex-1 flex items-center justify-center">
          <ElButton type="primary" plain @click="handleAddMarker" class="hover:!text-white"
            ><ElIcon><Plus /></ElIcon>添加互动点</ElButton
          >
        </div>
      </div>
    </div>

    <!-- 底部：操作栏 + 交互内容 -->
    <div class="flex flex-col mt-4 border border-[#e5e7eb] rounded-lg">
      <div class="flex items-center justify-between p-4 pb-0">
        <span class="text-base font-bold">交互内容</span>
      </div>

      <div
        v-if="config.markers.length === 0"
        class="flex flex-col items-center gap-3 py-8 text-center"
      >
        <img src="@/assets/images/course/暂无互动.png" alt="暂无互动" class="w-48" />
        <span class="text-sm text-gray-400">暂无互动内容，请在视频上方进度行点配置</span>
      </div>

      <div v-else class="flex flex-col gap-2 p-4 pt-2">
        <div
          v-for="marker in config.markers"
          :key="marker.id"
          class="flex items-center p-4 rounded-lg cursor-pointer border transition-colors bg-[#fafafa]"
          :class="
            activeMarkerId === marker.id ? 'border-[var(--el-color-primary)]' : 'border-transparent'
          "
          style="max-height: 74px"
          @click="handleMarkerClick(marker)"
        >
          <img :src="getContentIcon(marker.contentType)" class="w-12 h-12 shrink-0" />
          <div class="flex-1 flex flex-col gap-1 ml-3 min-w-0">
            <span class="text-sm font-medium truncate">{{ marker.title }}</span>
            <div class="flex items-center gap-4 text-xs text-gray-400">
              <span class="flex items-center gap-1">
                <ElIcon size="12"><Clock /></ElIcon>
                节点时间：<span class="font-mono text-gray-600">{{ marker.time }}</span>
              </span>
              <span class="flex items-center gap-1">
                <ElIcon size="12"><AlarmClock /></ElIcon>
                答题时长：<span class="text-gray-600">{{ marker.duration }}分钟</span>
              </span>
            </div>
          </div>
          <div class="flex items-center">
            <ElButton :icon="Setting" text @click.stop="openEditMarker(marker)" />
            <ElButton
              class="!ml-0"
              :icon="Delete"
              text
              type="danger"
              @click.stop="deleteMarker(marker)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 系统资源选择弹窗 -->
    <SelectSysResourceDialog
      ref="selectResourceDialogRef"
      :title="'选择' + contentTypeLabel"
      :sysResourceType="currentResourceType"
      :courseware="courseware"
    />
  </div>
</template>

<script setup lang="ts">
import { Delete, QuestionFilled, Plus, Setting, Clock, AlarmClock } from '@element-plus/icons-vue';
import { storeToRefs } from 'pinia';
import type { UploadRawFile, UploadFile } from 'element-plus';
import SelectSysResourceDialog from '@/components/common/select-sys-resource-dialog/Index.vue';
import VideoPlayer from '@/components/common/video-player/Index.vue';
import { useDepartmentStore } from '@/stores';
import { usePseudoLiveMarker } from '@/composables/usePseudoLiveMarker';
import { MARKER_CONTENT_TYPE_OPTIONS } from '@/types/modules/course/pseudoLive';
import type {
  PseudoLiveConfig,
  MarkerContentType,
  PseudoLiveMarker,
} from '@/types/modules/course/pseudoLive';
import type { CoursewareItem } from '@/types/modules/course';
import { SysResourceType, SYS_RESOURCE_TYPE, RESOURCE_TYPE_SMALL_ICON } from '@/utils/statusMap';

/** 开发环境默认视频 */
const DEV_DEFAULT_VIDEO_URL =
  // 'https://ebook-mypep.mypep.cn/xxkj-test/material/20260623/7699/732H92.mp4';
  'https://ebook-mypep.mypep.cn/xxkj-prod/material/20260629/8466/1DxgF1.mp4';


const props = defineProps<{
  /** 课件配置 ref，存储在 coursewareItem 上的伪直播配置 */
  config: PseudoLiveConfig;
  /** 上传组件配置 */
  uploadConfig: Record<string, any>;
  /** 当前课件节引用 */
  courseware: CoursewareItem;
}>();

const emit = defineEmits<{}>();

/** 视频播放器组件引用 */
const videoPlayerRef = ref<InstanceType<typeof VideoPlayer> | null>(null);
/** 视频元素引用（通过组件暴露） */
const videoRef = computed(() => videoPlayerRef.value?.videoRef ?? null);
/** 视频时长（秒） */
const videoDuration = computed(() => videoPlayerRef.value?.duration ?? 0);
/** 视频上传中 loading */
const videoUploading = ref(false);

/** 系统资源选择相关 */
const departmentStore = useDepartmentStore();
const { selectedResource: storeSelectedResource } = storeToRefs(departmentStore);

/** 系统资源选择弹窗引用 */
const selectResourceDialogRef = ref<InstanceType<typeof SelectSysResourceDialog> | null>(null);
/** 当前选择的资源类型（用于弹窗标题和筛选） */
const currentResourceType = ref('');
/** 当前是否正在选择资源（防止其他实例消费） */
const isSelectingResource = ref(false);

/** 关联内容类型 → 系统资源类型映射 */
const contentTypeToSysType: Record<MarkerContentType, string> = {
  tool: SysResourceType.SUBJECT_TOOL,
  exercise: SysResourceType.EXERCISE,
  form: SysResourceType.EXPERIMENTAL_FORM,
};

/** 关联内容类型 → 显示名称映射 */
const contentTypeLabelMap: Record<MarkerContentType, string> = {
  tool: '学科工具',
  exercise: '练习题',
  form: '表单',
};

/** 当前配置的关联内容类型名称 */
const contentTypeLabel = computed(() => contentTypeLabelMap[formData.value.contentType]);

/**
 * 根据内容类型获取资源图标
 * @param type 内容类型
 */
function getContentIcon(type: MarkerContentType) {
  const sysType = contentTypeToSysType[type];
  return RESOURCE_TYPE_SMALL_ICON[sysType as keyof typeof RESOURCE_TYPE_SMALL_ICON];
}

/** 当前关联内容的类型图标 */
const contentIcon = computed(() => getContentIcon(formData.value.contentType));

/** 节点时间：时 */
const timeHour = computed({
  get: () => formData.value.time.split(':')[0] || '00',
  set: (val: string) => updateTimePart(0, val),
});
/** 节点时间：分 */
const timeMinute = computed({
  get: () => formData.value.time.split(':')[1] || '00',
  set: (val: string) => updateTimePart(1, val),
});
/** 节点时间：秒 */
const timeSecond = computed({
  get: () => formData.value.time.split(':')[2] || '00',
  set: (val: string) => updateTimePart(2, val),
});

/**
 * 将 HH:MM:SS 转换为秒数
 */
function timeToSeconds(time: string): number {
  const [h, m, s] = time.split(':').map(Number);
  return (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
}

/**
 * 将秒数转换为 HH:MM:SS
 */
function secondsToTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * 更新 HH:MM:SS 中指定位置的时间值
 * @param index 0=时 1=分 2=秒
 * @param val 新值
 */
function updateTimePart(index: number, val: string) {
  const duration = props.config.videoDuration || 0;
  const parts = formData.value.time.split(':');

  // 更新指定位置的值
  parts[index] = String(Math.max(0, Number(val) || 0)).padStart(2, '0');

  // 转换为秒数并限制在视频时长范围内
  let totalSeconds = timeToSeconds(parts.join(':'));
  totalSeconds = Math.min(totalSeconds, duration);

  // 重新格式化为 HH:MM:SS
  formData.value.time = secondsToTime(totalSeconds);
}

/**
 * 时间输入框失焦时：同步视频到对应位置
 */
function handleTimeBlur() {
  const totalSeconds = timeToSeconds(formData.value.time);
  seekTo(totalSeconds, false);
}

/** 使用 composable 管理标记点逻辑 */
const {
  showConfigCard,
  formData,
  seekTo,
  openNewMarker,
  openEditMarker,
  setContent,
  confirmMarker,
  cancelMarker,
  deleteMarker,
  playMarker,
} = usePseudoLiveMarker(toRef(props, 'config'), videoRef, videoDuration);

/**
 * 添加互动点：未上传视频时提示，已上传则暂停视频并根据当前播放时间初始化节点
 */
function handleAddMarker() {
  if (!props.config.videoUrl) {
    ElMessage.warning('请先上传录播视频');
    return;
  }
  // 暂停视频播放
  if (videoRef.value) {
    videoRef.value.pause();
  }
  // 获取当前视频播放时间（秒），传递给 openNewMarker 用于初始化节点时间
  const currentTime = videoRef.value?.currentTime ?? 0;
  openNewMarker(currentTime);
}

/**
 * 视频上传前校验
 */
function handleVideoBefore(file: UploadRawFile) {
  const allowedTypes = ['video/mp4', 'video/quicktime'];
  if (!allowedTypes.includes(file.type)) {
    ElMessage.warning('仅支持mp4、mov格式的视频文件');
    return false;
  }
  if (file.size > 2 * 1024 * 1024 * 1024) {
    ElMessage.warning('文件大小不能超过2G');
    return false;
  }
  videoUploading.value = true;
  return true;
}

/**
 * 视频上传成功回调
 */
function handleVideoSuccess(response: any, file: UploadFile) {
  videoUploading.value = false;
  if (response.data) {
    props.config.videoUrl = response.data;
    props.config.videoFileId = response.data;
    props.config.videoName = file.name || '';
  }
}

/**
 * 重新上传视频，清空已有数据和标记
 */
function handleReupload() {
  props.config.videoUrl = '';
  props.config.videoFileId = '';
  props.config.startTime = '';
  props.config.endTime = '';
  props.config.markers = [];
  cancelMarker();
}

/**
 * 视频加载完成，记录视频总时长
 */
function handleVideoLoaded(duration: number) {
  props.config.videoDuration = duration;
}

/** 当前激活的标记点 id */
const activeMarkerId = ref<string | null>(null);

/**
 * 点击标记点：跳转视频并设置选中状态
 */
function handleMarkerClick(marker: PseudoLiveMarker) {
  activeMarkerId.value = marker.id;
  seekTo(marker.timeSeconds, false);
}

/** 清除已选的关联内容 */
function clearContent() {
  formData.value.content = undefined;
}

/**
 * 通过类型按钮打开系统资源选择弹窗
 * @param type 内容类型
 */
function handleSelectResourceByType(type: MarkerContentType) {
  formData.value.contentType = type;
  currentResourceType.value = contentTypeToSysType[type];
  isSelectingResource.value = true;
  nextTick(() => {
    selectResourceDialogRef.value?.changeDialogVisible(true);
  });
}

/** 开发环境：默认视频 */
onMounted(() => {
  if (import.meta.env.DEV && !props.config.videoUrl) {
    props.config.videoUrl = DEV_DEFAULT_VIDEO_URL;
  }
});

/**
 * 系统资源选择回调：监听 store 中 selectedResource 变化
 */
watch(
  () => storeSelectedResource.value,
  (selected) => {
    if (selected?.length && isSelectingResource.value) {
      const resource = selected[0]!;
      setContent(resource);
      isSelectingResource.value = false;
      // 清空 store 中的选中项
      storeSelectedResource.value = [];
    }
  },
);
</script>

<style scoped lang="scss">
.pseudo-live-section {
  .marker-config-card {
    border: 1px solid #d9d9d9;
    background-color: #f5f5f5;
  }

  .video-uploader {
    width: 100%;
    height: 100%;

    :deep(.el-upload) {
      width: 100%;
      height: 100%;
    }
  }

  .upload-trigger {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    background: #fafafa;
    border: 1px dashed #d9d9d9;
    border-radius: 8px;
    cursor: pointer;
    transition: border-color 0.3s;

    &:hover {
      border-color: var(--el-color-primary);
    }
  }

  .video-wrapper {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .video-delete-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 10;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  }

  .upload-btn,
  .confirm-btn {
    margin-top: 4px;
    color: #fff !important;
    background-color: var(--el-color-primary) !important;
    border-color: var(--el-color-primary) !important;

    &:hover {
      opacity: 0.85;
    }
  }

  .marker-config-card {
    .form-input {
      :deep(.el-input__wrapper) {
        background-color: #fff !important;
        box-shadow: 0 0 0 1px #d9d9d9 !important;
      }
    }

    .text-center {
      :deep(.el-input__inner) {
        text-align: center;
      }
    }

    :deep(.el-input__wrapper) {
      background-color: #fff !important;
      box-shadow: 0 0 0 1px #efefef !important;
      height: 36px;
    }

    :deep(.el-input-number) {
      .el-input__inner {
        text-align: left;
      }

      .el-input-number__increase,
      .el-input-number__decrease {
        height: 50%;
      }
    }
  }
}
</style>
