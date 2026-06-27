<template>
  <div class="course-page-layout size-full overflow-y-auto hide-scrollbar flex flex-col">
    <Course :courseInfoCardList="courseInfoCardList" />

    <template v-if="hasData">
      <div class="flex items-center justify-between mt-6 search-layout">
        <span class="text-2xl text-50">课程大纲</span>
        <ElInput
          v-model="searchKey"
          class="border-radius-el-input-append !w-52"
          placeholder="请输入课程"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #append>
            <ElButton
              class="!bg-primary items-center justify-center flex"
              type="primary"
              :icon="Search"
              @click="handleSearch"
            >
            </ElButton>
          </template>
        </ElInput>
      </div>

      <div class="mt-4 course-outline-layout flex-1 flex">
        <div class="course-outline-list flex flex-col flex-1">
          <ElCollapse
            class="!border-none"
            v-model="activeName"
            accordion
            @change="handleCollapseChange"
          >
            <div
              class="relative overflow-hidden rounded-lg course-outline-item flex flex-col gap-4"
              v-for="(courseware, index) in flatCoursewareList"
              :key="courseware.id || index"
            >
              <ElCollapseItem :title="courseware.coursewareName" :name="courseware.coursewareName">
                <template #title>
                  <div class="collapse-header-content flex justify-between items-center">
                    <span>{{ courseware.coursewareName }}</span>
                    <div class="btns" v-if="!isPreview && !isPseudoLive">
                      <template v-if="routeNameComputed === 'TeacherCourseDetail' && isTeacher()">
                        <ElButton
                          @click="handleGotoPrepare($event, courseware)"
                          class="!bg-white none-bg hover:opacity-80"
                          type="primary"
                          >去备课
                        </ElButton>
                        <ElButton @click="handleGotoGive($event, courseware)" type="primary"
                          >开始授课</ElButton
                        >
                      </template>

                      <template v-else-if="routeNameComputed === 'CourseDetail'">
                        <!-- 暂时隐藏，等待产品明确需求逻辑 -->
                        <!-- <ElButton @click.stop="handleGotoHomework(courseware)" type="primary"
                          >查看作业</ElButton
                        > -->
                      </template>
                    </div>
                    <!-- 录播课状态按钮 -->
                    <div v-if="isPseudoLive && courseware.pseudoLiveConfig?.startTime" class="btns">
                      <!-- 录播课已结束时显示回顾统计 -->
                      <template v-if="getPseudoLiveStatus(courseware) === 'ended'">
                        <div class="flex items-center gap-2">
                          <span
                            v-if="isStudent() && reviewStatsMap.get(courseware.id || '')?.total"
                            class="flex items-center gap-1 text-sm text-200"
                          >
                            <img src="@/assets/images/course/completed.svg" class="w-4 h-4" alt="" />
                            完成情况：{{ reviewStatsMap.get(courseware.id || '')?.completed }}/{{
                              reviewStatsMap.get(courseware.id || '')?.total
                            }}
                            <img src="@/assets/images/course/graded.svg" class="w-4 h-4 ml-1" alt="" />
                            批改情况：{{ reviewStatsMap.get(courseware.id || '')?.graded }}/{{
                              reviewStatsMap.get(courseware.id || '')?.total
                            }}
                          </span>
                          <ElButton
                            type="primary"
                            plain
                            class="replay-btn ml-2"
                            @click.stop="handleWatchReplay(courseware)"
                            >观看回放</ElButton
                          >
                          <ElButton
                            v-if="isStudent()"
                            type="primary"
                            @click.stop="handleViewPractice(courseware)"
                            >查看练习</ElButton
                          >
                        </div>
                      </template>
                      <ElButton
                        v-else-if="getPseudoLiveStatus(courseware) === 'live'"
                        type="primary"
                        @click.stop="handleEnterPseudoLiveClass(courseware)"
                        >进入课堂</ElButton
                      >
                      <ElButton v-else class="!border-none !bg-[#f5f5f5]" plain @click.stop
                        >未开始</ElButton
                      >
                    </div>
                  </div>
                </template>
                <!-- 录播课预览：视频占满内容区 -->
                <div
                  v-if="isPseudoLive && isPreview"
                  class="flex flex-1 course-info-layout max-h-[650px]"
                >
                  <div class="flex-1 p-5 course-resource-info overflow-y-auto hide-scrollbar">
                    <VideoPlayer
                      v-if="activeName === courseware.coursewareName"
                      :src="courseware.pseudoLiveConfig?.videoUrl || ''"
                      :markers="courseware.pseudoLiveConfig?.markers || []"
                      :name="courseware.coursewareName"
                      class="w-full h-[860px]"
                    />
                  </div>
                </div>
                <!-- 录播课详情（非预览）：展示封面 -->
                <div
                  v-else-if="isPseudoLive"
                  class="flex flex-1 items-center justify-center course-info-layout max-h-[650px]"
                >
                  <img
                    :src="courseware.pseudoLiveConfig?.coverUrl || DefaultCourseCover"
                    class="max-w-full max-h-full rounded-lg object-contain"
                    alt=""
                  />
                </div>
                <!-- 面授课：资源列表 + 资源内容 -->
                <div v-else class="flex flex-1 course-info-layout">
                  <div
                    class="course-resource-layout primary-scrollbar w-[424px] overflow-y-auto max-h-[650px] bg-[#fafafa]"
                  >
                    <div
                      class="flex items-center gap-4 border-b course-resource-item min-h-24"
                      :style="{
                        backgroundColor:
                          resourceIndex === selectResourceIndex ? '#f5f5f5' : '#fafafa',
                      }"
                      v-for="(resource, resourceIndex) in courseware.coursewareFile"
                      :key="resource.id || resourceIndex"
                      @click="selectResourceIndex = resourceIndex"
                    >
                      <div class="ml-5 resourceCover size-10 min-w-10 min-h-10">
                        <img
                          class="size-full"
                          :src="getFileCover(resource.fileType as keyof typeof SYS_RESOURCE_TYPE)"
                          alt=""
                        />
                      </div>
                      <div class="resource-info max-w-[85%] overflow-hidden">
                        <div class="mb-1 text-2xl truncate name">
                          {{ resource.title }}
                        </div>
                        <ElTag class="!border-none" style="background-color: var(--bg-tagBg)">{{
                          resource.fileType_dictText
                        }}</ElTag>
                      </div>
                    </div>
                  </div>
                  <div class="flex-1 p-5 course-resource-info relative">
                    <CourseViewIframe
                      v-if="activeName === courseware.coursewareName"
                      :selectResourceItem="selectResourceItem!"
                    />
                  </div>
                </div>
              </ElCollapseItem>
            </div>
          </ElCollapse>
          <template v-if="flatCoursewareList.length === 0">
            <ElEmpty class="flex-1" description="暂无内容" />
          </template>
        </div>
      </div>
    </template>
    <template v-else>
      <ElEmpty class="flex-1" description="暂无内容" />
    </template>
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { type CollapseModelValue } from 'element-plus';
import dayjs from 'dayjs';
import { Search } from '@element-plus/icons-vue';
import Course from '@/components/common/course/Index.vue';
import CourseViewIframe from '@/components/common/course-view-iframe/Index.vue';
import VideoPlayer from '@/components/common/video-player/Index.vue';
import DefaultCourseCover from '@/assets/images/course/课程封面@2x.png';

