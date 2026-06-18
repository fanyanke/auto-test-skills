<template>
  <div
    v-loading="uploadLoading"
    class="courseware-setting-layout relative flex-1 p-6 pb-[68px] overflow-hidden bg-white hide-scrollbar rounded-2xl"
  >
    <div class="max-h-full overflow-y-auto courseware-setting-container hide-scrollbar">
      <div class="pb-4 border-b border-gray-200 courseware-setting-header">
        <div class="text-2xl courseware-setting-title">课件设置</div>
        <div class="flex flex-col mt-3 courseware-setting-tips text-200">
          <span
            >1、目录由章和课件构成，课件为最小可学单位，有编创课件、练习、学科工具、资源四种类型；章为多个课件的集合，可将课程中的若干课件进行分类。</span
          >
          <span>2、每个课程最多添加200课件，单个课件可传大小1G。</span>
        </div>
      </div>
      <div
        class="flex items-center pt-8 courseware-setting-content"
        :class="{ '!items-start': formChapters.length >= 1 }"
      >
        <div class="left-tip">添加章：</div>
        <div class="flex-1 right-content" :class="{ '-mt-2.5': formChapters.length >= 1 }">
          <ElForm
            class="flex flex-col gap-4"
            ref="formRef"
            :rules="formRules"
            :model="{ chapters: formChapters }"
          >
            <div
              class="chapter-item"
              v-for="(chapter, chapterIndex) in formChapters"
              :key="chapterIndex"
              :ref="(el) => setChapterRef(chapterIndex, el as HTMLElement)"
            >
              <ElFormItem
                class="relative input-form-item"
                :prop="`chapters.${chapterIndex}.chapterName`"
                :rules="formRules.chapterName"
              >
                <ElInput
                  v-model="chapter.chapterName"
                  placeholder="请输入章名称，50个字以内"
                  maxlength="50"
                  class="max-w-[80%] custom-input"
                />
                <div class="absolute z-10 flex flex-row items-center gap-4 right-4 item-btns">
                  <div class="add" @click="addCourseware(chapter)">
                    <ElIcon> <Plus /> </ElIcon>
                    <span>添加节</span>
                  </div>
                  <!-- 上移 -->
                  <div class="up" @click="upChapter(chapterIndex)">
                    <ElIcon> <SortUp /> </ElIcon>
                    <span>上移</span>
                  </div>
                  <!-- 下移 -->
                  <div class="down" @click="downChapter(chapterIndex)">
                    <ElIcon> <SortDown /> </ElIcon>
                    <span>下移</span>
                  </div>
                  <!-- 删除 -->
                  <div class="delete" @click="deleteChapter(chapterIndex)">
                    <ElIcon> <Delete /> </ElIcon>
                    <span>删除</span>
                  </div>
                </div>
              </ElFormItem>

              <div
                class="courseware-item"
                v-for="(courseware, index) in chapter.coursewareList"
                :key="index"
                :ref="(el) => setCoursewareRef(`${chapterIndex}-${index}`, el as HTMLElement)"
              >
                <ElFormItem
                  label="添加节："
                  class="input-form-item courseware-name-input"
                  :prop="`chapters.${chapterIndex}.coursewareList.${index}.coursewareName`"
                  :rules="formRules.coursewareName"
                >
                  <div class="flex items-center w-full gap-4 courseware-name">
                    <ElInput
                      v-model="courseware.coursewareName"
                      placeholder="请输入节名称，50个字以内"
                      maxlength="50"
                      class="flex-1 custom-input"
                    />
                    <div class="flex flex-row items-center gap-4 ml-auto pr-4">
                      <!-- 录播课程：开课开始时间 -->
                      <ElDatePicker
                        v-if="courseInfo.courseType === 1"
                        :model-value="courseware.pseudoLiveConfig?.startTime || ''"
                        @update:model-value="
                          (val: string) => {
                            if (courseware.pseudoLiveConfig) {
                              courseware.pseudoLiveConfig.startTime = val || '';
                              // 根据视频时长自动计算结束时间
                              if (val && courseware.pseudoLiveConfig.videoDuration > 0) {
                                const start = new Date(val).getTime();
                                const end = new Date(start + courseware.pseudoLiveConfig.videoDuration * 1000);
                                const pad = (n: number) => String(n).padStart(2, '0');
                                courseware.pseudoLiveConfig.endTime =
                                  `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())} ` +
                                  `${pad(end.getHours())}:${pad(end.getMinutes())}:${pad(end.getSeconds())}`;
                                console.log('开始时间:', val);
                                console.log('视频时长(秒):', courseware.pseudoLiveConfig.videoDuration);
                                console.log('结束时间:', courseware.pseudoLiveConfig.endTime);
                              }
                            }
                          }
                        "
                        type="datetime"
                        placeholder="选择开始时间"
                        format="YYYY-MM-DD HH:mm:ss"
                        value-format="YYYY-MM-DD HH:mm:ss"
                        class="max-w-[200px]"
                      />
                      <!-- 上移 -->
                      <div class="up" @click="sortCourseware(chapterIndex, index, 'up')">
                        <ElIcon> <SortUp /> </ElIcon>
                        <span>上移</span>
                      </div>
                      <!-- 下移 -->
                      <div class="down" @click="sortCourseware(chapterIndex, index, 'down')">
                        <ElIcon> <SortDown /> </ElIcon>
                        <span>下移</span>
                      </div>
                      <!-- 删除 -->
                      <div class="delete" @click="deleteCourseware(chapterIndex, index)">
                        <ElIcon> <Delete /> </ElIcon>
                        <span>删除</span>
                      </div>
                    </div>
                  </div>
                </ElFormItem>

                <!-- 面授课程：按钮 + 资源列表 -->
                <template v-if="courseInfo.courseType === 0">
                  <ElFormItem class="ml-[68px]">
                    <ElButton
                      plain
                      class="select-system-resource-btn"
                      @click="selectSystemResource(courseware, SysResourceType.BC)"
                      >添加课件</ElButton
                    >
                    <ElButton
                      plain
                      class="select-system-resource-btn"
                      @click="selectSystemResource(courseware, SysResourceType.SUBJECT_TOOL)"
                      >添加学科工具</ElButton
                    >
                    <ElButton
                      plain
                      class="select-system-resource-btn"
                      @click="selectSystemResource(courseware, SysResourceType.EXERCISE)"
                      >添加练习</ElButton
                    >

                    <ElButton
                      plain
                      class="select-system-resource-btn"
                      @click="selectSystemResource(courseware, SysResourceType.EXPERIMENTAL_FORM)"
                      >添加实验任务单</ElButton
                    >

                    <ElUpload
                      class="ml-3"
                      :show-file-list="false"
                      v-bind="uploadConfig"
                      :accept="CompleteFileChecker.getFileExts('', 'accept') as string"
                    >
                      <ElButton
                        @click="
                          () => {
                            currentCourseware = courseware;
                          }
                        "
                        plain
                        class="select-system-resource-btn"
                        >上传资源</ElButton
                      >
                    </ElUpload>
                  </ElFormItem>

                  <ElFormItem v-show="courseware.coursewareFile.length" class="">
                    <div class="flex flex-col w-full gap-4 file-list-layout">
                      <div
                        v-for="(file, fileIndex) in courseware.coursewareFile"
                        :key="file.id"
                        class="flex ml-[68px] items-center justify-between h-12 pr-4 courseware-info-min"
                      >
                        <div
                          class="flex items-center w-[80%] flex-1 gap-2 pr-4 courseware-info pl-4"
                        >
                          <ElTag size="large" class="!h-8 !pl-1 !pr-3 !shrink-0">
                            <div class="flex items-center gap-1 tag-content">
                              <img
                                class="w-6 h-6 p-1 rounded bg-white"
                                :src="getFileTypeIcon(file.fileType)"
                                alt=""
                              />
                              <span>
                                {{ file.fileType_dictText }}
                              </span>
                            </div>
                          </ElTag>
                          <ElInput
                            v-model="file.title"
                            placeholder="请输入资源名称，50 个字以内"
                            maxlength="50"
                            class="w-[80%] custom-input"
                          />
                        </div>
                        <div class="flex items-center gap-4 shrink-0 actions">
                          <!-- 上移 -->
                          <div
                            class="flex items-center gap-1 cursor-pointer text-primary"
                            @click="sortCoursewareFile(courseware, fileIndex, 'up')"
                          >
                            <ElIcon><SortUp /></ElIcon>
                            <span>上移</span>
                          </div>
                          <!-- 下移 -->
                          <div
                            class="flex items-center gap-1 cursor-pointer text-primary"
                            @click="sortCoursewareFile(courseware, fileIndex, 'down')"
                          >
                            <ElIcon><SortDown /></ElIcon>
                            <span>下移</span>
                          </div>
                          <!-- 删除 -->
                          <div
                            class="flex items-center gap-1 cursor-pointer text-primary"
                            @click="deleteCoursewareFile(courseware, fileIndex)"
                          >
                            <ElIcon><Delete /></ElIcon>
                            <span>删除</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </ElFormItem>
                </template>

                <!-- 录播课程：伪直播配置 -->
                <template v-else>
                  <PseudoLiveSection
                    :config="courseware.pseudoLiveConfig!"
                    :upload-config="uploadConfig"
                    :courseware="courseware"
                  />
                </template>
              </div>
            </div>
          </ElForm>
          <ElButton
            class="w-full !bg-white hover:opacity-80"
            :class="{ 'mt-4': formChapters.length >= 1 }"
            type="primary"
            @click="addChapter"
            >添加章</ElButton
          >
        </div>
      </div>
    </div>

    <SetupBtns
      @changeLoading="
        (val: boolean) => {
          uploadLoading = val;
        }
      "
      v-if="formRef"
      :formRef="formRef!"
    />

    <SelectSysResourceDialog
      ref="selectSysResourceDialog"
      :title="getSysResourceType(currentResourceType)"
      :sysResourceType="currentResourceType || ''"
      :courseware="currentCourseware"
      @select="selectSysResource"
    />
  </div>
</template>
<script setup lang="ts">
import { SortUp, SortDown, Delete, Plus } from '@element-plus/icons-vue';
import type { FormInstance, UploadFile, UploadFiles, UploadRawFile } from 'element-plus';
import { storeToRefs } from 'pinia';
import { cloneDeep, uniqueId } from 'lodash-es';
import SetupBtns from './components/setup-btns/Index.vue';
import PseudoLiveSection from './components/PseudoLiveSection.vue';
import { useCourseStore } from '@/stores/course';
import type { PseudoLiveConfig } from '@/types/modules/course/pseudoLive.ts';
import SelectSysResourceDialog from '@/components/common/select-sys-resource-dialog/Index.vue';
import { getSysResourceType } from '@/utils/comm';
import { useDepartmentStore } from '@/stores';
import type { Chapter, CoursewareItem } from '@/types/modules/course';
import {
  SysResourceType,
  SYS_RESOURCE_TYPE,
  CUSTOM_RESOURCE_TYPE,
  RESOURCE_TYPE_SMALL_ICON,
} from '@/utils/statusMap';
import { getUploadConfig, formatSize } from '@/utils/comm';
import { CompleteFileChecker } from '@/utils/FileTypeChecker';
import { GetFileInfoService, uploadCoursePPTService } from '@/api';
import type { CustomResource } from '@/types/modules/department';