import CourseCountIcon from '@/assets/images/home/icon/课件数.svg';
import CourseTimeIcon from '@/assets/images/home/icon/课时数.svg';
import CourseParticipantIcon from '@/assets/images/home/icon/参与人数.svg';
import CourseCompletionIcon from '@/assets/images/home/icon/完成度.svg';
import { useCourseStore } from '@/stores';
import { getFileCover } from '@/utils/comm';
import { ClassUtil, ClassOption, ClassStatusEnum } from '@/utils/ClassUtil';
import { isTeacher, isStudent } from '@/utils';
import { SYS_RESOURCE_TYPE, SysResourceType } from '@/utils/statusMap';
import { recordClazzNumberService, enterClazzService, getCourseReviewService } from '@/api';
import type { CourseReviewItem } from '@/types/modules/api/course';
import { CompleteFileChecker } from '@/utils/FileTypeChecker';
import type { ResourceType } from '@/types/modules/department';
import type { CoursewareItem } from '@/types/modules/course';
import { StorageConst } from '@/utils/Const';

const route = useRoute();

const courseStore = useCourseStore();
const { courseInfo, coursewareInfo, BCCoursewareList } = storeToRefs(courseStore);

type CourseInfoCard = {
  icon: string;
  title: string;
  content: string;
};

const props = withDefaults(
  defineProps<{
    CourseCover?: string;
    courseInfoCardList?: CourseInfoCard[];
  }>(),
  {
    CourseCover: '',
    courseInfoCardList: () => [
      { icon: CourseTimeIcon, title: '课时数', content: '0' },
      { icon: CourseCountIcon, title: '资源数', content: '0' },
      { icon: CourseParticipantIcon, title: '参与人数', content: '0' },
      { icon: CourseCompletionIcon, title: '完成度', content: '0' },
    ],
  },
);

const emit = defineEmits<{
  gotoGive: [courseware: any];
}>();

const activeName = ref<string | number>('');

const selectResourceIndex = ref(0);
const searchKey = ref('');

const hasData = computed(() => {
  return coursewareInfo.value.some((chapter) =>
    chapter.coursewareList?.some(
      (cw) => cw.coursewareFile?.length > 0 || cw.pseudoLiveConfig?.videoUrl,
    ),
  );
});

/**
 * 展平后的课件列表 (所有的节)
 */
const flatCoursewareList = computed(() => {
  const list = coursewareInfo.value.flatMap((chapter) => chapter.coursewareList);
  if (!searchKey.value) return list;
  return list.filter((cw) =>
    cw.coursewareName.toLowerCase().includes(searchKey.value.toLowerCase().trim()),
  );
});

// 直接从 flatCoursewareList 获取当前选中的资源
const selectResourceItem = computed<ResourceType | undefined>(() => {
  if (!activeName.value) return undefined;

  // 找到当前选中的课件
  const courseware = flatCoursewareList.value.find((cw) => cw.coursewareName === activeName.value);
  if (courseware) {
    // 确保索引在有效范围内
    if (
      selectResourceIndex.value >= 0 &&
      selectResourceIndex.value < courseware.coursewareFile.length
    ) {
      return courseware.coursewareFile[selectResourceIndex.value];
    }
  }

  return undefined;
});

watch(
  () => coursewareInfo.value,
  (newCoursewareInfo) => {
    let coursewareList = newCoursewareInfo[0]?.coursewareList;
    if (coursewareList && coursewareList[0]) {
      activeName.value = coursewareList[0].coursewareName;
    }
  },
  { immediate: true },
);

const routeNameComputed = computed(() => route.name);

const isPreview = computed(() => route.query.preview === '1');

/** 是否录播课 */
const isPseudoLive = computed(() => courseInfo.value.courseType === 1);

/** 录播课是否有已结束的节 */
const hasEndedCourseware = computed(() => {
  if (!isPseudoLive.value) return false;
  return coursewareInfo.value.some((chapter: any) =>
    chapter.coursewareList?.some(
      (cw: any) => cw.pseudoLiveConfig?.startTime && getPseudoLiveStatus(cw) === 'ended',
    ),
  );
});

/** 课程回顾数据 */
const reviewData = ref<CourseReviewItem[]>([]);
const reviewLoading = ref(false);

/**
 * 根据 dirId 统计每小节的课程回顾数据
 * @param dirId 小节 ID
 * @returns { completed, graded, total } 完成数、批改数、总数
 */