const uploadConfig = getUploadConfig(onSuccess, onError, onExceed, beforeUpload, handleChange);

/**
 * 判断是否为 PPT 文件
 */
function isPPTFile(file: File): boolean {
  const ext = CompleteFileChecker.getFileType(file.name).toLowerCase();
  return ext === 'ppt' || ext === 'pptx';
}

/**
 * 上传自定义资源前
 */
async function beforeUpload(file: UploadRawFile) {
  // 是否通过
  if (!CompleteFileChecker.isSupportedFileType(file.type)) {
    ElMessage.warning('不支持的文件类型！');
    return false;
  }

  // 检查文件大小，超出10M的文件不允许上传
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.warning('文件大小超出限制，单文件最大为10M！');
    return false;
  }

  // PPT 文件使用专用上传接口，阻止默认上传
  if (isPPTFile(file)) {
    uploadLoading.value = true;
    totalFileCount.value++;
    try {
      const [gradeId = '', gradeValueId = ''] = courseInfo.value.courseLevel;
      const res = await uploadCoursePPTService({
        title: file.name,
        file,
        gradeId,
        gradeValueId,
      });
      if (res.code === 0) {
        currentCourseware.value?.coursewareFile.push({ id: null, ...res.data });
        uploadSuccessCount.value++;
      } else {
        uploadFailedCount.value++;
        ElMessage.error(res.msg || '上传失败');
      }
    } catch (err) {
      uploadFailedCount.value++;
      ElMessage.error('上传失败');
    }
    checkUploadFinished();
    return false; // 阻止默认上传
  }

  uploadLoading.value = true;
  totalFileCount.value++;
  return true;
}