function getReviewStatsByDirId(dirId: string) {
  const items = reviewData.value.filter((item: CourseReviewItem) => item.dirId === dirId);
  const worksList = items.flatMap((item: CourseReviewItem) => item.worksList || []);
  return {
    completed: worksList.filter((w) => w.state === 1 || w.state === 2).length,
    graded: worksList.filter((w) => w.score != null).length,
    total: worksList.length,
  };
}

/** 课程回顾数据 Map（dirId -> stats），避免模板中重复计算 */
const reviewStatsMap = computed(() => {
  const map = new Map<string, { completed: number; graded: number; total: number }>();
  for (const chapter of coursewareInfo.value) {
    for (const cw of chapter.coursewareList || []) {
      if (cw.id && !map.has(cw.id)) {
        map.set(cw.id, getReviewStatsByDirId(cw.id));
      }
    }
  }
  return map;
});

/**
 * 获取课程回顾数据
 * 录播课且已结束时调用
 */
async function fetchCourseReview() {
  if (!isPseudoLive.value || !hasEndedCourseware.value) return;
  const courseId = route.params.id as string;
  if (!courseId) return;

  reviewLoading.value = true;
  try {
    const res = await getCourseReviewService({
      current: 1,
      size: 100,
      params: { courseId },
    });
    if (res.code === 0 && res.data) {
      reviewData.value = res.data.records || [];
    }
  } catch (error) {
    console.error('[CoursePage] 获取课程回顾数据失败:', error);
  } finally {
    reviewLoading.value = false;
  }
}

type PseudoLiveStatus = 'live' | 'ended' | 'upcoming';

/**
 * 获取录播课当前节的状态
 */
function getPseudoLiveStatus(courseware: CoursewareItem): PseudoLiveStatus {
  const now = dayjs();
  const start = dayjs(courseware.pseudoLiveConfig?.startTime);
  const end = dayjs(courseware.pseudoLiveConfig?.endTime);
  if (!start.isValid() || !end.isValid()) return 'upcoming';
  if (now.isAfter(end)) return 'ended';
  if (now.isAfter(start) && now.isBefore(end)) return 'live';
  return 'upcoming';
}

function handleSearch() {
  if (searchKey.value) {
    if (flatCoursewareList.value.length === 0) {
      ElMessage.info('未找到相关课程');
    }
  } else {
    ElMessage.warning('请输入搜索内容');
  }
}

function handleCollapseChange(activeName: CollapseModelValue) {
  // 折叠面板变化时更新选中的资源索引
  selectResourceIndex.value = 0;
}

/**
 * 处理伪直播课进入课堂
 * @param courseware 课件对象
 */
async function handleEnterPseudoLiveClass(courseware: CoursewareItem) {
  try {
    const courseId = route.params.id as string;
    const dirId = courseware.id as string;

    // 1. 获取课堂号
    const clazzRes = await recordClazzNumberService({ courseId, dirId });
    if (clazzRes.code !== 0 || !clazzRes.data) {
      ElMessage.error('获取课堂号失败');
      return;
    }
    const classNumber = clazzRes.data as unknown as string;

    // 2. 调用加入课堂接口，获取课堂详细信息
    const enterRes = await enterClazzService({ classNumber });
    if (enterRes.code !== 0 || !enterRes.data) {
      ElMessage.error('加入课堂失败');
      return;
    }
    let { id, appId, catalogId, fileId } = enterRes.data;

    const rawData = courseInfo.value.rawData || {};

    appId = appId || rawData.appId || '';
    catalogId = catalogId || rawData.catalogId || '';
    fileId = fileId || rawData.fileId || '';

    // 3. 执行进入课堂（包含埋点和跳转）
    ElMessage.success('进入课堂中，请稍候...');
    const groupInfo = {
      groupID: classNumber,
      introduction: JSON.stringify({
        clazzId: id,
        appId,
        catalogId,
        fileId,
        isOnlineCourse: rawData.isOnlineCourse,
      }),
    };
    ClassUtil.enterClassByGroupInfo(groupInfo);
  } catch (error) {
    console.error('[CoursePage] 进入伪直播课堂失败:', error);
    ElMessage.error('进入课堂失败，请稍后重试');
  }
}

/**
 * 处理观看回放
 * @param courseware 课件对象
 */
async function handleWatchReplay(courseware: CoursewareItem) {
  try {
    const courseId = route.params.id as string;
    const dirId = courseware.id as string;

    // 1. 获取课堂号
    const clazzRes = await recordClazzNumberService({ courseId, dirId });
    if (clazzRes.code !== 0 || !clazzRes.data) {
      ElMessage.error(clazzRes.msg || '');
      return;
    }
    const classNumber = clazzRes.data as unknown as string;

    // 2. 直接从课程信息获取参数
    const rawData = courseInfo.value.rawData || {};
    const appId = rawData.appId || '';
    const catalogId = rawData.catalogId || '';
    const fileId = rawData.fileId || '';
    const isOnlineCourse = rawData.isOnlineCourse || false;

    // 3. 执行跳转（预览模式，不执行埋点）
    ElMessage.success('进入观看回放中，请稍候...');
    const option = new ClassOption(
      undefined, // clazzId - 观看回放不需要课堂ID
      classNumber,
      dirId,
      appId,
      catalogId,
      fileId,
      undefined,
      ClassStatusEnum.PREPARE_CLASS,
      '1',
    );
    ClassUtil.gotoClass(option, '', isOnlineCourse);
  } catch (error) {
    console.error('[CoursePage] 观看回放失败:', error);
    ElMessage.error('进入观看回放失败，请稍后重试');
  }
}

/**
 * 处理查看练习
 * @param courseware 课件对象
 */
function handleViewPractice(courseware: CoursewareItem) {
  // 根据 dirId 找到课程回顾中对应的记录
  const reviewItem = reviewData.value.find((item: CourseReviewItem) => item.dirId === courseware.id);
  if (!reviewItem) {
    ElMessage.warning('未找到对应的练习记录，无法查看');
    return;
  }

  ClassUtil.gotoViewPractice(reviewItem.id, reviewItem.appId, reviewItem.catalogId);
}

/**
 * 处理去备课
 * @param evt 事件对象
 * @param courseware 课件对象
 */
function handleGotoPrepare(evt: Event, courseware: CoursewareItem) {
  // 停止向上传播
  evt.stopPropagation();

  // 判断当前选中的资源是否属于当前课件
  const isCurrentCourseware =
    selectResourceItem.value &&
    courseware.coursewareFile?.some((f) => f.id === selectResourceItem.value?.id);

  // 如果当前选中的资源属于当前课件
  if (isCurrentCourseware && selectResourceItem.value) {
    const selected = selectResourceItem.value;

    // 如果当前选中的是编创课件，直接使用
    if (selected.fileType === SysResourceType.BC) {
      const isBCCourseware = BCCoursewareList.value.find((item) => item.id === selected.id);
      if (isBCCourseware) {
        ClassUtil.gotoBCPrepare(isBCCourseware);
        return;
      }
    }

    // 如果当前选中的是 PPT 课件，直接使用
    if (CompleteFileChecker.isPPTFile(selected)) {
      ClassUtil.gotoPPTPrepare(selected);
      return;
    }
  }

  // 当前选中的资源不属于当前课件，按顺序查找第一个有效资源
  const bcCourseware = courseStore.findBCCourseware(courseware);
  const isBCCourseware = BCCoursewareList.value.find((item) => item.id === bcCourseware?.id);

  if (isBCCourseware) {
    ClassUtil.gotoBCPrepare(isBCCourseware);
    return;
  }

  const pptCourseware = courseStore.findPPTCourseware(courseware);
  if (pptCourseware) {
    ClassUtil.gotoPPTPrepare(pptCourseware);
    return;
  }

  ElMessage.warning('当前章节中缺少必要的课件，无法进行备课');
}