/**
 * 检查上传是否全部完成，完成后重置 loading 状态
 */
function checkUploadFinished() {
  const uploadFinished =
    uploadSuccessCount.value + uploadFailedCount.value === totalFileCount.value;
  if (uploadFinished) {
    ElMessage.success('上传成功！');
    uploadLoading.value = false;
    uploadSuccessCount.value = 0;
    uploadFailedCount.value = 0;
    totalFileCount.value = 0;
  }
}

const departmentStore = useDepartmentStore();
const { selectedResource: storeSelectedResource } = storeToRefs(departmentStore);
const { coursewareInfo: formChapters, courseInfo } = storeToRefs(useCourseStore());

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const formRules = {
  chapterName: [
    { required: true, message: '请输入章名', trigger: 'blur' },
    { min: 1, max: 30, message: '长度在 1 到 30 个字符', trigger: 'blur' },
  ],
  coursewareName: [
    { required: true, message: '请输入节名', trigger: 'blur' },
    { min: 1, max: 30, message: '长度在 1 到 30 个字符', trigger: 'blur' },
  ],
};

const formRef = ref<FormInstance | null>(null);
const selectSysResourceDialog = ref<InstanceType<typeof SelectSysResourceDialog> | null>(null);
const uploadLoading = ref(false);
// 总文件数
const totalFileCount = ref(0);
// 上传成功文件数
const uploadSuccessCount = ref(0);
// 上传失败文件数
const uploadFailedCount = ref(0);

const currentCourseware = ref<CoursewareItem | null>(null);
// 当前选中的资源类型
const currentResourceType = ref<keyof typeof SYS_RESOURCE_TYPE | null>(null);

// 章节和课件的 DOM 引用
const chapterRefs = ref<Record<number, HTMLElement>>({});
const coursewareRefs = ref<Record<string, HTMLElement>>({});

/**
 * 设置章的 DOM 引用
 */
function setChapterRef(index: number, el: HTMLElement | null) {
  if (el) {
    chapterRefs.value[index] = el;
  } else {
    delete chapterRefs.value[index];
  }
}

/**
 * 设置节的 DOM 引用
 */
function setCoursewareRef(key: string, el: HTMLElement | null) {
  if (el) {
    coursewareRefs.value[key] = el;
  } else {
    delete coursewareRefs.value[key];
  }
}

/**
 * 滚动到指定元素
 */