/**
 * 处理开始授课
 * @param evt 事件对象
 * @param courseware 课件对象
 */
function handleGotoGive(evt: Event, courseware: CoursewareItem) {
  // 停止向上传播
  evt.stopPropagation();

  // 判断当前选中的资源是否属于当前课件
  const isCurrentCourseware =
    selectResourceItem.value &&
    courseware.coursewareFile?.some((f) => f.id === selectResourceItem.value?.id);

  // 如果当前选中的资源属于当前课件
  if (isCurrentCourseware && selectResourceItem.value) {
    const selected = selectResourceItem.value;

    // 如果当前选中的是编创课件，直接使用
    if (selected.fileType === SysResourceType.BC) {
      const isBCCourseware = BCCoursewareList.value.find((item) => item.id === selected.id);
      if (isBCCourseware) {
        emit('gotoGive', isBCCourseware);
        return;
      }
    }

    // 如果当前选中的是 PPT 课件，直接使用
    if (CompleteFileChecker.isPPTFile(selected)) {
      emit('gotoGive', selected);
      return;
    }
  }

  // 当前选中的资源不属于当前课件，按顺序查找第一个有效资源
  const bcCourseware = courseStore.findBCCourseware(courseware);
  const isBCCourseware = BCCoursewareList.value.find((item) => item.id === bcCourseware?.id);

  if (isBCCourseware) {
    emit('gotoGive', isBCCourseware);
    return;
  }

  const pptCourseware = courseStore.findPPTCourseware(courseware);
  if (pptCourseware) {
    emit('gotoGive', pptCourseware);
    return;
  }

  ElMessage.warning('当前章节中缺少必要的编创课件，无法进行授课');
}

// 录播课且已结束时，获取课程回顾数据
watch(hasEndedCourseware, (ended: boolean) => {
  if (ended) fetchCourseReview();
}, { immediate: true });

onMounted(() => {
  sessionStorage.removeItem(StorageConst.IS_VIEW_JOB);
});
</script>
<style scoped lang="scss">
.replay-btn {
  border: 1px solid var(--el-color-primary) !important;
}

.course-page-layout {
  :deep(.content) {
    padding: 0;

    .cover {
      max-height: 240px;
    }
  }

  .search-layout {
    :deep(.el-input) {
      .el-input-group__append {
        width: 32px;
        max-height: 32px;
        padding: 0;
        .el-button {
          padding: 0;
          padding-top: 2px;
          max-width: 32px;
          max-height: 32px;
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;

          &:hover {
            opacity: 0.8;
          }

          .el-icon {
            color: #fff;
          }
        }
      }
    }
  }

  .course-outline-layout {
    * {
      // 禁止选中文字
      user-select: none;
    }
    .course-outline-list {
      :deep(.el-collapse) {
        .course-outline-item {
          margin-bottom: 24px;

          .el-button {
            top: 18px;
          }

          .el-collapse-item {
            max-height: 720px;

            .el-collapse-item__header {
              min-height: 68px;
              max-height: 68px;
              padding: 16px 20px;
              font-size: 24px;

              .el-collapse-item__title {
                order: 2;
                margin-left: 12px;

                .collapse-header-content {
                  .none-bg {
                    color: var(--el-color-primary);
                  }
                }
              }
            }

            .el-collapse-item__wrap {
              .el-collapse-item__content {
                padding-bottom: 0;
                min-height: 650px;
                display: flex;

                .resource-info {
                }
              }
            }
          }

          .el-collapse-item__header {
            background-color: #e6eaf5;
          }
        }

        .course-outline-item:last-child {
          margin-bottom: 0;
        }

        .el-collapse-item.is-active {
          .el-collapse-item__header {
            color: var(--el-color-primary);
          }
        }
      }
    }
  }
}
</style>