function scrollToElement(el: HTMLElement) {
  // 等待 DOM 更新后再滚动
  nextTick(() => {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

function addChapter() {
  const newIndex = formChapters.value.length;
  formChapters.value.push({
    chapterName: '',
    coursewareList: [
      {
        coursewareName: '',
        coursewareFile: [],
        pseudoLiveConfig: {
          startTime: '',
          endTime: '',
          videoUrl: '',
          videoFileId: '',
          videoName: '',
          coverUrl: '',
          videoDuration: 0,
          markers: [],
        },
      },
    ],
  });
  // 滚动到新添加的章
  nextTick(() => {
    const el = chapterRefs.value[newIndex];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

/**
 * 上移
 * @param index 章节索引
 */
function upChapter(index: number) {
  if (index > 0) {
    const temp = formChapters.value[index];
    const preItem = formChapters.value[index - 1]!;
    formChapters.value[index] = preItem;
    formChapters.value[index - 1] = temp!;
  }
}

/**
 * 下移
 * @param index 章节索引
 */
function downChapter(index: number) {
  if (index < formChapters.value.length - 1) {
    const temp = formChapters.value[index];
    const nextItem = formChapters.value[index + 1]!;
    formChapters.value[index] = nextItem;
    formChapters.value[index + 1] = temp!;
  }
}

function deleteChapter(index: number) {
  formChapters.value.splice(index, 1);
}

/**
 * 添加课件
 * @param chapter 章节对象
 */
function addCourseware(chapter: Chapter) {
  const chapterIndex = formChapters.value.indexOf(chapter);
  const newIndex = chapter.coursewareList.length;
  chapter.coursewareList.push({
    coursewareName: '',
    coursewareFile: [],
    pseudoLiveConfig: {
      startTime: '',
      endTime: '',
      videoUrl: '',
      videoFileId: '',
      videoName: '',
      coverUrl: '',
      videoDuration: 0,
      markers: [],
    },
  });
  // 滚动到新添加的节
  nextTick(() => {
    const key = `${chapterIndex}-${newIndex}`;
    const el = coursewareRefs.value[key];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

/**
 * 排序课件
 *
 */
function sortCourseware(chapterIndex: number, index: number, direction: 'up' | 'down') {
  const coursewareList = formChapters.value[chapterIndex]?.coursewareList;
  if (!coursewareList?.[index]) return;

  const swapIndex = direction === 'up' ? index - 1 : index + 1;

  // 检查边界
  if (direction === 'up' && index <= 0) return;
  if (direction === 'down' && index >= coursewareList.length - 1) return;

  // 交换元素
  const temp = coursewareList[index]!;
  coursewareList[index] = coursewareList[swapIndex]!;
  coursewareList[swapIndex] = temp;
}

/**
 * 删除课件
 * @param chapterIndex 章节索引
 * @param index 课件索引
 */
function deleteCourseware(chapterIndex: number, index: number) {
  formChapters.value[chapterIndex]?.coursewareList?.splice(index, 1);
}

/**
 * 排序课件文件
 * @param courseware 课件对象
 * @param index 文件索引
 * @param direction 方向
 */
function sortCoursewareFile(courseware: CoursewareItem, index: number, direction: 'up' | 'down') {
  const coursewareFileList = courseware.coursewareFile;
  if (!coursewareFileList?.[index]) return;

  const swapIndex = direction === 'up' ? index - 1 : index + 1;

  // 检查边界
  if (direction === 'up' && index <= 0) return;
  if (direction === 'down' && index >= coursewareFileList.length - 1) return;

  // 交换元素
  const temp = coursewareFileList[index]!;
  coursewareFileList[index] = coursewareFileList[swapIndex]!;
  coursewareFileList[swapIndex] = temp;
}

/**
 * 删除课件文件
 * @param courseware 课件对象
 * @param index 文件索引
 */
function deleteCoursewareFile(courseware: CoursewareItem, index: number) {
  courseware.coursewareFile.splice(index, 1);
}

/**
 * 选择系统资源
 * @param courseware 课件对象
 * @param type 资源类型
 */
function selectSystemResource(courseware: CoursewareItem, type: keyof typeof SYS_RESOURCE_TYPE) {
  currentCourseware.value = courseware;
  currentResourceType.value = type;

  nextTick(() => {
    selectSysResourceDialog.value?.changeDialogVisible(true);
  });
}

/**
 * 选中系统资源
 */
function selectSysResource() {
  if (currentCourseware.value && storeSelectedResource.value?.length) {
    currentCourseware.value.coursewareFile.push(...cloneDeep(storeSelectedResource.value));
    // 将已经选中的资源置空
    storeSelectedResource.value = [];
  }
}

/**
 * 文件超出限制
 */
function onExceed() {
  ElMessage.warning('文件数量超出限制，每次最多可上传5个文件！');
}

/**
 * 选择文件变化
 */
function handleChange(_file: UploadFile, _fileList: UploadFiles) {}

/**
 * 上传成功
 */
async function onSuccess(response: any, file: UploadFile) {
  // 获取文件后缀
  const fileExtension = CompleteFileChecker.getFileType(file.name);

  // 根据后缀获取文件大分类
  const fileBigCategory = CompleteFileChecker.getFileBigCategory(fileExtension);

  // 根据后缀获取文件fileType
  const fileType = CUSTOM_RESOURCE_TYPE[fileBigCategory as keyof typeof CUSTOM_RESOURCE_TYPE] || '';

  const [courseId = '', gradeId = '', catId = ''] = courseInfo.value.courseLevel;

  // 临时对象，用于接口传参
  const temp: CustomResource = {
    title: file.name,
    fileUrl: response.data,
    fileType: fileType as keyof typeof SYS_RESOURCE_TYPE,
    catId,
    courseId,
    gradeId,
    isFree: 1,
    gradeArr: courseInfo.value.courseLevel,
  };

  try {
    const saveFileResp = await GetFileInfoService(temp);
    if (saveFileResp.code === 0 && saveFileResp.data) {
      currentCourseware.value?.coursewareFile.push(saveFileResp.data);
    }
  } catch {
    // GetFileInfoService 异常时仍需走完 finish 检查
    uploadFailedCount.value++;
  }

  checkUploadFinished();
}

/**
 * 上传失败
 *
 */
function onError(error: any, file: UploadFile) {
  uploadFailedCount.value++;
  ElMessage.error(`${file.name} ${error || '上传失败'}`);
  checkUploadFinished();
}

/**
 * 根据文件类型获取对应的图标
 */
function getFileTypeIcon(fileType: string) {
  return RESOURCE_TYPE_SMALL_ICON[fileType as keyof typeof RESOURCE_TYPE_SMALL_ICON];
}

onMounted(() => {});
</script>
<style scoped lang="scss">
$input-select-form-height: 48px;
$bg-color: #fafafa;
$color: #fff;

.courseware-setting-container {
  .courseware-setting-content {
    .right-content {
      :deep(.el-button) {
        justify-content: left;
        color: var(--el-color-primary);
      }
      .courseware-info {
        .el-button {
          justify-content: center;
          color: $color;
        }

        .el-button.is-plain {
          color: var(--el-color-primary);
          &:hover {
            color: $color;
          }
        }

        :deep(.courseware-btns) {
          margin-bottom: 0;
          .el-form-item__content {
            justify-content: flex-end;
          }
        }

        .el-tag {
          background-color: var(--bg-tagBg);
          border: none;
        }
      }

      :deep(.select-system-resource-btn) {
        &:hover {
          color: var(--el-color-primary) !important;
          background-color: #e5e9f4 !important;
          opacity: 0.8;
        }
      }

      .courseware-item {
        padding: 16px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;

        + .courseware-item {
          margin-top: 16px;
        }
      }

      .courseware-info-min {
        background-color: $bg-color;
      }

      .add,
      .up,
      .down,
      .delete {
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        color: var(--el-color-primary);
        &:hover {
          opacity: 0.8;
        }
      }
    }
  }

  .input-form-item {
    background-color: $bg-color;
    border-radius: 8px;
  }

  :deep(.courseware-name-input) {
    .el-form-item__label {
      height: $input-select-form-height;
      line-height: $input-select-form-height;
      background-color: $color;
    }
  }

  :deep(.courseware-type-select) {
    .el-form-item__label {
      height: $input-select-form-height;
      line-height: $input-select-form-height;
      background-color: $color;
    }
  }

  :deep(.custom-input) {
    .el-input__wrapper {
      box-shadow: none;
      background-color: transparent;

      .el-input__inner {
        height: calc($input-select-form-height - 2px);
      }
    }
  }

  :deep(.el-select) {
    .el-select__wrapper {
      box-shadow: none;
      background-color: $bg-color;
      height: calc($input-select-form-height - 2px);
    }
  }
}
</style>
